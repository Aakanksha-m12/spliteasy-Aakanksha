import test from 'node:test';
import assert from 'node:assert/strict';
import { amountPaiseOfExpense, checkAmountPaise, resolveAmountPaise, serializeExpense } from '../lib/money.js';

test('checkAmountPaise only accepts whole positive paise up to ₹10,00,000', () => {
  assert.equal(checkAmountPaise(33334), null);
  assert.equal(checkAmountPaise(100000000), null);
  assert.equal(checkAmountPaise(0), 'Amount must be greater than 0.');
  assert.equal(checkAmountPaise(-1), 'Amount must be greater than 0.');
  assert.equal(checkAmountPaise(10.5), 'Amount must be a whole number of paise.');
  assert.equal(checkAmountPaise(100000001), 'Amount cannot be more than 10,00,000.');
  assert.equal(checkAmountPaise('500'), 'Amount must be a number.');
});

test('resolveAmountPaise takes integer paise as the canonical input', () => {
  assert.deepEqual(resolveAmountPaise({ amountPaise: 100000 }), { value: 100000 });
  assert.equal(resolveAmountPaise({ amountPaise: 10.5 }).error, 'Amount must be a whole number of paise.');
  assert.equal(resolveAmountPaise({ amountPaise: 0 }).error, 'Amount must be greater than 0.');
  assert.equal(resolveAmountPaise({}).error, 'Amount is required.');
});

test('resolveAmountPaise converts legacy rupee amounts at the boundary', () => {
  assert.deepEqual(resolveAmountPaise({ amount: 1200 }), { value: 120000 });
  assert.deepEqual(resolveAmountPaise({ amount: 333.33 }), { value: 33333 });
  assert.equal(resolveAmountPaise({ amount: 12.345 }).error, 'Amount can have at most 2 decimal places.');
  assert.equal(resolveAmountPaise({ amount: 0 }).error, 'Amount must be greater than 0.');
  assert.equal(resolveAmountPaise({ amount: 1000000.01 }).error, 'Amount cannot be more than 10,00,000.');
});

test('amountPaiseOfExpense and serializeExpense handle new and legacy documents', () => {
  assert.equal(amountPaiseOfExpense({ amountPaise: 33334 }), 33334);
  assert.equal(amountPaiseOfExpense({ amount: 333.34 }), 33334);
  assert.equal(amountPaiseOfExpense({ amount: 0.1 + 0.2 }), 30);

  const legacy = serializeExpense({
    _id: 'e1',
    group: 'g1',
    description: 'Dinner',
    amount: 900,
    paidBy: 'Aman',
    sharedBy: ['Aman'],
  });
  assert.equal(legacy.amountPaise, 90000);
  assert.equal('amount' in legacy, false);

  const modern = serializeExpense({
    _id: 'e2',
    group: 'g1',
    description: 'Spa',
    amountPaise: 100000,
    paidBy: 'Zoya',
    sharedBy: ['Zoya'],
  });
  assert.equal(modern.amountPaise, 100000);
});
