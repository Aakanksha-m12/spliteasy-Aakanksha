import test from 'node:test';
import assert from 'node:assert/strict';
import { passwordError } from '../lib/passwordRules.js';

test('accepts a valid password', () => {
  assert.equal(passwordError('Splittest1!'), null);
});

test('rejects passwords missing a rule', () => {
  assert.equal(passwordError('short1A'), 'Password must be at least 8 characters.');
  assert.equal(passwordError('alllowercase1'), 'Password must include an uppercase letter.');
  assert.equal(passwordError('ALLUPPERCASE1'), 'Password must include a lowercase letter.');
  assert.equal(passwordError('NoNumbersHere'), 'Password must include a number.');
});

test('rejects passwords over 72 bytes', () => {
  assert.equal(passwordError('Aa1' + 'a'.repeat(70)), 'Password cannot be longer than 72 bytes.');
  const multibyte = 'Aa1' + 'é'.repeat(40); // 43 characters, 83 bytes
  assert.ok(multibyte.length < 72);
  assert.equal(passwordError(multibyte), 'Password cannot be longer than 72 bytes.');
});