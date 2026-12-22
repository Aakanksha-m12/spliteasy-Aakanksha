import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSettlements } from '../lib/settlements.js';

function expense(rupees, paidBy, sharedBy) {
  return { amountPaise: Math.round(rupees * 100), paidBy, sharedBy };
}

/** Apply every payment to the balances and assert everyone ends at exactly zero. */
function assertAllSettled(result) {
  const net = new Map(result.balances.map((row) => [row.name, row.balancePaise]));

  for (const payment of result.payments) {
    assert.ok(payment.amountPaise >= 1, 'payments must be at least 1 paisa');
    net.set(payment.from, net.get(payment.from) + payment.amountPaise);
    net.set(payment.to, net.get(payment.to) - payment.amountPaise);
  }

  for (const [name, value] of net) {
    assert.equal(value, 0, `${name} should be settled, got ${value}`);
  }
}

test('case 1: three people — Karan pays Aman 400, Riya pays Aman 100', () => {
  const result = calculateSettlements(
    ['Aman', 'Riya', 'Karan'],
    [expense(900, 'Aman'), expense(300, 'Riya')],
  );

  assert.equal(result.totalPaise, 120000);
  assert.equal(result.sharePaise, 40000);
  assert.deepEqual(result.payments, [
    { from: 'Karan', to: 'Aman', amountPaise: 40000 },
    { from: 'Riya', to: 'Aman', amountPaise: 10000 },
  ]);
  assertAllSettled(result);
});

test('case 2: four people — 3 payments bring everyone to zero', () => {
  const result = calculateSettlements(
    ['A', 'B', 'C', 'D'],
    [expense(1000, 'A'), expense(600, 'B')],
  );

  assert.equal(result.totalPaise, 160000);
  assert.equal(result.sharePaise, 40000);
  assert.equal(result.payments.length, 3);
  assert.ok(result.payments.length <= 3); // at most members − 1
  assert.deepEqual(result.payments, [
    { from: 'C', to: 'A', amountPaise: 40000 },
    { from: 'D', to: 'A', amountPaise: 20000 },
    { from: 'D', to: 'B', amountPaise: 20000 },
  ]);
  assertAllSettled(result);
});

test('case 3: already even — no payments', () => {
  const result = calculateSettlements(
    ['Aman', 'Riya', 'Karan'],
    [expense(300, 'Aman'), expense(300, 'Riya'), expense(300, 'Karan')],
  );

  assert.equal(result.totalPaise, 90000);
  assert.deepEqual(result.payments, []);
  assertAllSettled(result);
});

test('case 4: no expenses — no payments and no crash', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], []);

  assert.equal(result.totalPaise, 0);
  assert.equal(result.sharePaise, 0);
  assert.deepEqual(result.payments, []);
  assert.deepEqual(result.balances.map((row) => row.balancePaise), [0, 0, 0]);
  assertAllSettled(result);
});

test('rounds ₹100 split three ways without losing a paisa', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], [expense(100, 'Aman')]);

  assert.equal(
    result.balances.reduce((sum, row) => sum + row.sharePaise, 0),
    10000,
  );
  assert.deepEqual(result.payments, [
    { from: 'Riya', to: 'Aman', amountPaise: 3333 },
    { from: 'Karan', to: 'Aman', amountPaise: 3333 },
  ]);
  assertAllSettled(result);
});

test('ignores leftovers smaller than one paisa (₹0.01)', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], [
    { amountPaise: 1, paidBy: 'Aman' },
  ]);

  assert.deepEqual(result.payments, []);
  assert.deepEqual(result.balances.map((row) => row.balancePaise), [0, 0, 0]);
});

test('accepts legacy rupee amounts from old documents', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], [
    { amount: 900, paidBy: 'Aman' },
    { amount: 300, paidBy: 'Riya' },
  ]);

  assert.equal(result.totalPaise, 120000);
  assert.equal(result.payments.length, 2);
  assertAllSettled(result);
});

test('respects per-expense sharedBy', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], [
    { amountPaise: 60000, paidBy: 'Aman', sharedBy: ['Aman', 'Riya'] },
  ]);

  assert.deepEqual(result.payments, [{ from: 'Riya', to: 'Aman', amountPaise: 30000 }]);
  assert.equal(result.balances.find((row) => row.name === 'Karan').balancePaise, 0);
  assertAllSettled(result);
});