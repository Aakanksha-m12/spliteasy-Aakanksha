import { Router } from 'express';
import mongoose from 'mongoose';
import { Person } from '../models/Person.js';
import { Expense } from '../models/Expense.js';

export const expensesRouter = Router();

function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

async function peopleByName() {
  const people = await Person.find();
  return {
    people,
    canonical: new Map(people.map((person) => [person.name.toLowerCase(), person.name])),
  };
}

function checkAmount(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'Amount must be a number.';
  if (amount <= 0) return 'Amount must be greater than 0.';
  if (amount > 1000000) return 'Amount cannot be more than 10,00,000.';
  return null;
}

expensesRouter.get('/', async (req, res) => {
  const expenses = await Expense.find().sort({ date: -1, _id: -1 });
  res.json(expenses);
});

expensesRouter.post('/', async (req, res) => {
  const body = req.body ?? {};
  const description = clean(body.description);
  const paidBy = clean(body.paidBy);

  if (!description) {
    return res.status(400).json({ error: 'Description is required.' });
  }

  const amountError = checkAmount(body.amount);
  if (amountError) {
    return res.status(400).json({ error: amountError });
  }

  const { people, canonical } = await peopleByName();

  if (!people.length) {
    return res.status(400).json({ error: 'Add at least one person before adding an expense.' });
  }
  if (!canonical.has(paidBy.toLowerCase())) {
    return res.status(400).json({ error: `Unknown person: ${paidBy || '(missing)'}` });
  }

  let names = Array.isArray(body.sharedBy) ? body.sharedBy.map(clean).filter(Boolean) : [];
  if (!names.length) names = people.map((person) => person.name);

  const unknown = names.filter((name) => !canonical.has(name.toLowerCase()));
  if (unknown.length) {
    return res.status(400).json({ error: `Unknown people: ${unknown.join(', ')}` });
  }

  let date = new Date();
  if (body.date !== undefined) {
    date = new Date(body.date);
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Date is not valid.' });
    }
  }

  const expense = await Expense.create({
    description,
    amount: body.amount,
    paidBy: canonical.get(paidBy.toLowerCase()),
    sharedBy: [...new Set(names.map((name) => canonical.get(name.toLowerCase())))],
    date,
  });

  res.status(201).json(expense);
});

expensesRouter.put('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  const expense = await Expense.findById(id);
  if (!expense) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  const body = req.body ?? {};
  const { canonical } = await peopleByName();

  if (body.description !== undefined) {
    const description = clean(body.description);
    if (!description) {
      return res.status(400).json({ error: 'Description is required.' });
    }
    expense.description = description;
  }

  if (body.amount !== undefined) {
    const amountError = checkAmount(body.amount);
    if (amountError) {
      return res.status(400).json({ error: amountError });
    }
    expense.amount = body.amount;
  }

  if (body.paidBy !== undefined) {
    const paidBy = clean(body.paidBy);
    if (!canonical.has(paidBy.toLowerCase())) {
      return res.status(400).json({ error: `Unknown person: ${paidBy || '(missing)'}` });
    }
    expense.paidBy = canonical.get(paidBy.toLowerCase());
  }

  if (body.sharedBy !== undefined) {
    const names = Array.isArray(body.sharedBy) ? body.sharedBy.map(clean).filter(Boolean) : [];
    if (!names.length) {
      return res.status(400).json({ error: 'At least one person must share the expense.' });
    }
    const unknown = names.filter((name) => !canonical.has(name.toLowerCase()));
    if (unknown.length) {
      return res.status(400).json({ error: `Unknown people: ${unknown.join(', ')}` });
    }
    expense.sharedBy = [...new Set(names.map((name) => canonical.get(name.toLowerCase())))];
  }

  if (body.date !== undefined) {
    const date = new Date(body.date);
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Date is not valid.' });
    }
    expense.date = date;
  }

  await expense.save();
  res.json(expense);
});

expensesRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  const expense = await Expense.findByIdAndDelete(id);
  if (!expense) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  res.json(expense);
});