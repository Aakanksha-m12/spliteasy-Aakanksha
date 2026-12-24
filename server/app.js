// Imported first so Sentry initialises before Express (only when SENTRY_DSN is set).
import { captureError } from './lib/sentry.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import { authRouter } from './routes/auth.js';
import { groupsRouter } from './routes/groups.js';
import { groupExpensesRouter } from './routes/groupExpenses.js';
import { requireAuth } from './middleware/auth.js';

export const app = express();

// Render sits behind one reverse proxy. Trusting one hop lets express-rate-limit
// see the real client IP instead of the proxy's IP.
app.set('trust proxy', 1);

// Prefer the Week 4 env name, fall back to the older one for local setups.
// Strip trailing slashes: browser Origin headers never include them, and a
// mismatch like "https://app.vercel.app/" causes a confusing CORS error.
const rawOrigins =
  process.env.CLIENT_URL?.trim() ||
  process.env.CLIENT_ORIGIN?.trim() ||
  'http://localhost:5173';

const origins = rawOrigins
  .split(',')
  .map((value) => value.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '100kb' }));

// One readable line per request in the terminal / Render logs.
// Health checks are skipped so uptime pings don't flood the log.
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
      skip: (req) => req.path === '/api/health',
    }),
  );
}

app.get('/api/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw new Error('Database not connected');
    await mongoose.connection.db.admin().ping();
    res.json({ ok: true, db: 'up' });
  } catch {
    res.status(503).json({ ok: false, db: 'down' });
  }
});

// Public: register and login. /api/auth/me protects itself internally.
app.use('/api/auth', authRouter);

// Protected: everything below needs a valid Bearer token.
// Mount the nested expense router BEFORE the groups router so
// /api/groups/:id/expenses is matched first.
app.use('/api/groups/:id/expenses', requireAuth, groupExpensesRouter);
app.use('/api/groups', requireAuth, groupsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (error.name === 'ValidationError') {
    const first = Object.values(error.errors)[0];
    return res.status(400).json({ error: first?.message ?? 'Invalid input.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${error.path}.` });
  }
  if (error.code === 11000) {
    // Never say which field collided — that would leak which emails exist.
    return res.status(400).json({ error: 'That request could not be completed.' });
  }

  // Only unexpected failures reach here; report them before logging/answering.
  captureError(error);
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});