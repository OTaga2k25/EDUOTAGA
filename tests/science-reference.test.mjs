import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// These classic browser scripts export their DOM-free model in Node.
function load(path) {
  const source = readFileSync(new URL('../apps/web/public/experiments/' + path, import.meta.url), 'utf8');
  const module = { exports: {} };
  new Function('module', source)(module);
  return module.exports;
}
const meter = load('physics/meter-bridge-resistance/script.js');
const galvo = load('physics/galvanometer-half-deflection/script.js');
const quad = load('biology/quadrat-method/script.js');
const amylase = load('biology/salivary-amylase/script.js');
const close = (actual, expected, tolerance = 1e-10) => {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `Expected ${expected}, received ${actual}`);
};

test('meter bridge: known balance, SI conversions and deflection direction', () => {
  close(meter.balanceLength(4, 6), 40);
  close(meter.resistance(4, 40), 6);
  close(meter.area(1), Math.PI / 4 * 1e-6);
  close(meter.resistivity(2, 1, 100), Math.PI / 2 * 1e-6);
  const wire = { X: 6, seed: 12 };
  close(meter.deflection(wire, 4, meter.nullPosition(wire, 4)), 0);
  assert.ok(meter.deflection(wire, 4, 30) < 0);
  assert.ok(meter.deflection(wire, 4, 60) > 0);
});

test('galvanometer: open circuit, shorted shunt and independent circuit reduction', () => {
  const g = { G: 100, k: 2e-5 };
  close(galvo.galvoCurrent(g, 5000, 100, false, false), 0);
  close(galvo.galvoCurrent(g, 5000, 0, true, true), 0);
  close(galvo.galvoCurrent(g, 5000, 100, true, false), 2 / 5100.2);
  close(galvo.galvoCurrent(g, 5000, 100, true, true), 1 / 5050.2);
  close(galvo.Gfrom(1000, 100), 1000 / 9);
  assert.equal(galvo.Gfrom(100, 100), null);
});

test('quadrat: independently counted sample, absent species and boundary counting', () => {
  const results = quad.analyse([
    { A: 2, B: 0, C: 1, D: 0 },
    { A: 4, B: 2, C: 0, D: 0 },
    { A: 0, B: 4, C: 0, D: 0 },
    { A: 2, B: 0, C: 0, D: 0 },
  ]);
  close(results.A.density, 2);
  close(results.A.freq, 75);
  close(results.A.abundance, 8/3);
  close(results.B.density, 1.5);
  close(results.B.freq, 50);
  close(results.B.abundance, 3);
  assert.equal(results.D.abundance, null);
  const field = { plants: [{ s: 'A', x: 0, y: 0 }, { s: 'A', x: 1, y: 0 }, { s: 'B', x: .9, y: .9 }] };
  assert.deepEqual(quad.countIn(field, 0, 0), { A: 1, B: 1, C: 0, D: 0 });
});

test('amylase teaching model: first-order decay, optimum and inactive control', () => {
  const setup = { sal: 1 }, optimum = { T: 37, pH: 6.8 }, boiled = { ...optimum, boiled: true };
  close(amylase.activity(optimum), 1);
  close(amylase.activity(boiled), 0);
  close(amylase.step(1, optimum, setup), Math.exp(-.6));
  close(amylase.step(1, boiled, setup), 1);
  assert.equal(amylase.trueTime(optimum, setup), 5);
  assert.equal(amylase.trueTime(boiled, setup), null);
  assert.equal(amylase.trueTime({ T: 2, pH: 6.8 }, setup), null);
  assert.ok(amylase.activity({ T: 37, pH: 4 }) < amylase.activity(optimum));
  assert.ok(amylase.activity({ T: 60, pH: 6.8 }) < amylase.activity(optimum));
});
