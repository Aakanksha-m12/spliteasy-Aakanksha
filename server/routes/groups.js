import { Router } from 'express';
import { Group } from '../models/Group.js';
import { Expense } from '../models/Expense.js';
import { clean, cleanMembers, ownedGroup } from '../lib/groupHelpers.js';
import { capitalizeName, titleCase } from '../lib/text.js';
import { calculateSettlements } from '../lib/settlements.js';

export const groupsRouter = Router();

// GET /api/groups — only my groups, newest first, with expense count and total in paise.
groupsRouter.get('/', async (req, res) => {
  const groups = await Group.aggregate([
    { $match: { owner: req.user._id } },
    { $sort: { createdAt: -1 } },
    { $lookup: { from: 'expenses', localField: '_id', foreignField: 'group', as: 'items' } },
    {
      $addFields: {
        expenseCount: { $size: '$items' },
        totalPaise: {
          $sum: {
            $map: {
              input: '$items',
              as: 'item',
              in: {
                $cond: [
                  { $ne: [{ $ifNull: ['$$item.amountPaise', null] }, null] },
                  '$$item.amountPaise',
                  { $round: [{ $multiply: [{ $ifNull: ['$$item.amount', 0] }, 100] }, 0] },
                ],
              },
            },
          },
        },
      },
    },
    { $project: { items: 0 } },
  ]);

  res.json(groups);
});


// GET /api/groups/:id/settlements
// Returns total, share per person, each member's balance, and who pays whom.
groupsRouter.get('/:id/settlements', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return; // ownedGroup already sent 404 for missing / someone else's group

  // .select('+amount') lets legacy docs (stored as rupee `amount`) be read too.
  const expenses = await Expense.find({ group: group._id }).select('+amount');

  res.json(calculateSettlements(group.members, expenses));
});

// POST /api/groups
groupsRouter.post('/', async (req, res) => {
  const body = req.body ?? {};
  const name = titleCase(clean(body.name));

  if (!name) return res.status(400).json({ error: 'Group name is required.' });
  if (name.length > 40) return res.status(400).json({ error: 'Group name cannot be longer than 40 characters.' });

  const { members, error } = cleanMembers(body.members);
  if (error) return res.status(400).json({ error });

  const group = await Group.create({ name, owner: req.user._id, members });
  res.status(201).json(group);
});

// POST /api/groups/:id/members — stretch goal: add one member later.
groupsRouter.post('/:id/members', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const name = capitalizeName(clean(req.body?.name));
  if (!name) return res.status(400).json({ error: 'Member name is required.' });
  if (name.length > 24) return res.status(400).json({ error: 'Member names cannot be longer than 24 characters.' });
  if (group.members.length >= 6) return res.status(400).json({ error: 'A group can have at most 6 members.' });
  if (group.members.some((member) => member.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: `"${name}" is already in the group.` });
  }

  group.members.push(name);
  await group.save();
  res.json(group);
});

// DELETE /api/groups/:id — deletes the group AND all its expenses.
groupsRouter.delete('/:id', async (req, res) => {
  const group = await ownedGroup(req, res);
  if (!group) return;

  const removed = await Expense.deleteMany({ group: group._id });
  await group.deleteOne();

  res.json({ ok: true, deletedExpenses: removed.deletedCount });
});
