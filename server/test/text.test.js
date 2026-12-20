import test from 'node:test';
import assert from 'node:assert/strict';
import { capitalizeName, titleCase } from '../lib/text.js';

test('titleCase trims, collapses spaces and capitalises titles', () => {
  assert.equal(titleCase('  spa   afternoon '), 'Spa Afternoon');
  assert.equal(titleCase('dinner at thalassa'), 'Dinner at Thalassa');
  assert.equal(titleCase('SNACKS & COFFEE'), 'Snacks & Coffee');
  assert.equal(titleCase(''), '');
});

test('capitalizeName capitalises every word and keeps mixed-case names', () => {
  assert.equal(capitalizeName('zoya'), 'Zoya');
  assert.equal(capitalizeName('  zoya   khan '), 'Zoya Khan');
  assert.equal(capitalizeName('McDonald'), 'McDonald');
});
