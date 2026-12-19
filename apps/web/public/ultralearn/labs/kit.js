// Ultralearn 2D lab kit: crisp canvases, sliders, readouts, graphs and an animation clock.
// Every 2D lab is one HTML file in this folder that loads kit.css and kit.js. No build step.
window.Kit = (function () {
  // Follow the light/dark choice of the EDUOTAGA site (same key the app uses).
  function theme() {
    let t = null;
    try { t = localStorage.getItem('eduotaga-theme') || 'light'; } catch (e) {}
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  }
  theme();
  addEventListener('storage', e => { if (e.key === 'eduotaga-theme') { theme(); Kit.redraw(); } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => Kit.redraw());

  // Resolve a CSS colour variable (which may use light-dark()) to a colour the canvas understands.
  let probe = null;
  const css = name => {
    if (!probe) { probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe); }
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe).color;
  };
  const colors = () => ({ ink: css('--ink'), mute: css('--mute'), rule: css('--rule'), bg: css('--card'),
    blue: css('--blue2'), red: css('--red'), green: css('--green'), amber: css('--amber') });
  const redraws = [];

  // A canvas that stays sharp on any screen and redraws when its box changes size.
  function canvas(el, draw) {
    const c = document.createElement('canvas');
    el.appendChild(c);
    const ctx = c.getContext('2d');
    const s = { c, ctx, w: 0, h: 0, draw };
    const fit = () => {
      const r = el.getBoundingClientRect(), d = devicePixelRatio || 1;
      s.w = r.width; s.h = r.height;
      c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      s.paint();
    };
    s.paint = () => { ctx.clearRect(0, 0, s.w, s.h); if (s.w && s.h) draw(ctx, s.w, s.h, colors()); };
    new ResizeObserver(fit).observe(el);
    redraws.push(s.paint);
    return s;
  }

  // Slider with a label and live value. opts: {label, min, max, step, value, unit, fmt, on}
  function slider(parent, o) {
    const id = 'k' + Math.random().toString(36).slice(2, 8);
    const wrap = document.createElement('label');
    wrap.className = 'k-slider';
    wrap.htmlFor = id;
    const show = v => (o.fmt ? o.fmt(v) : fmt(v)) + (o.unit ? ' ' + o.unit : '');
    wrap.innerHTML = `<span><b>${o.label}</b> <output></output></span><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}">`;
    const inp = wrap.querySelector('input'), out = wrap.querySelector('output');
    out.textContent = show(o.value);
    inp.addEventListener('input', () => { const v = +inp.value; out.textContent = show(v); o.on && o.on(v); });
    parent.appendChild(wrap);
    return { get value() { return +inp.value; }, set(v) { inp.value = v; out.textContent = show(+inp.value); }, input: inp };
  }

  // Number formatting for readouts: 3 significant figures, no trailing zeros, true minus sign.
  function fmt(x, sig = 3) {
    if (!Number.isFinite(x)) return '\u2013';
    if (Math.abs(x) < 1e-9) return '0';
    const a = Math.abs(x);
    const s = a >= 1e4 || a < 1e-3 ? x.toExponential(sig - 1).replace('e', '\u00d710^') : String(+x.toPrecision(sig));
    return s.replace('-', '\u2212');
  }

  // "Nice" axis ticks covering [lo, hi].
  function ticks(lo, hi, n = 5) {
    const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw) || raw;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toPrecision(10));
    return out;
  }
  // Pad a data range and snap it to ticks, keeping zero visible.
  function range(vals, pad = 0.08) {
    let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const p = (hi - lo) * pad;
    const t = ticks(lo - (lo < 0 ? p : 0), hi + (hi > 0 ? p : 0));
    return [Math.min(t[0], lo), Math.max(t[t.length - 1], hi)];
  }

  // Draw a graph in box {x, y, w, h}. o: {xr:[a,b], yr:[a,b], xlabel, ylabel, series:[{pts:[[x,y]], color, dash, width, fill}], dot:[x,y,color]}
  function plot(ctx, box, o, col) {
    const { x, y, w, h } = box, L = 46, B = 30, T = 8, R = 10;
    const pw = w - L - R, ph = h - T - B;
    const X = v => x + L + (v - o.xr[0]) / (o.xr[1] - o.xr[0]) * pw;
    const Y = v => y + T + ph - (v - o.yr[0]) / (o.yr[1] - o.yr[0]) * ph;
    ctx.save();
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.lineWidth = 1;
    ctx.fillStyle = col.mute; ctx.strokeStyle = col.rule;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (const v of ticks(o.yr[0], o.yr[1], 4)) { ctx.beginPath(); ctx.moveTo(x + L, Y(v)); ctx.lineTo(x + L + pw, Y(v)); ctx.stroke(); ctx.fillText(fmt(v), x + L - 6, Y(v)); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const v of ticks(o.xr[0], o.xr[1], 5)) ctx.fillText(fmt(v), X(v), y + T + ph + 6);
    // axes through zero
    ctx.strokeStyle = col.ink; ctx.lineWidth = 1.5;
    const y0 = Math.min(Math.max(0, o.yr[0]), o.yr[1]);
    ctx.beginPath(); ctx.moveTo(x + L, Y(y0)); ctx.lineTo(x + L + pw, Y(y0)); ctx.moveTo(x + L, y + T); ctx.lineTo(x + L, y + T + ph); ctx.stroke();
    ctx.fillStyle = col.ink; ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(o.ylabel || '', x + L + 6, y + T);
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(o.xlabel || '', x + L + pw, Y(y0) - 4);
    ctx.beginPath(); ctx.rect(x + L, y + T, pw, ph); ctx.clip();
    for (const s of o.series || []) {
      if (!s.pts.length) continue;
      if (s.fill) {
        ctx.fillStyle = s.fill; ctx.beginPath(); ctx.moveTo(X(s.pts[0][0]), Y(0));
        for (const [a, b] of s.pts) ctx.lineTo(X(a), Y(b));
        ctx.lineTo(X(s.pts[s.pts.length - 1][0]), Y(0)); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 2.5; ctx.setLineDash(s.dash || []);
      ctx.beginPath(); s.pts.forEach(([a, b], i) => i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b))); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (o.dot) { ctx.fillStyle = o.dot[2] || col.ink; ctx.beginPath(); ctx.arc(X(o.dot[0]), Y(o.dot[1]), 5, 0, 7); ctx.fill(); }
    ctx.restore();
    return { X, Y };
  }

  // Animation clock: calls step(dt) about 60 times a second while running; respects reduced motion by still working.
  function clock(step) {
    let on = false, last = 0;
    const f = t => { if (!on) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; step(dt); requestAnimationFrame(f); };
    return {
      get running() { return on; },
      start() { if (on) return; on = true; last = performance.now(); requestAnimationFrame(f); },
      stop() { on = false; }
    };
  }

  // Tell an embedding page (the Ultralearn app) what the student did, e.g. a challenge solved.
  function report(event, data) {
    try { if (window.parent !== window) window.parent.postMessage({ source: 'ul-lab', lab: document.body.dataset.lab, event, data }, location.origin); } catch (e) {}
  }

  return { canvas, slider, fmt, ticks, range, plot, clock, colors, report, redraw() { redraws.forEach(f => f()); } };
})();
