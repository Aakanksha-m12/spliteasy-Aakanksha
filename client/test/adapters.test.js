import test from 'node:test';
import assert from 'node:assert/strict';
import {
  amountPaiseOf,
  toApiExpense,
  toExpense,
  toGroup,
  toPeople,
  toSettlementPayments,
} from '../src/lib/adapters.js';

const people = toPeople(['zoya', 'Aman', 'Riya']);
const byName = new Map(people.map((person) => [person.name.toLowerCase(), person]));

test('toPeople trims and capitalises member names', () => {
  assert.deepEqual(
    people.map((person) => person.name),
    ['Zoya', 'Aman', 'Riya'],
  );
});

test('toExpense reads integer paise and falls back for legacy rupee docs', () => {
  const modern = toExpense(
    {
      _id: 'e1',
      description: 'spa afternoon',
      amountPaise: 100000,
      paidBy: 'zoya',
      sharedBy: ['zoya', 'Aman'],
    },
    byName,
  );
  assert.equal(modern.desc, 'Spa Afternoon');
  assert.equal(modern.amount, 100000);
  assert.equal(modern.paidBy, 'zoya');

  const legacy = toExpense(
    {
      _id: 'e2',
      description: 'snacks & coffee',
      amount: 300.5,
      paidBy: 'Riya',
      sharedBy: ['Riya', 'Aman'],
    },
    byName,
  );
  assert.equal(legacy.amount, 30050);
  assert.equal(legacy.desc, 'Snacks & Coffee');
});

test('toApiExpense sends whole paise and title-cased text', () => {
  const payload = toApiExpense(
    { desc: 'dinner at thalassa', amount: 90000, paidBy: 'aman', sharedBy: ['aman', 'riya'] },
    new Map(people.map((person) => [person.id, person])),
  );
  assert.deepEqual(payload, {
    description: 'Dinner at Thalassa',
    amountPaise: 90000,
    paidBy: 'Aman',
    sharedBy: ['Aman', 'Riya'],
  });
});

test('toGroup capitalises group name and members, and reads totals in paise', () => {
  const group = toGroup({
    _id: 'g1',
    name: 'goa trip 2026',
    members: ['zoya', 'aman'],
    totalPaise: 320000,
    expenseCount: 3,
  });
  assert.equal(group.name, 'Goa Trip 2026');
  assert.deepEqual(group.members, ['Zoya', 'Aman']);
  assert.equal(group.totalPaise, 320000);

  assert.equal(toGroup({ _id: 'g2', name: 'flat', members: [], total: 500 }).totalPaise, 50000);
});

test('amountPaiseOf never returns a fractional paisa', () => {
  assert.equal(amountPaiseOf({ amountPaise: 33334 }), 33334);
  assert.equal(amountPaiseOf({ amount: 0.1 + 0.2 }), 30);
});

test('toSettlementPayments maps amountPaise and capitalises names', () => {
  assert.deepEqual(
    toSettlementPayments({
      payments: [{ from: 'zoya', to: 'Karan', amountPaise: 40000 }],
    }),
    [{ from: 'Zoya', to: 'Karan', amount: 40000 }],
  );
  assert.deepEqual(toSettlementPayments(null), []);
});