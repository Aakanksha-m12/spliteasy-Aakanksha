import { Router } from 'express';
import mongoose from 'mongoose';
import { Expense } from '../models/Expense.js';
import { clean, ownedGroup } from '../lib/groupHelpers.js';
import { resolveAmountPaise, serializeExpense } from '../lib/money.js';
import { titleCase } from '../lib/text.js';

// mergeParams lets this router read :id from the path it is mounted on
// (/api/groups/:id/expenses).
export const groupExpensesRouter = Router({ mergeParams: true });

// lowercase name -> the name as stored in the group, e.g. "aman" -> "Aman".
function memberMap(group) {
  return new Map(group.members.map((name) => [name.toLowerCase(), name]));
}

// GET /api/groups/:id/expenses
groupExpensesRouter.get('/', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const expenses = await Expense.find({ group: group._id })
    .select('+amount')
    .sort({ date: -1, _id: -1 });
  res.json(expenses.map(serializeExpense));
});

// POST /api/groups/:id/expenses
groupExpensesRouter.post('/', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const body = req.body ?? {};
  const canonical = memberMap(group);

  const description = titleCase(clean(body.description));
  if (!description) return res.status(400).json({ error: 'Description is required.' });
  if (description.length > 80) {
    return res.status(400).json({ error: 'Description cannot be longer than 80 characters.' });
  }

  const amount = resolveAmountPaise(body);
  if (amount.error) return res.status(400).json({ error: amount.error });

  const paidBy = clean(body.paidBy);
  if (!paidBy) return res.status(400).json({ error: 'Paid by is required.' });
  if (!canonical.has(paidBy.toLowerCase())) {
    return res.status(400).json({ error: `"${paidBy}" is not a member of this group.` });
  }

  // sharedBy is optional. Omitted or empty means "everyone in the group".
  let names = Array.isArray(body.sharedBy) ? body.sharedBy.map(clean).filter(Boolean) : [];
  if (!names.length) names = group.members;

  const unknown = names.filter((name) => !canonical.has(name.toLowerCase()));
  if (unknown.length) {
    return res.status(400).json({ error: `Not a member of this group: ${unknown.join(', ')}` });
  }

  let date = new Date();
  if (body.date !== undefined) {
    date = new Date(body.date);
    if (Number.isNaN(date.getTime())) return res.status(400).json({ error: 'Date is not valid.' });
  }

  const expense = await Expense.create({
    group: group._id,
    description,
    amountPaise: amount.value,
    paidBy: canonical.get(paidBy.toLowerCase()),
    sharedBy: [...new Set(names.map((name) => canonical.get(name.toLowerCase())))],
    date,
  });

  res.status(201).json(serializeExpense(expense));
});

// PUT /api/groups/:id/expenses/:expenseId
groupExpensesRouter.put('/:expenseId', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const { expenseId } = req.params;
  if (!mongoose.isValidObjectId(expenseId)) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  // The expense must belong to THIS group, otherwise it is not found.
  const expense = await Expense.findOne({ _id: expenseId, group: group._id }).select('+amount');
  if (!expense) return res.status(404).json({ error: 'Expense not found.' });

  const body = req.body ?? {};
  const canonical = memberMap(group);

  if (body.description !== undefined) {
    const description = titleCase(clean(body.description));
    if (!description) return res.status(400).json({ error: 'Description is required.' });
    if (description.length > 80) {
      return res.status(400).json({ error: 'Description cannot be longer than 80 characters.' });
    }
    expense.description = description;
  }

  if (body.amountPaise !== undefined || body.amount !== undefined) {
    const amount = resolveAmountPaise(body);
    if (amount.error) return res.status(400).json({ error: amount.error });
    expense.amountPaise = amount.value;
    expense.set('amount', undefined); // drop any legacy decimal value once upgraded
  }

  if (body.paidBy !== undefined) {
    const paidBy = clean(body.paidBy);
    if (!paidBy) return res.status(400).json({ error: 'Paid by is required.' });
    if (!canonical.has(paidBy.toLowerCase())) {
      return res.status(400).json({ error: `"${paidBy}" is not a member of this group.` });
    }
    expense.paidBy = canonical.get(paidBy.toLowerCase());
  }

  if (body.sharedBy !== undefined) {
    const names = Array.isArray(body.sharedBy) ? body.sharedBy.map(clean).filter(Boolean) : [];
    if (!names.length) return res.status(400).json({ error: 'At least one person must share the expense.' });

    const unknown = names.filter((name) => !canonical.has(name.toLowerCase()));
    if (unknown.length) {
      return res.status(400).json({ error: `Not a member of this group: ${unknown.join(', ')}` });
    }

    expense.sharedBy = [...new Set(names.map((name) => canonical.get(name.toLowerCase())))];
  }

  if (body.date !== undefined) {
    const date = new Date(body.date);
    if (Number.isNaN(date.getTime())) return res.status(400).json({ error: 'Date is not valid.' });
    expense.date = date;
  }

  // A legacy document may only have the old decimal `amount`. Upgrade it in place
  // before saving so schema validation on amountPaise passes.
  if (!Number.isInteger(expense.amountPaise)) {
    const legacy = Number(expense.get('amount') ?? 0);
    expense.amountPaise = Number.isFinite(legacy) ? Math.round(legacy * 100) : 0;
    expense.set('amount', undefined);
  }

  await expense.save();
  res.json(serializeExpense(expense));
});

// DELETE /api/groups/:id/expenses/:expenseId
groupExpensesRouter.delete('/:expenseId', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const { expenseId } = req.params;
  if (!mongoose.isValidObjectId(expenseId)) {
    return res.status(404).json({ error: 'Expense not found.' });
  }

  const expense = await Expense.findOneAndDelete({ _id: expenseId, group: group._id }).select('+amount');
  if (!expense) return res.status(404).json({ error: 'Expense not found.' });

  res.json(serializeExpense(expense));
});
