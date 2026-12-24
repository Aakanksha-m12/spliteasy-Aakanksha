import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Group } from '../models/Group.js';
import { Expense } from '../models/Expense.js';
import { requireAuth } from '../middleware/auth.js';
import { deleteAccountLimiter, loginLimiter, registerLimiter } from '../middleware/rateLimit.js';
import { passwordError } from '../lib/passwordRules.js';
import { titleCase } from '../lib/text.js';
import { deleteAccountData, isProtectedDemoAccount } from '../lib/accountDeletion.js';

export const authRouter = Router();

const BCRYPT_ROUNDS = 12;
// A real bcrypt hash used only to burn the same time when the email is unknown.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-real-password', BCRYPT_ROUNDS);

const GENERIC_REGISTER_REPLY = {
  message: 'If this email is new, your account is ready. Please log in to continue.',
};

function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

// The only user shape that ever leaves the server.
function publicUser(user) {
  return {
    id: user._id.toString(),
    name: titleCase(user.name, { smallWords: false }),
    email: user.email,
  };
}

function signToken(user) {
  return jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: (process.env.JWT_EXPIRES_IN || '2h').trim(),
  });
}

// POST /api/auth/register
authRouter.post('/register', registerLimiter, async (req, res) => {
  const body = req.body ?? {};
  const name = titleCase(clean(body.name), { smallWords: false });
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  if (name.length > 40) return res.status(400).json({ error: 'Name cannot be longer than 40 characters.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  const problem = passwordError(password);
  if (problem) return res.status(400).json({ error: problem });

  const existing = await User.findOne({ email });
  if (existing) {
    // Same reply AND roughly the same time as a real signup, so nobody can
    // use this endpoint to discover which emails have accounts.
    await bcrypt.hash(password, BCRYPT_ROUNDS);
    return res.status(201).json(GENERIC_REGISTER_REPLY);
  }

  try {
    // The pre-save hook in User.js hashes passwordHash before it reaches MongoDB.
    await User.create({ name, email, passwordHash: password });
  } catch (error) {
    if (error.code !== 11000) throw error; // race: another request created it first
  }

  // No token here on purpose: the response is identical for new and existing
  // emails. The user logs in on the next screen.
  res.status(201).json(GENERIC_REGISTER_REPLY);
});

// POST /api/auth/login
authRouter.post('/login', loginLimiter, async (req, res) => {
  const body = req.body ?? {};
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  // +passwordHash opts back in to the field hidden by select:false.
  const user = await User.findOne({ email }).select('+passwordHash');

  // Always run one bcrypt compare, even when the email is unknown,
  // so response time does not reveal whether the account exists.
  const hash = user?.passwordHash ?? DUMMY_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok) return res.status(401).json({ error: 'Incorrect email or password.' });

  res.json({ token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me  (protected)
authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// DELETE /api/auth/me — permanently delete the signed-in user and everything they own.
// Asking for the password means a stolen token alone cannot wipe the account.
authRouter.delete('/me', requireAuth, deleteAccountLimiter, async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({ error: 'Enter your password to delete your account.' });
  }

  if (isProtectedDemoAccount(req.user.email)) {
    return res.status(400).json({ error: 'Demo accounts cannot be deleted.' });
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) return res.status(401).json({ error: 'Your session is invalid. Please log in again.' });

  // 400 rather than 401: the client treats a 401 as "session expired" and logs out.
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: 'That password is incorrect.' });

  const removed = await deleteAccountData(user._id, { User, Group, Expense });

  res.json({ ok: true, ...removed });
});