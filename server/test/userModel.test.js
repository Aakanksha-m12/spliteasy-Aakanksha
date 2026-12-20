import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

function hashHook() {
  const pres = User.schema.s.hooks._pres.get('save') ?? [];
  return pres.find((entry) => entry.fn?.name === 'hashPassword')?.fn;
}

test('User pre-save hook hashes new passwords with bcrypt', async () => {
  const hook = hashHook();
  assert.equal(typeof hook, 'function');

  const doc = new User({ name: 'Test User', email: 'test@example.com', passwordHash: 'Secret123' });
  await hook.call(doc);

  assert.notEqual(doc.passwordHash, 'Secret123');
  assert.match(doc.passwordHash, /^\$2[aby]\$/);
  assert.equal(await bcrypt.compare('Secret123', doc.passwordHash), true);
});

test('User pre-save hook leaves an unchanged hash alone', async () => {
  const hook = hashHook();
  const doc = new User({ name: 'Test User', email: 'test@example.com', passwordHash: 'Secret123' });
  await hook.call(doc);

  const before = doc.passwordHash;
  doc.isModified = () => false;
  await hook.call(doc);
  assert.equal(doc.passwordHash, before);
});

test('serialised users never expose the password hash', () => {
  const doc = new User({ name: 'Test User', email: 'test@example.com', passwordHash: 'Secret123' });
  const json = doc.toJSON();
  assert.equal('passwordHash' in json, false);
  assert.equal('__v' in json, false);
});
