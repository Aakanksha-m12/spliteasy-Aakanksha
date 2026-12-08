import 'dotenv/config';
import dns from 'node:dns';
import { app } from './app.js';
import { connectDb } from './db.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);

const port = process.env.PORT || 5000;

await connectDb();

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});