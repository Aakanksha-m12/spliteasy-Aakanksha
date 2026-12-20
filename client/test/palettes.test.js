import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PALETTE,
  PALETTES,
  isPaletteId,
  paletteById,
  paletteDots,
  paletteThemeColor,
} from '../src/lib/palettes.js';

test('every palette is exactly three colours per theme', () => {
  assert.equal(PALETTES.length, 3);
  assert.deepEqual(
    PALETTES.map((p) => p.id),
    ['forest', 'teal', 'cobalt'],
  );
  assert.equal(new Set(PALETTES.map((p) => p.id)).size, 3);
  for (const palette of PALETTES) {
    for (const theme of ['light', 'dark']) {
      const colors = palette.colors[theme];
      assert.deepEqual(Object.keys(colors).sort(), ['accent', 'ink', 'page']);
      for (const value of Object.values(colors)) {
        assert.match(value, /^#[0-9a-f]{6}$/i);
      }
      assert.equal(new Set(Object.values(colors)).size, 3, `${palette.id}/${theme} must use 3 distinct colours`);
    }
  }
});

test('dark ink is a tint, never pure white', () => {
  for (const palette of PALETTES) {
    assert.notEqual(palette.colors.dark.ink.toLowerCase(), '#ffffff');
    assert.notEqual(palette.colors.dark.ink.toLowerCase(), '#fff');
  }
});

test('palette helpers return the three theme colours', () => {
  const forest = paletteById('forest');
  assert.deepEqual(paletteDots(forest, 'light'), [
    forest.colors.light.page,
    forest.colors.light.ink,
    forest.colors.light.accent,
  ]);
  assert.deepEqual(paletteDots(forest, 'dark'), [
    forest.colors.dark.page,
    forest.colors.dark.ink,
    forest.colors.dark.accent,
  ]);
  assert.equal(paletteThemeColor(forest, 'dark'), forest.colors.dark.page);
  assert.equal(paletteById('nope').id, DEFAULT_PALETTE);
  assert.equal(isPaletteId('cobalt'), true);
  assert.equal(isPaletteId('nope'), false);
  assert.equal(isPaletteId('celadon'), false);
});
