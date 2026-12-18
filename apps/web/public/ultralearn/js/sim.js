// Damped, driven mass-on-a-spring simulator: m x'' + b x' + k x = F0 cos(w t)
window.UL = window.UL || {};
(function () {
  const DEF = {
    m: { l: 'Mass m', u: 'kg', min: 0.2, max: 4, step: 0.1 },
    k: { l: 'Spring constant k', u: 'N/m', min: 5, max: 100, step: 1 },
    b: { l: 'Damping b', u: 'kg/s', min: 0, max: 25, step: 0.1 },
    F0: { l: 'Force amplitude F\u2080', u: 'N', min: 0, max: 3, step: 0.1 },
    w: { l: 'Drive frequency \u03c9', u: 'rad/s', min: 0.5, max: 15, step: 0.1 },
    x0: { l: 'Start position x\u2080', u: 'm', min: 0, max: 1, step: 0.05 }
  };
  const fmt = x => UL.check.fmt(x);
  const live = new Set();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function theory(p) {
    const w0 = Math.sqrt(p.k / p.m), g = p.b / p.m;
    const D = Math.sqrt((w0 * w0 - p.w * p.w) ** 2 + g * g * p.w * p.w);
    return { w0, g, Q: g > 0 ? w0 / g : Infinity, wd: g / 2 < w0 ? Math.sqrt(w0 * w0 - g * g / 4) : NaN,
      A: p.F0 / p.m / D, delta: Math.atan2(g * p.w, w0 * w0 - p.w * p.w) * 180 / Math.PI };
  }

  function mount(el, cfg) {
    const p = Object.assign({ m: 1, k: 25, b: 0, F0: 0, w: 5, x0: 0.6 }, cfg.p || {});
    const ctl = cfg.controls || [];
    const id = cfg.id || 'sim';
    el.innerHTML = `<div class="sim${cfg.hero ? ' sim-hero' : ''}">
      <span class="probe" style="color:var(--s-ink)"></span><span class="probe" style="color:var(--s-mute)"></span><span class="probe" style="color:var(--s-acc)"></span><span class="probe" style="color:var(--s-f)"></span>
      <canvas class="sim-c" aria-label="Mass on a spring with a graph of its position over time" role="img"></canvas>
      ${cfg.curve ? '<canvas class="sim-r" aria-label="Resonance curve: steady amplitude against driving frequency" role="img"></canvas>' : ''}
      ${cfg.hero ? '' : '<div class="sim-read" aria-live="polite"></div>'}
      ${ctl.length ? `<div class="sim-ctl">${ctl.map(key => { const d = DEF[key]; return `<label for="${id}-${key}"><span>${d.l} <b data-v="${key}">${p[key]}</b> ${d.u}</span><input type="range" id="${id}-${key}" data-k="${key}" min="${d.min}" max="${d.max}" step="${d.step}" value="${p[key]}"></label>`; }).join('')}<button type="button" class="btn" data-release>Release</button></div>` : ''}
    </div>`;
    const cv = el.querySelector('.sim-c'), rv = el.querySelector('.sim-r'), read = el.querySelector('.sim-read');
    const probes = [...el.querySelectorAll('.probe')];
    const s = { x: p.x0, v: 0, t: 0, trace: [], ups: [], col: null, frame: 0 };

    function release() { s.x = p.x0; s.v = 0; s.t = 0; s.trace = []; s.ups = []; }
    el.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => {
      const key = inp.dataset.k; p[key] = parseFloat(inp.value);
      el.querySelector(`[data-v="${key}"]`).textContent = inp.value;
      s.ups = [];
      if (key === 'x0') release();
    }));
    const rb = el.querySelector('[data-release]');
    if (rb) rb.addEventListener('click', release);

    function acc(x, v, t) { return (p.F0 * Math.cos(p.w * t) - p.b * v - p.k * x) / p.m; }
    function step(dt) {
      const h = 1 / 600, n = Math.max(1, Math.round(dt / h));
      for (let i = 0; i < n; i++) {
        const { x, v, t } = s;
        const k1x = v, k1v = acc(x, v, t);
        const k2x = v + k1v * h / 2, k2v = acc(x + k1x * h / 2, v + k1v * h / 2, t + h / 2);
        const k3x = v + k2v * h / 2, k3v = acc(x + k2x * h / 2, v + k2v * h / 2, t + h / 2);
        const k4x = v + k3v * h, k4v = acc(x + k3x * h, v + k3v * h, t + h);
        const nx = x + h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x);
        s.v = v + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
        s.t = t + h;
        if (x < 0 && nx >= 0 && Math.abs(s.v) > 1e-3) { s.ups.push(t + h * (-x) / (nx - x)); if (s.ups.length > 5) s.ups.shift(); }
        s.x = Math.max(-5, Math.min(5, nx));
      }
      s.trace.push([s.t, s.x]);
      while (s.trace.length && s.trace[0][0] < s.t - 8) s.trace.shift();
    }
    function period() {
      if (s.ups.length < 2) return NaN;
      const u = s.ups.slice(-4); return (u[u.length - 1] - u[0]) / (u.length - 1);
    }
    function colors() { s.col = probes.map(e => getComputedStyle(e).color); }
    function size(c) {
      const dpr = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [g, w, h];
    }
    function drawMain() {
      const [g, W, H] = size(cv);
      const [ink, mute, acc, fc] = s.col;
      g.clearRect(0, 0, W, H);
      const vert = W < 520 && !cfg.hero;
      const sw = vert ? W : W * 0.46, sh = vert ? H * 0.42 : H;
      const tx = vert ? 0 : sw + 16, ty = vert ? sh + 8 : 0, tw = vert ? W : W - sw - 16, th = vert ? H - sh - 8 : H;
      // spring and block
      const cy = sh / 2, wall = 10, mid = sw * 0.55, bw = Math.min(56, sw * 0.16), scale = (sw - mid - bw / 2 - 6) / 1.05;
      const bx = mid + Math.max(-1.05, Math.min(1.05, s.x)) * scale;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = mute; g.lineWidth = 3; g.beginPath(); g.moveTo(wall, cy - 34); g.lineTo(wall, cy + 34); g.stroke();
      g.setLineDash([4, 5]); g.lineWidth = 1; g.beginPath(); g.moveTo(mid, cy - 40); g.lineTo(mid, cy + 40); g.stroke(); g.setLineDash([]);
      const coils = 12, x1 = wall, x2 = bx - bw / 2;
      g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, cy);
      for (let i = 1; i <= coils * 2; i++) g.lineTo(x1 + (x2 - x1) * i / (coils * 2 + 1), cy + (i % 2 ? -12 : 12));
      g.lineTo(x2, cy); g.stroke();
      g.fillStyle = acc; g.fillRect(bx - bw / 2, cy - bw / 2, bw, bw);
      g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(bx - bw / 2, cy - bw / 2, bw, bw);
      g.fillStyle = mute; g.fillRect(wall, cy + bw / 2 + 2, sw - wall, 2);
      if (p.F0 > 0) {
        const fl = Math.cos(p.w * s.t) * Math.min(60, bw * 1.2), ay = cy - bw / 2 - 14;
        g.strokeStyle = fc; g.fillStyle = fc; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, ay); g.lineTo(bx + fl, ay); g.stroke();
        if (Math.abs(fl) > 6) { const d = Math.sign(fl); g.beginPath(); g.moveTo(bx + fl + d * 8, ay); g.lineTo(bx + fl - d * 2, ay - 6); g.lineTo(bx + fl - d * 2, ay + 6); g.fill(); }
        if (!cfg.hero) { g.font = '13px Figtree, system-ui, sans-serif'; g.fillText('force', Math.min(sw - 40, bx + 34), ay - 8); }
      }
      // trace
      let yr = 0.2; for (const [, x] of s.trace) yr = Math.max(yr, Math.abs(x) * 1.15);
      const X = t => tx + tw * (1 - (s.t - t) / 8), Y = x => ty + th / 2 - x / yr * (th / 2 - 6);
      g.strokeStyle = mute; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty + th / 2); g.lineTo(tx + tw, ty + th / 2); g.stroke();
      if (p.F0 > 0 && !cfg.hero) {
        g.setLineDash([5, 5]); g.strokeStyle = fc; g.lineWidth = 1.5; g.beginPath();
        for (let i = 0; i <= 160; i++) { const t = s.t - 8 + i * 8 / 160; const y = Y(Math.cos(p.w * t) * yr * 0.85); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
        g.stroke(); g.setLineDash([]);
      }
      g.strokeStyle = cfg.hero ? ink : acc; g.lineWidth = cfg.hero ? 3 : 2.5; g.beginPath();
      s.trace.forEach(([t, x], i) => i ? g.lineTo(X(t), Y(x)) : g.moveTo(X(t), Y(x)));
      g.stroke();
      if (!cfg.hero) {
        g.fillStyle = mute; g.font = '13px Figtree, system-ui, sans-serif';
        g.fillText('position x', tx + 4, ty + 14);
        if (p.F0 > 0) g.fillText('- - force', tx + 4, ty + 30);
        g.fillText('last 8 s \u2192 now', tx + tw - 100, ty + th - 4);
      }
    }
    function drawCurve() {
      if (!rv) return;
      const [g, W, H] = size(rv);
      const [ink, mute, acc, fc] = s.col;
      g.clearRect(0, 0, W, H);
      const L = 44, B = 26, pw = W - L - 10, ph = H - B - 10, wmax = 15;
      const A = w => theory(Object.assign({}, p, { w })).A;
      let amax = 0; for (let i = 1; i <= 300; i++) amax = Math.max(amax, A(i * wmax / 300));
      amax = Math.min(amax, 5) * 1.1 || 1;
      const X = w => L + pw * w / wmax, Y = a => 10 + ph * (1 - Math.min(a, amax) / amax);
      g.strokeStyle = mute; g.lineWidth = 1; g.beginPath(); g.moveTo(L, 10); g.lineTo(L, 10 + ph); g.lineTo(L + pw, 10 + ph); g.stroke();
      g.fillStyle = mute; g.font = '13px Figtree, system-ui, sans-serif';
      g.fillText('\u03c9 (rad/s)', L + pw - 64, H - 6); g.fillText('A (m)', 4, 22);
      for (const w of [0, 5, 10, 15]) g.fillText(String(w), X(w) - 4, 10 + ph + 16);
      g.fillText(fmt(amax / 1.1), 2, 40);
      g.strokeStyle = ink; g.lineWidth = 2; g.beginPath();
      for (let i = 1; i <= 300; i++) { const w = i * wmax / 300; i > 1 ? g.lineTo(X(w), Y(A(w))) : g.moveTo(X(w), Y(A(w))); }
      g.stroke();
      g.strokeStyle = fc; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(p.w), 10); g.lineTo(X(p.w), 10 + ph); g.stroke(); g.setLineDash([]);
      g.fillStyle = acc; g.beginPath(); g.arc(X(p.w), Y(A(p.w)), 6, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.5; g.stroke();
    }
    function readout() {
      if (!read) return;
      const th = theory(p), T = period();
      let amp = 0; const win = Math.max(2 * Math.PI / (p.F0 > 0 ? p.w : th.w0), 0.5);
      for (const [t, x] of s.trace) if (t > s.t - win) amp = Math.max(amp, Math.abs(x));
      const items = [['\u03c9\u2080', fmt(th.w0) + ' rad/s'], ['Measured period', isNaN(T) ? (p.b / p.m >= 2 * th.w0 ? 'no oscillation' : 'measuring\u2026') : fmt(T) + ' s']];
      if (p.b > 0) items.push(['\u03b3', fmt(th.g) + ' s\u207b\u00b9'], ['Q', fmt(th.Q)], [p.b / p.m < 2 * th.w0 - 1e-9 ? 'Underdamped' : (Math.abs(p.b / p.m - 2 * th.w0) < 0.05 * th.w0 ? 'Critically damped' : 'Overdamped'), '']);
      if (p.F0 > 0) items.push(['Steady amplitude (theory)', fmt(th.A) + ' m'], ['Lag \u03b4 (theory)', fmt(th.delta) + '\u00b0']);
      items.push(['Amplitude now', fmt(amp) + ' m']);
      read.innerHTML = items.map(([a, b]) => `<span>${a}${b ? ' <b>' + b + '</b>' : ''}</span>`).join('');
    }
    const api = {
      el,
      tick(dt) {
        if (s.frame % 60 === 0 || !s.col) colors();
        step(dt); drawMain();
        if (s.frame % 6 === 0) { drawCurve(); readout(); }
        s.frame++;
      }
    };
    if (cfg.hero && reduce) {
      colors(); for (let i = 0; i < 400; i++) step(1 / 50); drawMain();
      new ResizeObserver(() => { colors(); drawMain(); }).observe(cv);
    } else {
      live.add(api);
      if (live.size === 1) loop.last = 0, requestAnimationFrame(loop);
    }
    return api;
  }
  function loop(ts) {
    const dt = loop.last ? Math.min(0.05, (ts - loop.last) / 1000) : 1 / 60;
    loop.last = ts;
    for (const a of live) { if (!a.el.isConnected) { live.delete(a); continue; } a.tick(dt); }
    if (live.size) requestAnimationFrame(loop);
  }
  UL.sim = { mount, theory };
})();
