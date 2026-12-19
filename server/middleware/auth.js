import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../models/User.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }

  const token = header.slice(7).trim();

  try {
    // Pin the algorithm so a token can never pick "none" or a different algorithm.
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (!payload.userId || !mongoose.isValidObjectId(payload.userId)) {
      return res.status(401).json({ error: 'Your session is invalid. Please log in again.' });
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ error: 'Your session is invalid. Please log in again.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please log in again.' });
  }
}