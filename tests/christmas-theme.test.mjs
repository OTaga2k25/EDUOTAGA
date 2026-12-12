import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isChristmasThemeActive } from '../packages/utils/src/christmas.ts';
test('Christmas 2026 starts and ends at midnight India time', () => {
  assert.equal(isChristmasThemeActive(Date.parse('2026-12-11T18:29:59.999Z')), false);
  assert.equal(isChristmasThemeActive(Date.parse('2026-12-11T18:30:00.000Z')), true);
  assert.equal(isChristmasThemeActive(Date.parse('2026-12-25T18:29:59.999Z')), true);
  assert.equal(isChristmasThemeActive(Date.parse('2026-12-25T18:30:00.000Z')), false);
  assert.equal(isChristmasThemeActive(Date.parse('2027-12-25T00:00:00+05:30')), false);
});
