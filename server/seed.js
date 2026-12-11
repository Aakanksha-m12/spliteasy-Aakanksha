import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import { Person } from './models/Person.js';
import { Expense } from './models/Expense.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);

const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('MONGO_URI is missing. Add it to server/.env');
  process.exit(1);
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
console.log(`Connected to ${mongoose.connection.name}`);

await Person.deleteMany({});
await Expense.deleteMany({});
console.log('Cleared existing people and expenses.');

const [aman, riya, karan] = await Person.create([
  { name: 'Aman' },
  { name: 'Riya' },
  { name: 'Karan' },
]);

const everyone = [aman.name, riya.name, karan.name];

await Expense.create([
  {
    description: 'Dinner at Thalassa',
    amount: 900,
    paidBy: aman.name,
    sharedBy: everyone,
    date: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    description: 'Snacks & coffee',
    amount: 300,
    paidBy: riya.name,
    sharedBy: everyone,
    date: new Date(),
  },
]);

console.log('Seeded 3 people and 2 expenses.');
console.log('Total 1200, share 400, Aman +500, Riya -100, Karan -400');

await mongoose.disconnect();