// Ultralearn 1D motion engine: bodies on a straight line, motion in phases, events, frames and measurements.
// One engine for every Chapter 2 lab: a lab is a scene (data), not new code. Classic script, no build step.
//
// A scene:
//   params:  { name: { value, min, max, step, unit, label } }          sliders; every one readable and explorable
//   tEnd:    number | p => number                                       how long to run (an event may stop it sooner)
//   bodies:  [{ id, label, color, x0, v0, phases: [phase, ...] }]       x0, v0: number | p => number
//   phase:   { label, a } | { label, pos, vel?, acc? }                   a: number | (s, p) => number, s = { t, x, v, tp, S }
//            until: { t: p => .. } (a moment) | { dt: p => .. } (a duration) | { g: (S, p) => .., dir }  (a crossing)
//            set:   { v: (S, p) => .., x: (S, p) => .. }                  sudden change when the phase starts (a turn)
//   events:  [{ id, label, g: (S, p) => number, dir: -1|0|1, stop, active: S => bool }]   g crossing zero marks it
//   frames:  [{ id, label, x: (t, p) => .., v: (t, p) => .. } | { id, label, body }]       who is watching
//   quantities: { key: { label, unit, of: (r, p) => number } }          derived answers, shown and tested
// S (snapshot) maps body id -> { x, v, a, d (distance travelled), phase, tp (time in phase) }.
(function (root) {
  const val = (f, ...args) => (typeof f === 'function' ? f(...args) : f);

  function params(scene, over) {
    const p = {};
    for (const [k, d] of Object.entries(scene.params || {})) p[k] = d.value;
    return Object.assign(p, over || {});
  }

  function run(scene, over, opt) {
    opt = opt || {};
    const p = params(scene, over), B = scene.bodies;
    let T = val(scene.tEnd, p);
    const N = opt.steps || scene.steps || 4000, dt = T / N, eps = 1e-12 * T;
    const cur = B.map(() => ({ ph: 0, t0: 0 }));
    const phaseOf = i => B[i].phases[cur[i].ph];
    const explicit = i => typeof phaseOf(i).pos === 'function';
    // Formula bodies: position from pos(t); velocity and acceleration from vel/acc or by central differences.
    const dh = 1e-5 * Math.max(1, T);
    const posE = (i, t) => phaseOf(i).pos(t, p);
    const velE = (i, t) => { const f = phaseOf(i); return f.vel ? f.vel(t, p) : (f.pos(t + dh, p) - f.pos(t - dh, p)) / (2 * dh); };
    const accE = (i, t) => { const f = phaseOf(i); return f.acc ? f.acc(t, p) : f.vel ? (f.vel(t + dh, p) - f.vel(t - dh, p)) / (2 * dh) : (f.pos(t + dh, p) - 2 * f.pos(t, p) + f.pos(t - dh, p)) / (dh * dh); };

    // State: one [x, v, d] per body.
    let Y = B.map((b, i) => explicit(i) ? [posE(i, 0), velE(i, 0), 0] : [val(b.x0, p) || 0, val(b.v0, p) || 0, 0]);
    const snap = (t, Y) => { const S = {}; B.forEach((b, i) => { S[b.id] = { x: Y[i][0], v: Y[i][1], d: Y[i][2], phase: cur[i].ph, tp: t - cur[i].t0 }; }); return S; };
    const accel = (i, t, Y, S) => explicit(i) ? accE(i, t) : (val(phaseOf(i).a, { t, x: Y[i][0], v: Y[i][1], tp: t - cur[i].t0, S }, p) || 0);
    const full = (t, Y) => { const S = snap(t, Y); B.forEach((b, i) => { S[b.id].a = accel(i, t, Y, S); }); return S; };
    function deriv(t, Y) {
      const S = snap(t, Y);
      return Y.map((y, i) => explicit(i) ? [0, 0, Math.abs(velE(i, t))] : [y[1], accel(i, t, Y, S), Math.abs(y[1])]);
    }
    function rk4(t, Y, h) {
      const add = (A, K, c) => A.map((y, i) => y.map((u, j) => u + c * K[i][j]));
      const k1 = deriv(t, Y), k2 = deriv(t + h / 2, add(Y, k1, h / 2)), k3 = deriv(t + h / 2, add(Y, k2, h / 2)), k4 = deriv(t + h, add(Y, k3, h));
      const out = Y.map((y, i) => y.map((u, j) => u + h / 6 * (k1[i][j] + 2 * k2[i][j] + 2 * k3[i][j] + k4[i][j])));
      out.forEach((y, i) => { if (explicit(i)) { y[0] = posE(i, t + h); y[1] = velE(i, t + h); } });
      return out;
    }

    // Everything that can happen now: phase ends, scene events, and a body turning round (v changes sign).
    const fired = {}, last = {};
    function watchers() {
      const w = [];
      B.forEach((b, i) => {
        const f = phaseOf(i), u = f.until;
        if (u && cur[i].ph < b.phases.length - 1) {
          if (u.t != null || u.dt != null) { const tEndPh = u.t != null ? val(u.t, p) : cur[i].t0 + val(u.dt, p); w.push({ id: b.id + ':end' + cur[i].ph, kind: 'phase', i, dir: 1, g: t => t - tEndPh }); }
          else w.push({ id: b.id + ':end' + cur[i].ph, kind: 'phase', i, dir: u.dir || 0, g: (t, Y) => u.g(full(t, Y), p) });
        }
        if (!explicit(i)) w.push({ id: b.id + ':turn', kind: 'turn', i, dir: 0, g: (t, Y) => Y[i][1] });
      });
      for (const e of scene.events || []) {
        if (fired[e.id]) continue;
        w.push({ id: e.id, kind: 'event', e, dir: e.dir || 0, g: (t, Y) => { const S = full(t, Y); return !e.active || e.active(S, p) ? e.g(S, p) : NaN; } });
      }
      return w;
    }
    const crossed = (a, b, dir) => Number.isFinite(a) && Number.isFinite(b) && ((a < 0 && b >= 0 && dir >= 0) || (a > 0 && b <= 0 && dir <= 0));

    const r = { scene, p, t: [], bodies: {}, events: [] };
    // Move a body to its next phase at time t, applying any sudden change the new phase starts with.
    function nextPhase(i, t) {
      const b = B[i], old = phaseOf(i), S = full(t, Y);
      cur[i] = { ph: cur[i].ph + 1, t0: t };
      const nw = phaseOf(i), Sx = full(t, Y);
      if (nw.set && nw.set.x != null) Y[i][0] = val(nw.set.x, Sx, p);
      if (nw.set && nw.set.v != null) Y[i][1] = val(nw.set.v, Sx, p);
      if (explicit(i)) { Y[i][0] = posE(i, t); Y[i][1] = velE(i, t); }
      r.events.push({ id: b.id + ':end' + (cur[i].ph - 1), kind: 'phase', body: b.id, label: (b.label || b.id) + ': ' + (old.label || 'phase ' + cur[i].ph) + ' ends', t, S });
      last[b.id + ':turn'] = t;
    }
    // A phase timed to end now or earlier (for example a reaction time of zero) ends at once.
    function due(t) {
      let moved = false;
      B.forEach((b, i) => {
        for (let k = 0; k < b.phases.length; k++) {
          const u = phaseOf(i).until;
          if (!u || cur[i].ph >= b.phases.length - 1 || (u.t == null && u.dt == null)) break;
          const tEndPh = u.t != null ? val(u.t, p) : cur[i].t0 + val(u.dt, p);
          if (tEndPh > t + eps) break;
          nextPhase(i, t); moved = true;
        }
      });
      return moved;
    }
    B.forEach(b => { r.bodies[b.id] = { x: [], v: [], a: [], d: [], phase: [] }; });
    const record = (t, Y) => { const S = full(t, Y); r.t.push(t); B.forEach(b => { const o = r.bodies[b.id], s = S[b.id]; o.x.push(s.x); o.v.push(s.v); o.a.push(s.a); o.d.push(s.d); o.phase.push(s.phase); }); };
    due(0);
    record(0, Y);

    let t = 0, guard = 0;
    while (t < T - eps && guard++ < N * 4 + 1000) {
      const h = Math.min(dt, T - t), Y1 = rk4(t, Y, h), W = watchers();
      let hit = null, hBest = h;
      for (const w of W) {
        if (last[w.id] === t) continue;
        const g0 = w.g(t, Y), g1 = w.g(t + h, Y1);
        if (!crossed(g0, g1, w.dir)) continue;
        let lo = 0, hi = h;
        for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (crossed(g0, w.g(t + m, rk4(t, Y, m)), w.dir)) hi = m; else lo = m; }
        if (hi < hBest - eps || !hit) { hBest = hi; hit = [w]; } else if (Math.abs(hi - hBest) <= eps) hit.push(w);
      }
      if (!hit) { Y = Y1; t += h; record(t, Y); continue; }
      Y = rk4(t, Y, hBest); t += hBest; record(t, Y);
      let stop = false;
      const ending = hit.some(w => w.kind === 'event' && w.e.stop);
      for (const w of hit) {
        last[w.id] = t;
        const S = full(t, Y);
        if (w.kind === 'turn' && ending) continue;
        if (w.kind === 'turn') { r.events.push({ id: w.id, kind: 'turn', body: B[w.i].id, label: (B[w.i].label || B[w.i].id) + ' turns round', t, S }); continue; }
        if (w.kind === 'event') { fired[w.e.id] = true; r.events.push({ id: w.e.id, kind: 'event', label: w.e.label || w.e.id, t, S }); if (w.e.stop) stop = true; continue; }
        nextPhase(w.i, t); due(t);
        record(t, Y);
      }
      if (stop) { T = t; break; }
    }
    r.tEnd = t;
    r.event = id => r.events.find(e => e.id === id) || null;
    r.at = time => at(r, time);
    r.q = {};
    for (const [k, d] of Object.entries(scene.quantities || {})) { try { r.q[k] = d.of(r, p); } catch (e) { r.q[k] = NaN; } }
    return r;
  }

  // State at any moment: cubic Hermite in x (slope v) and in v (slope a), so readouts are accurate between samples.
  // At a sudden change (two samples at one moment) the value just after it is used.
  function at(r, time) {
    const T = r.t, n = T.length;
    let lo = 0, hi = n - 1;
    if (time <= T[0]) hi = 0; else if (time >= T[n - 1]) lo = hi = n - 1;
    else { while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= time) lo = m; else hi = m; } }
    while (lo + 1 < n && T[lo + 1] === T[lo] && T[lo] <= time) lo++;
    const S = {};
    for (const [id, o] of Object.entries(r.bodies)) {
      if (lo === hi || lo + 1 >= n || T[lo + 1] === T[lo]) { S[id] = { x: o.x[lo], v: o.v[lo], a: o.a[lo], d: o.d[lo], phase: o.phase[lo] }; continue; }
      const i = lo, j = lo + 1, h = T[j] - T[i], s = (time - T[i]) / h;
      const herm = (y0, y1, m0, m1) => { const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * h * m1; };
      S[id] = { x: herm(o.x[i], o.x[j], o.v[i], o.v[j]), v: herm(o.v[i], o.v[j], o.a[i], o.a[j]), a: o.a[i] + s * (o.a[j] - o.a[i]), d: herm(o.d[i], o.d[j], Math.abs(o.v[i]), Math.abs(o.v[j])), phase: o.phase[i] };
    }
    return S;
  }

  // Watch from a frame: the bank (default), a frame moving by a rule (the water), or any body.
  function frame(r, id, time) {
    if (!id || id === 'ground') return { x: 0, v: 0 };
    const f = (r.scene.frames || []).find(q => q.id === id) || { body: id };
    if (f.body) { const s = r.at(time)[f.body]; return { x: s.x, v: s.v }; }
    return { x: val(f.x, time, r.p) || 0, v: f.v ? f.v(time, r.p) : 0 };
  }
  const view = (r, id, time) => { const F = frame(r, id, time), S = r.at(time), out = {}; for (const [k, s] of Object.entries(S)) out[k] = Object.assign({}, s, { x: s.x - F.x, v: s.v - F.v }); return out; };

  // Measuring tools, as in NCERT Fig. 2.1 and Table 2.2.
  const secant = (r, body, time, dT) => (r.at(time + dT / 2)[body].x - r.at(time - dT / 2)[body].x) / dT;
  const intervals = (r, body, tau, n) => Array.from({ length: n }, (_, k) => Math.abs(r.at((k + 1) * tau)[body].x - r.at(k * tau)[body].x));
  // Signed area under v-t between two moments (= displacement), by Simpson's rule on the interpolated state.
  function area(r, body, t1, t2, m) {
    m = m || 400; const h = (t2 - t1) / m; let s = 0;
    for (let k = 0; k <= m; k++) s += (k === 0 || k === m ? 1 : k % 2 ? 4 : 2) * r.at(t1 + k * h)[body].v;
    return s * h / 3;
  }

  // Find the parameter value that makes a quantity equal a target (how a problem's unknown is recovered from what is measured).
  function solve(scene, name, key, target, over) {
    const d = scene.params[name], f = x => run(scene, Object.assign({}, over, { [name]: x })).q[key] - target;
    const n = 24; let a = d.min, fa = f(a);
    for (let k = 1; k <= n; k++) {
      const b = d.min + (d.max - d.min) * k / n, fb = f(b);
      if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
        let lo = a, hi = b, flo = fa;
        for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
        return (lo + hi) / 2;
      }
      a = b; fa = fb;
    }
    return NaN;
  }

  const M = { params, run, at, frame, view, secant, intervals, area, solve, scenes: {} };
  M.add = sc => { M.scenes[sc.id] = sc; return sc; };
  root.Motion1D = M;
})(typeof window !== 'undefined' ? window : globalThis);
