import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Load the Ultralearn scripts the way the browser does: classic scripts sharing window.UL.
const ctx = { matchMedia: () => ({ matches: false }), console, Math };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['check', 'content', 'store']) {
  vm.runInContext(readFileSync(new URL(`../apps/web/public/ultralearn/js/${f}.js`, import.meta.url), 'utf8'), ctx, { filename: f + '.js' });
}
const { check: K, content: C } = ctx.UL;

test('answer parser reads the formats students type', () => {
  const cases = [['0.05', 0.05], ['5e-2', 0.05], ['5×10^-2', 0.05], ['5x10^-2', 0.05], ['2*pi/20', Math.PI / 10],
    ['2π', 2 * Math.PI], ['2pi', 2 * Math.PI], ['sqrt(2)', Math.SQRT2], ['√2', Math.SQRT2], ['(1+2)^2', 9], ['-3', -3]];
  for (const [s, v] of cases) assert.ok(Math.abs(K.num(s) - v) <= 1e-9 * Math.abs(v), s);
  assert.ok(Number.isNaN(K.num('abc')));
});

function checkProblem(name, steps) {
  for (const s of steps) {
    assert.ok(Number.isFinite(s.ans), `${name}: ${s.label} has a finite answer`);
    assert.ok(K.judge(String(s.ans), s).ok, `${name}: exact answer accepted for ${s.label}`);
    assert.ok(K.judge(K.fmt(s.ans).replace('×10^', 'e'), s).ok, `${name}: rounded answer accepted for ${s.label}`);
  }
}

test('every generated problem accepts its own answer', () => {
  for (const id of C.liveIds()) {
    const n = C.station(id);
    for (let k = 0; k < 200; k++) checkProblem(id, n.gen().steps);
    checkProblem(id + ' faded', n.faded.ask());
  }
  for (const [k, g] of Object.entries(C.drills)) for (let i = 0; i < 100; i++) checkProblem('drill ' + k, g().steps);
});

test('predictions have one right option and every wrong option names a known mistake', () => {
  for (const id of C.liveIds()) for (const p of C.station(id).predict) {
    assert.equal(p.opts.filter(o => o.ok).length, 1, id);
    for (const o of p.opts) if (!o.ok) assert.ok(C.tags[o.tag], `${id}: tag ${o.tag}`);
  }
  for (const [k, v] of Object.entries(C.tags)) if (v.drill) assert.ok(C.drills[v.drill], `drill for ${k}`);
});

test('station lab links point at experiments that exist', () => {
  for (const id of C.liveIds()) for (const l of C.station(id).labs || []) {
    const html = readFileSync(new URL(`../apps/web/public/experiments/physics/${l.slug}/index.html`, import.meta.url), 'utf8');
    assert.ok(html.length > 0, l.slug);
  }
});
