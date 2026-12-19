import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Load the 1D motion engine and the Chapter 2 scenes the way the browser does.
const ctx = { console, Math };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['motion1d.js', 'scenes/ch02.js']) {
  vm.runInContext(readFileSync(new URL(`../apps/web/public/ultralearn/labs/${f}`, import.meta.url), 'utf8'), ctx, { filename: f });
}
const M = ctx.Motion1D, S = M.scenes;
const near = (got, want, rel, what) => assert.ok(Math.abs(got - want) <= rel * Math.max(1, Math.abs(want)), `${what}: got ${got}, want ${want}`);

test('benchmark, Irodov 1.1: the raft and the motorboat', () => {
  const sc = S['irodov-1-1-raft'];
  // With the river at 3 km/h and tau = 1 h, they meet 6 km below A after 2 h, whatever the boat's own speed.
  for (const w of [4, 8, 12, 20, 30]) {
    const r = M.run(sc, { u: 3, w, tau: 1 });
    near(r.q.l, 6, 1e-9, `l with boat speed ${w}`);
    near(r.q.tMeet, 2, 1e-9, `meeting time with boat speed ${w}`);
    near(r.q.tBack, 1, 1e-9, `time back equals tau with boat speed ${w}`);
  }
  // The problem's way round: given tau and l, the engine recovers the river speed by itself.
  near(M.solve(sc, 'u', 'l', 6, { tau: 1, w: 12 }), sc.problem.answer.u(sc.problem.given), 1e-6, 'river speed found from l = 6 km');
  near(M.solve(sc, 'u', 'l', 6, { tau: 1, w: 25 }), 3, 1e-6, 'and again with another boat speed');
  // From the water, the raft stands still and the boat goes out and back symmetrically.
  const r = M.run(sc, { u: 3, w: 12, tau: 1 });
  for (const t of [0.3, 1, 1.7]) near(M.view(r, 'water', t).raft.x, 0, 1e-9, `raft at rest in the water frame at t = ${t}`);
  near(M.view(r, 'water', 1).boat.x, 12, 1e-9, 'boat 12 km from the raft (in the water) when it turns');
  near(M.view(r, 'water', 0.5).boat.v, 12, 1e-9, 'boat speed relative to the water going out');
  near(M.view(r, 'water', 1.5).boat.v, -12, 1e-9, 'and coming back');
  assert.equal(r.events.find(e => e.kind === 'phase').t, 1, 'the boat turns at tau');
});

test('benchmark, Irodov 1.10: deceleration proportional to the square root of speed', () => {
  const sc = S['irodov-1-10-brake'];
  for (const [v0, alpha] of [[9, 2], [16, 1], [4, 3.5], [25, 0.5]]) {
    const r = M.run(sc, { v0, alpha }), ans = sc.problem.answer;
    near(r.q.t, ans.t({ v0, alpha }), 2e-4, `stopping time for v0 = ${v0}, alpha = ${alpha}`);
    near(r.q.s, ans.s({ v0, alpha }), 2e-4, `stopping distance for v0 = ${v0}, alpha = ${alpha}`);
  }
  // The exact motion: v = (sqrt(v0) - alpha t / 2)^2 at every moment.
  const r = M.run(sc, { v0: 9, alpha: 2 });
  for (const t of [0.5, 1, 2, 2.5]) near(r.at(t).block.v, (3 - t) ** 2, 1e-6, `v at t = ${t}`);
  assert.ok(!r.events.some(e => e.kind === 'turn'), 'stopping is not reported as turning round');
});

test('NCERT Example 2.3: ball thrown up at 20 m/s from a 25 m building', () => {
  const sc = S['ncert-ball-building'], r = M.run(sc);
  near(r.q.rise, 20, 1e-9, 'height risen above the roof');
  near(r.q.tTop, 2, 1e-9, 'time to the top');
  near(r.q.tGround, 5, 1e-9, 'time to reach the ground');
  near(r.q.impact, 30, 1e-9, 'speed on hitting the ground');
  near(r.q.tGround, sc.problem.answer.tGround(r.p), 1e-9, 'matches the formula answer');
  // Distance and displacement differ once the ball turns round: back at the roof after 4 s, it has gone 40 m.
  near(r.at(4).ball.x, 25, 1e-9, 'back at the roof after 4 s');
  near(r.at(4).ball.d, 40, 1e-6, 'having travelled 40 m');
  // Area under v-t is the displacement (NCERT Fig. 2.4 and 2.5), with sign.
  near(M.area(r, 'ball', 0, 5), -25, 1e-6, 'signed area under v-t from 0 to 5 s');
});

test('NCERT Fig. 2.1 and Table 2.1: average velocity tends to 3.84 m/s at t = 4 s', () => {
  const r = M.run(S['ncert-tangent']);
  const table = [[2, 3.92], [1, 3.86], [0.5, 3.845], [0.1, 3.8402], [0.01, 3.84]];
  for (const [dT, want] of table) near(M.secant(r, 'car', 4, dT), want, 1e-5, `average velocity over ${dT} s`);
  near(r.q.v, 3.84, 1e-9, 'velocity at t = 4 s');
});

test('NCERT Table 2.2: Galileo\u2019s law of odd numbers', () => {
  const r = M.run(S['ncert-free-fall']);
  Array.from(r.q.ratio).forEach((x, k) => near(x, 2 * k + 1, 1e-9, `interval ${k + 1}`));
  near(r.at(1).stone.x, -4.9, 1e-9, 'falls 4.9 m in the first second');
});

test('NCERT Examples 2.6 and 2.7: stopping distance grows as v0 squared, plus the reaction distance', () => {
  const sc = S['ncert-stopping'];
  for (const [v0, tr, dec] of [[20, 0.2, 5], [10, 0, 5], [30, 1, 7.5]]) {
    const r = M.run(sc, { v0, tr, dec }), p = { v0, tr, dec };
    near(r.q.brake, sc.problem.answer.brake(p), 1e-9, `braking distance at ${v0} m/s`);
    near(r.q.total, sc.problem.answer.total(p), 1e-9, `total at ${v0} m/s with ${tr} s reaction`);
  }
  const d1 = M.run(sc, { v0: 10, tr: 0 }).q.brake, d2 = M.run(sc, { v0: 20, tr: 0 }).q.brake;
  near(d2 / d1, 4, 1e-9, 'double the speed, four times the braking distance');
});

test('uniform acceleration: displacement and distance, as in the motion graphs lab', () => {
  const r = M.run(S.uniform, { x0: 0, u: 4, a: -1 });
  near(r.q.disp, 0, 1e-9, 'back at the start after 8 s');
  near(r.q.dist, 16, 1e-6, 'after going 8 m out and 8 m back');
  const turn = r.event('car:turn');
  near(turn.t, 4, 1e-9, 'turns round at t = u / a');
  near(turn.S.car.x, 8, 1e-9, 'at x = u\u00b2 / 2a');
});

test('every Chapter 2 scene runs, with readable parameters and finite quantities', () => {
  for (const sc of Object.values(S)) {
    for (const [k, d] of Object.entries(sc.params)) {
      assert.ok(d.label && d.unit !== undefined && d.min <= d.value && d.value <= d.max, `${sc.id}.${k} has a label, a unit and a value in range`);
    }
    const r = M.run(sc);
    for (const [k, v] of Object.entries(r.q)) {
      const vals = typeof v === 'number' ? [v] : Array.from(v);
      assert.ok(vals.every(Number.isFinite), `${sc.id}: quantity ${k} is a number`);
    }
    assert.ok(sc.source && sc.title, `${sc.id} names its source`);
  }
});
