import express from 'express';
import cors from 'cors';
import { peopleRouter } from './routes/people.js';
import { expensesRouter } from './routes/expenses.js';

export const app = express();

const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/people', peopleRouter);
app.use('/api/expenses', expensesRouter);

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
    return res.status(400).json({ error: 'That name is already in the group.' });
  }

  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});