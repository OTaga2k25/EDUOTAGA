import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

// Load the Ultralearn scripts the way the browser does: classic scripts sharing window.UL.
const ctx = { matchMedia: () => ({ matches: false }), console, Math };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['check', 'content', 'plus', 'store']) {
  vm.runInContext(readFileSync(new URL(`../apps/web/public/ultralearn/js/${f}.js`, import.meta.url), 'utf8'), ctx, { filename: f + '.js' });
}
const { check: K, content: C, plus: P } = ctx.UL;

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

test('Plus One and Plus Two course covers all 28 NCERT chapters, each in one unit', () => {
  for (const cls of [11, 12]) {
    const chs = P.chapters.filter(c => c.cls === cls);
    assert.deepEqual(Array.from(chs, c => c.no), Array.from({ length: 14 }, (_, i) => i + 1), `class ${cls} chapters 1-14`);
    const inUnits = Array.from(P.classOf(cls).units.flatMap(u => u.ch)).sort((a, b) => a - b);
    assert.deepEqual(inUnits, Array.from(chs, c => c.no), `class ${cls}: every chapter in exactly one unit`);
    for (const c of chs) {
      const book = (cls === 11 ? 'keph' : 'leph') + (c.no <= (cls === 11 ? 7 : 8) ? '1' : '2');
      const n = cls === 11 ? (c.no <= 7 ? c.no : c.no - 7) : (c.no <= 8 ? c.no : c.no - 8);
      assert.equal(c.ncert, book + String(n).padStart(2, '0'), `${c.id} NCERT file code`);
      assert.ok(P.books[c.ncert.slice(0, 5)], `${c.id} book`);
      assert.ok(c.sections.length >= 4, `${c.id} has sections`);
      c.sections.forEach((s, i) => assert.ok(s.startsWith(`${c.no}.${i + 1} `), `${c.id} section ${i + 1} numbered: ${s}`));
      for (const id of c.bsc || []) assert.ok(C.station(id), `${c.id} links to BSc station ${id}`);
    }
  }
});

test('every lab sits in one division and every live lab opens a file that exists', () => {
  const ids = new Set();
  for (const l of P.labs) {
    assert.ok(!ids.has(l.id), `lab id ${l.id} is unique`); ids.add(l.id);
    assert.ok(P.chapter(l.ch), `${l.id}: chapter ${l.ch}`);
    assert.ok(['2d', '3d'].includes(l.dim), `${l.id}: division`);
    assert.ok(['concept', 'practical'].includes(l.kind) && ['edu', 'ul'].includes(l.where) && ['live', 'planned'].includes(l.status), l.id);
    if (l.status !== 'live' || l.href) continue;
    const path = l.where === 'edu' ? `../apps/web/public/experiments/physics/${l.id}/index.html` : `../apps/web/public/ultralearn/labs/${l.id}.html`;
    assert.ok(existsSync(new URL(path, import.meta.url)), `${l.id}: ${path}`);
    if (l.where === 'edu') {
      const dir = new URL(`../apps/web/public/experiments/physics/${l.id}/`, import.meta.url);
      const src = readdirSync(dir, { recursive: true }).filter(f => /\.(html|js|mjs)$/.test(f)).map(f => readFileSync(new URL(String(f).replace(/\\/g, '/'), dir), 'utf8')).join('\n');
      const uses3d = /THREE\.|three(\.module|\.min)?\.js|from ['"]three/.test(src);
      assert.equal(uses3d, l.dim === '3d', `${l.id}: division matches whether the lab uses three.js`);
    }
  }
});

test('every EDUOTAGA physics experiment is placed in the course', () => {
  const placed = new Set(P.labs.map(l => l.id));
  const dir = new URL('../apps/web/public/experiments/physics/', import.meta.url);
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) assert.ok(placed.has(e.name), `${e.name} is in plus.js`);
});

test('big picture: every chapter on exactly one strand; bridges, ideas and marks are consistent', () => {
  const ids = P.chapters.map(c => c.id), onStrand = P.strands.flatMap(s => Array.from(s.ch));
  assert.deepStrictEqual([...onStrand].sort(), [...ids].sort(), 'each chapter on one strand, none twice');
  for (const s of P.strands) for (const id of s.ch) assert.strictEqual(P.chapter(id).cls, s.cls, `${id} is in the year of strand ${s.id}`);
  for (const b of P.bridges) {
    assert.ok(P.chapter(b.from) && P.chapter(b.to), `bridge ${b.from} -> ${b.to} uses real chapters`);
    assert.ok(P.chapter(b.from).cls <= P.chapter(b.to).cls, `bridge ${b.from} -> ${b.to} goes forward`);
  }
  for (const d of P.ideas) for (const id of d.ch) assert.ok(P.chapter(id), `idea ${d.name} uses ${id}`);
  for (const K of P.classes) {
    const grouped = P.marks[K.cls].flatMap(g => Array.from(g.units));
    assert.deepStrictEqual(grouped, K.units.map(u => u.u), `Class ${K.cls} marks cover each unit once, in order`);
    assert.strictEqual(P.marks[K.cls].reduce((a, g) => a + g.m, 0), 70, `Class ${K.cls} marks add up to 70`);
  }
});
