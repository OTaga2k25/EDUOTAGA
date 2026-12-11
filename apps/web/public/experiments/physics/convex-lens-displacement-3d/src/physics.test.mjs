import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conjugates, displacementReady, fDisplacement, lensSharpness, focusOffset, newLens } from './physics.mjs';

test('below, at and just above 4f', () => {
  assert.deepEqual(conjugates(15, 59.9), []);
  assert.deepEqual(conjugates(15, 60), [30]);
  assert.equal(displacementReady(15, 60), false);
  assert.equal(displacementReady(15, 60.1), false);
  assert.equal(displacementReady(15, 60.2), true);
  assert.equal(displacementReady(20, 80), false);
});
test('valid two-focus readings recover the lens focal length', () => {
  const c = conjugates(15, 90);
  assert.equal(displacementReady(15, 90), true);
  assert.ok(Math.abs(fDisplacement(90, c[1] - c[0]) - 15) < 1e-9);
});
test('both sharp positions can be recorded with 0.1 cm controls for every tested lens', () => {
  for (let seed = 0; seed < 100; seed++) {
    const lens = newLens(seed);
    for (let D10 = 200; D10 <= 1100; D10++) {
      const D = D10 / 10;
      if (!displacementReady(lens.f, D)) continue;
      const c = conjugates(lens.f, D);
      const p = c.map(x => Math.round((x + focusOffset(lens, x) * 0.5) * 10) / 10);
      assert.ok(p[1] - p[0] >= 2);
      assert.ok(p.every(x => lensSharpness(lens, D, x) >= 0.8));
    }
  }
});
