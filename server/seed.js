import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { Group } from './models/Group.js';
import { Expense } from './models/Expense.js';

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is missing. Add it to server/.env');
  process.exit(1);
}

// Safety gate: this script deletes EVERY user, group and expense in the
// database MONGO_URI points at. Never let it run by accident.
if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed: NODE_ENV=production.');
  process.exit(1);
}
if (process.env.ALLOW_DB_WIPE !== '1') {
  console.error('Refusing to wipe the database. This deletes ALL users, groups and expenses.');
  console.error('If this is a throwaway development database, re-run with the flag:');
  console.error('  PowerShell:  $env:ALLOW_DB_WIPE="1"; npm run seed');
  console.error('  bash/zsh:    ALLOW_DB_WIPE=1 npm run seed');
  process.exit(1);
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
console.log(`Connected to ${mongoose.connection.host} / ${mongoose.connection.name}`);
console.log('ALLOW_DB_WIPE=1 set - wiping users, groups and expenses...');

await Promise.all([User.deleteMany({}), Group.deleteMany({}), Expense.deleteMany({})]);
// Remove the Week 2 collection so no orphan Person data remains.
await mongoose.connection.dropCollection('people').catch(() => {});
console.log('Cleared users, groups and expenses.');

const user = await User.create({
  name: 'Aakanksha',
  email: 'demo@spliteasy.app',
  passwordHash: 'spliteasy123', // hashed automatically by the User model
});

const group = await Group.create({
  name: 'Goa Trip 2026',
  owner: user._id,
  members: ['Aman', 'Riya', 'Karan'],
});

await Expense.create([
  {
    group: group._id,
    description: 'Dinner at Thalassa',
    amountPaise: 90000,
    paidBy: 'Aman',
    sharedBy: group.members,
    date: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    group: group._id,
    description: 'Snacks & coffee',
    amountPaise: 30000,
    paidBy: 'Riya',
    sharedBy: group.members,
    date: new Date(),
  },
]);

console.log('Demo login: demo@spliteasy.app / spliteasy123');
console.log('Seeded 1 user, 1 group (Goa Trip 2026), 2 expenses.');
await mongoose.disconnect();