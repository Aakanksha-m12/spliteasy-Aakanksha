import test from 'node:test';
import assert from 'node:assert/strict';
import { capitalizeName, titleCase } from '../src/lib/text.js';

test('titleCase trims, collapses spaces and capitalises titles', () => {
  assert.equal(titleCase('  spa   afternoon '), 'Spa Afternoon');
  assert.equal(titleCase('dinner at thalassa'), 'Dinner at Thalassa');
  assert.equal(titleCase('SNACKS & COFFEE'), 'Snacks & Coffee');
  assert.equal(titleCase('a tale of two cities'), 'A Tale of Two Cities');
  assert.equal(titleCase('spa', { smallWords: false }), 'Spa');
  assert.equal(titleCase(''), '');
  assert.equal(titleCase(null), '');
});

test('capitalizeName capitalises every word and keeps mixed-case names', () => {
  assert.equal(capitalizeName('zoya'), 'Zoya');
  assert.equal(capitalizeName('  zoya   khan '), 'Zoya Khan');
  assert.equal(capitalizeName('McDonald'), 'McDonald');
  assert.equal(capitalizeName("o'neil"), "O'Neil");
});
