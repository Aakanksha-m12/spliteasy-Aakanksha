import 'dotenv/config';
import { app } from './app.js';
import { connectDb } from './db.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Add it to server/.env');
  process.exit(1);
}

// Catch a typo like "2hs" or "two hours" at startup instead of a 500 on first login.
const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ?? '2h').trim();
if (!/^\d+$/.test(jwtExpiresIn) && !/^\d+\s*(s|m|h|d|w|y)$/i.test(jwtExpiresIn)) {
  console.error(`JWT_EXPIRES_IN "${jwtExpiresIn}" is invalid. Use something like 2h or 30m.`);
  process.exit(1);
}

const port = process.env.PORT || 5000;

await connectDb();

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});