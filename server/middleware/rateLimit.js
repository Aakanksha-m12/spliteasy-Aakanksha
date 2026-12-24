import { rateLimit } from 'express-rate-limit';

// Login: 10 failed attempts per 15 minutes per IP. Successful logins don't count.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many login attempts. Please wait 15 minutes and try again.',
    });
  },
});

// Delete account: 5 failed password confirmations per 15 minutes per IP.
// Kept separate from loginLimiter so a failed delete never uses up login tries.
export const deleteAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many account deletion attempts. Please wait 15 minutes and try again.',
    });
  },
});

// Register: 5 new accounts per hour per IP.
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many sign-up attempts. Please try again later.',
    });
  },
});