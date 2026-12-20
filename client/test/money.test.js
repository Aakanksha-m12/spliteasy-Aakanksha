import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, formatAmount, formatSigned, splitEvenly } from '../src/lib/money.js';
import { computeBalances, buildSettlements } from '../src/lib/balance.js';

test('parseAmount converts rupees to whole paise', () => {
  assert.equal(parseAmount('1200'), 120000);
  assert.equal(parseAmount('₹1,200'), 120000);
  assert.equal(parseAmount('0.5'), 50);
  assert.equal(parseAmount('12.34'), 1234);
  assert.equal(parseAmount('12.345'), null);
  assert.equal(parseAmount('0'), null);
  assert.equal(parseAmount('-5'), null);
  assert.equal(parseAmount('abc'), null);
});

test('formatAmount shows paise only when needed', () => {
  assert.equal(formatAmount(120000), '₹1,200');
  assert.equal(formatAmount(1234), '₹12.34');
  assert.equal(formatAmount(1234, { forcePaise: true }), '₹12.34');
  assert.equal(formatSigned(50000), '+₹500');
  assert.equal(formatSigned(-50000), '−₹500');
  assert.equal(formatSigned(0), '₹0');
});

test('splitEvenly parts always add up to the total', () => {
  const cases = [[100, 3], [1, 3], [999, 7], [120000, 4], [5, 6]];
  for (const [paise, count] of cases) {
    const ids = Array.from({ length: count }, (_, i) => `p${i}`);
    const parts = [...splitEvenly(paise, ids).values()];
    assert.equal(parts.reduce((a, b) => a + b, 0), paise);
    assert.ok(Math.max(...parts) - Math.min(...parts) <= 1);
  }
});

test('₹1,000 split three ways gives 333.34, 333.33, 333.33', () => {
  const parts = splitEvenly(100000, ['aman', 'riya', 'karan']);
  assert.deepEqual([...parts.values()], [33334, 33333, 33333]);
  assert.deepEqual(
    [...parts.values()].map((part) => formatAmount(part)),
    ['₹333.34', '₹333.33', '₹333.33'],
  );
});

test('computeBalances is paid minus share and always sums to zero', () => {
  const people = [
    { id: 'aman', name: 'Aman' },
    { id: 'riya', name: 'Riya' },
    { id: 'karan', name: 'Karan' },
  ];
  const expenses = [
    { amount: 90000, paidBy: 'aman', sharedBy: ['aman', 'riya', 'karan'] },
    { amount: 30000, paidBy: 'riya', sharedBy: ['aman', 'riya', 'karan'] },
  ];
  const { total, rows } = computeBalances(people, expenses);
  assert.equal(total, 120000);
  assert.deepEqual(rows.map((r) => r.balance), [50000, -10000, -40000]);
  assert.equal(rows.reduce((sum, r) => sum + r.balance, 0), 0);
});

test('buildSettlements clears every balance', () => {
  const rows = [
    { name: 'Aman', balance: 50000 },
    { name: 'Riya', balance: -10000 },
    { name: 'Karan', balance: -40000 },
  ];
  const payments = buildSettlements(rows);
  const left = new Map(rows.map((r) => [r.name, r.balance]));
  for (const p of payments) {
    left.set(p.from, left.get(p.from) + p.amount);
    left.set(p.to, left.get(p.to) - p.amount);
  }
  for (const value of left.values()) assert.equal(value, 0);
});