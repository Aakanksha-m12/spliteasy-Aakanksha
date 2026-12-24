import test from 'node:test';
import assert from 'node:assert/strict';
import { deleteAccountData, isProtectedDemoAccount } from '../lib/accountDeletion.js';

/** Tiny in-memory stand-in for the Mongoose models used by deleteAccountData. */
function fakeDb({ groups = [], expenses = [], userId = 'u1' } = {}) {
  const state = {
    groups: groups.map((group) => ({ ...group })),
    expenses: expenses.map((expense) => ({ ...expense })),
    users: [{ _id: userId }],
  };
  const calls = [];

  const Group = {
    find(query) {
      calls.push(['Group.find', query]);
      const owned = state.groups.filter((group) => group.owner === query.owner);
      return {
        async select(fields) {
          calls.push(['Group.select', fields]);
          return owned.map(({ _id }) => ({ _id }));
        },
      };
    },
    async deleteMany(query) {
      calls.push(['Group.deleteMany', query]);
      const before = state.groups.length;
      state.groups = state.groups.filter((group) => group.owner !== query.owner);
      return { deletedCount: before - state.groups.length };
    },
  };

  const Expense = {
    async deleteMany(query) {
      calls.push(['Expense.deleteMany', query]);
      const ids = query.group.$in.map(String);
      const before = state.expenses.length;
      state.expenses = state.expenses.filter((expense) => !ids.includes(String(expense.group)));
      return { deletedCount: before - state.expenses.length };
    },
  };

  const User = {
    async deleteOne(query) {
      calls.push(['User.deleteOne', query]);
      const before = state.users.length;
      state.users = state.users.filter((user) => user._id !== query._id);
      return { deletedCount: before - state.users.length };
    },
  };

  return { state, calls, models: { User, Group, Expense } };
}

test('isProtectedDemoAccount matches demo emails case-insensitively', () => {
  assert.equal(isProtectedDemoAccount('demo@spliteasy.app'), true);
  assert.equal(isProtectedDemoAccount('  DEMO2@SplitEasy.app '), true);
  assert.equal(isProtectedDemoAccount('someone@example.com'), false);
  assert.equal(isProtectedDemoAccount(''), false);
});

test('isProtectedDemoAccount honours a custom list and lets an empty list disable it', () => {
  assert.equal(isProtectedDemoAccount('demo@spliteasy.app', 'me@example.com'), false);
  assert.equal(isProtectedDemoAccount('Me@Example.com', ' me@example.com , other@example.com '), true);
  assert.equal(isProtectedDemoAccount('demo@spliteasy.app', ''), false);
});

test('deleteAccountData removes only the owner\'s groups, their expenses and the user', async () => {
  const { state, calls, models } = fakeDb({
    groups: [
      { _id: 'g1', owner: 'u1' },
      { _id: 'g2', owner: 'u1' },
      { _id: 'g3', owner: 'u2' },
    ],
    expenses: [
      { _id: 'e1', group: 'g1' },
      { _id: 'e2', group: 'g2' },
      { _id: 'e3', group: 'g3' },
    ],
  });

  const result = await deleteAccountData('u1', models);

  assert.deepEqual(result, { deletedGroups: 2, deletedExpenses: 2 });
  assert.deepEqual(state.groups, [{ _id: 'g3', owner: 'u2' }]);
  assert.deepEqual(state.expenses, [{ _id: 'e3', group: 'g3' }]);
  assert.deepEqual(state.users, []);

  // Order matters: expenses, then groups, then the user (so a failure can be retried).
  const order = calls.map(([name]) => name).filter((name) => name.endsWith('deleteMany') || name.endsWith('deleteOne'));
  assert.deepEqual(order, ['Expense.deleteMany', 'Group.deleteMany', 'User.deleteOne']);
});

test('deleteAccountData skips the expense query when the user owns no groups', async () => {
  const { state, calls, models } = fakeDb({ groups: [{ _id: 'g3', owner: 'u2' }] });

  const result = await deleteAccountData('u1', models);

  assert.deepEqual(result, { deletedGroups: 0, deletedExpenses: 0 });
  assert.equal(calls.some(([name]) => name === 'Expense.deleteMany'), false);
  assert.deepEqual(state.users, []);
  assert.deepEqual(state.groups, [{ _id: 'g3', owner: 'u2' }]);
});
