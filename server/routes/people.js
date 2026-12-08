import { Router } from 'express';
import mongoose from 'mongoose';
import { Person } from '../models/Person.js';
import { Expense } from '../models/Expense.js';

export const peopleRouter = Router();

function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

peopleRouter.get('/', async (req, res) => {
  const people = await Person.find().sort({ name: 1 });
  res.json(people);
});

peopleRouter.post('/', async (req, res) => {
  const name = clean(req.body?.name);

  if (!name) {
    return res.status(400).json({ error: 'Name is required.' });
  }
  if (name.length > 24) {
    return res.status(400).json({ error: 'Name cannot be longer than 24 characters.' });
  }

  const existing = await Person.findOne({ name }).collation({ locale: 'en', strength: 2 });
  if (existing) {
    return res.status(400).json({ error: `${name} is already in the group.` });
  }

  const person = await Person.create({ name });
  res.status(201).json(person);
});

peopleRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Person not found.' });
  }

  const person = await Person.findById(id);
  if (!person) {
    return res.status(404).json({ error: 'Person not found.' });
  }

  const deleted = await Expense.deleteMany({ paidBy: person.name });
  await Expense.updateMany({ sharedBy: person.name }, { $pull: { sharedBy: person.name } });
  await Expense.deleteMany({ sharedBy: { $size: 0 } });
  await person.deleteOne();

  res.json({ removed: person.name, deletedExpenses: deleted.deletedCount });
});