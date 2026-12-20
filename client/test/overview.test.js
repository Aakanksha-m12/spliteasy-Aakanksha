import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findSelfId,
  selfNameForGroup,
  summariseGroups,
  yourBalanceIn,
} from '../src/lib/overview.js';

const goa = { members: ['Aman', 'Riya', 'Karan'] };
const goaDocs = [
  {
    _id: 'e1',
    description: 'Resort',
    amountPaise: 90000,
    paidBy: 'Aman',
    sharedBy: ['Aman', 'Riya', 'Karan'],
  },
  {
    _id: 'e2',
    description: 'Cab',
    amountPaise: 30000,
    paidBy: 'Riya',
    sharedBy: ['Aman', 'Riya', 'Karan'],
  },
];

test('findSelfId matches full name or first name, case-insensitively', () => {
  assert.equal(findSelfId(['Riya', 'Aakanksha Sharma'], { name: 'aakanksha sharma' }), 'aakanksha sharma');
  assert.equal(findSelfId(['Aakanksha', 'Riya'], { name: 'Aakanksha Sharma' }), 'aakanksha');
  assert.equal(findSelfId(goa.members, { name: 'Aakanksha' }), null);
  assert.equal(findSelfId(['Riya'], null), null);
});

test('selfNameForGroup uses the first name, capped at 24 characters', () => {
  assert.equal(selfNameForGroup({ name: 'Aakanksha Sharma' }), 'Aakanksha');
  assert.equal(selfNameForGroup({ name: '  Janhavi   Mestry ' }), 'Janhavi');
  assert.equal(selfNameForGroup({ name: 'A'.repeat(40) }).length, 24);
  assert.equal(selfNameForGroup(null), 'You');
});

test('yourBalanceIn is positive when owed and negative when owing', () => {
  assert.equal(yourBalanceIn(goa, goaDocs, { name: 'Aman' }), 50000);
  assert.equal(yourBalanceIn(goa, goaDocs, { name: 'Riya' }), -10000);
  assert.equal(yourBalanceIn(goa, goaDocs, { name: 'Karan' }), -40000);
});

test('yourBalanceIn is null when the user is not a member of the group', () => {
  assert.equal(yourBalanceIn(goa, goaDocs, { name: 'Aakanksha' }), null);
});

test('yourBalanceIn works for newly split groups where "You" is a member', () => {
  const group = { members: ['Aakanksha', 'Riya'] };
  const docs = [
    { _id: 'e1', description: 'Dinner', amountPaise: 100000, paidBy: 'Riya', sharedBy: ['Aakanksha', 'Riya'] },
  ];
  assert.equal(yourBalanceIn(group, docs, { name: 'Aakanksha Sharma' }), -50000);
  assert.equal(yourBalanceIn(group, [], { name: 'Aakanksha Sharma' }), 0);
});

test('yourBalanceIn still reads legacy expense documents saved in rupees', () => {
  const legacy = [{ _id: 'e1', description: 'Resort', amount: 900, paidBy: 'Aman', sharedBy: ['Aman', 'Riya', 'Karan'] }];
  assert.equal(yourBalanceIn(goa, legacy, { name: 'Aman' }), 60000);
});

test('summariseGroups adds up only real balances and counts unsettled groups', () => {
  const groups = [
    { myBalance: 50000 },
    { myBalance: -10000 },
    { myBalance: -2500 },
    { myBalance: 0 },
    { myBalance: null },
    { myBalance: undefined },
  ];
  assert.deepEqual(summariseGroups(groups), {
    youOwe: 12500,
    owedToYou: 50000,
    oweGroups: 2,
    owedGroups: 1,
    unsettled: 3,
    total: 6,
  });
});
