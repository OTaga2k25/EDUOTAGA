import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as lens from '../apps/web/public/experiments/physics/lens-focal-length-3d/src/physics.mjs';
import * as mirror from '../apps/web/public/experiments/physics/concave-mirror-3d/src/physics.mjs';
import * as prism from '../apps/web/public/experiments/physics/prism-minimum-deviation-3d/src/physics.mjs';
import * as glass from '../apps/web/public/experiments/physics/glass-slab-microscope-3d/src/physics.mjs';
import * as liquid from '../apps/web/public/experiments/physics/liquid-lens-refractive-index-3d/src/physics.mjs';
import * as displacement from '../apps/web/public/experiments/physics/convex-lens-displacement-3d/src/physics.mjs';
import * as combination from '../apps/web/public/experiments/physics/concave-lens-combination-3d/src/physics.mjs';

const close = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `Expected ${expected}, received ${actual}`);
};

for (const [name, model] of [['convex lens', lens], ['concave mirror', mirror]]) {
  test(name + ': independent conjugates, magnification, focal boundary and reciprocal graph', () => {
    for (const [f, u, v] of [[10, 15, 30], [12, 24, 24], [15, 45, 22.5], [20, 30, 60]]) {
      close(model.imageDistance(f, u), v);
      close(model.focalLength(u, v), f);
      close(model.magnification(u, v), v / u);
    }
    assert.equal(model.imageDistance(15, 15), null);
    assert.equal(model.imageDistance(15, 10), null);
    assert.equal(model.bestScreen({ f: 15, seed: 1 }, 16), null);
    const fit = model.linearFit([{ x: 1/20, y: 1/60 }, { x: 1/30, y: 1/30 }, { x: 1/45, y: 1/22.5 }]);
    close(fit.a, 1/15);
    close(fit.b, -1);
  });
}

test('prism: Snell symmetry, inverse index, TIR and independent geometric trace', () => {
  for (const n of [1.48, 1.5, 1.6, 1.66]) {
    const i = Math.asin(n / 2) * 180 / Math.PI;
    const a = prism.analytic(n, i);
    close(a.r1, 30);
    close(a.r2, 30);
    close(a.e, i);
    close(prism.indexFrom(prism.minDeviation(n)), n);
    for (const incidence of [30, 40, 50, 60, 70, 75]) {
      const analytical = prism.analytic(n, incidence);
      const geometric = prism.trace(n, incidence);
      assert.equal(analytical.tir, geometric.tir);
      if (!analytical.tir) close(geometric.deltaDeg, analytical.delta, 1e-7);
    }
  }
  assert.equal(prism.analytic(1.66, 30).tir, true);
});

test('travelling microscope: apparent depth, refractive index and vernier carry', () => {
  const specimen = { n: 1.5, r0: 3, t: [3] };
  close(glass.markReading(specimen), 3);
  close(glass.imageReading(specimen, 0), 4);
  close(glass.topReading(specimen, 0), 6);
  close(glass.indexFrom(3, 4, 6), 1.5);
  assert.equal(glass.vernier(3.218).vsc, 18);
  assert.equal(glass.vernier(3.25).vsc, 0);
  assert.equal(glass.indexFrom(3, 6, 6), null);
});

test('liquid lens: signed power, no parallax, direction of parallax and generated setups', () => {
  const setup = { f1: 20, R: 20, liq: { n: 1.4 } };
  close(liquid.liquidF(setup), -50);
  close(liquid.combinedF(setup), 100/3);
  close(liquid.fLiquidFrom(20, 100/3), 50);
  close(liquid.indexFrom(20, 50), 1.4);
  close(liquid.imageHeight(20, 20), 20);
  assert.ok(liquid.atNoParallax(20, 20));
  assert.ok(liquid.parallaxShift(20, 15, 1) < 0);
  assert.ok(liquid.parallaxShift(20, 25, 1) > 0);
  for (let seed = 0; seed < 50; seed++) {
    const s = liquid.newSetup(seed);
    assert.ok(liquid.combinedF(s) > s.f1 && liquid.combinedF(s) <= 60);
  }
});

test('displacement method: no position, merged position and distinct conjugates', () => {
  assert.equal(displacement.conjugates(16, 63).length, 0);
  assert.equal(displacement.conjugates(16, 64).length, 1);
  close(displacement.conjugates(16, 100)[0], 20);
  close(displacement.conjugates(16, 100)[1], 80);
  close(displacement.fDisplacement(100, 60), 16);
  assert.equal(displacement.displacementReady(16, 64), false);
  assert.equal(displacement.displacementReady(16, 100), true);
});

test('contact lens combination: negative focal length and reproducible converging pairs', () => {
  close(combination.concaveF(12, 20), -30);
  for (let seed = 0; seed < 50; seed++) {
    const s = combination.newPair(seed);
    assert.ok(s.f2 < 0 && s.F > s.f1);
    close(combination.concaveF(s.f1, s.F), s.f2);
  }
});
