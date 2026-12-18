// Number parser and answer checker. No eval: a tiny recursive-descent parser.
// Accepts: 0.05, 5e-2, 5×10^-2, 5x10^-2, 2*pi, 2π, sqrt(2), √2, 1/3, (1+2)^2
window.UL = window.UL || {};
(function () {
  function tokens(s) {
    s = String(s).trim().replace(/,/g, '').replace(/[×·]/g, '*').replace(/−/g, '-')
      .replace(/(\d)\s*x\s*10/gi, '$1*10').replace(/\s+/g, '');
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
      if (num) { out.push({ t: 'n', v: parseFloat(num[0]) }); i += num[0].length; continue; }
      if (s.slice(i, i + 2).toLowerCase() === 'pi') { out.push({ t: 'n', v: Math.PI }); i += 2; continue; }
      if (c === 'π') { out.push({ t: 'n', v: Math.PI }); i++; continue; }
      if (s.slice(i, i + 4).toLowerCase() === 'sqrt') { out.push({ t: 'f' }); i += 4; continue; }
      if (c === '√') { out.push({ t: 'f' }); i++; continue; }
      if ('+-*/^()'.includes(c)) { out.push({ t: c }); i++; continue; }
      throw new Error('bad');
    }
    return out;
  }
  function parse(str) {
    const tk = tokens(str);
    let p = 0;
    const peek = () => tk[p] && tk[p].t;
    const eat = t => { if (peek() !== t) throw new Error('bad'); p++; };
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') { const o = tk[p++].t; const r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    function term() {
      let v = power();
      for (;;) {
        const t = peek();
        if (t === '*' || t === '/') { p++; const r = power(); v = t === '*' ? v * r : v / r; }
        else if (t === 'n' || t === '(' || t === 'f') { v *= power(); } // implicit: 2pi, 2(3)
        else return v;
      }
    }
    function power() {
      const b = unary();
      if (peek() === '^') { p++; return Math.pow(b, power()); }
      return b;
    }
    function unary() {
      if (peek() === '-') { p++; return -unary(); }
      if (peek() === '+') { p++; return unary(); }
      return prim();
    }
    function prim() {
      const t = peek();
      if (t === 'n') return tk[p++].v;
      if (t === 'f') { p++; return Math.sqrt(prim()); }
      if (t === '(') { p++; const v = expr(); eat(')'); return v; }
      throw new Error('bad');
    }
    const v = expr();
    if (p !== tk.length) throw new Error('bad');
    return v;
  }
  function num(s) {
    if (s == null || String(s).trim() === '') return NaN;
    try { const v = parse(s); return isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  }
  function close(a, b, step) {
    if (step && step.abs != null) return Math.abs(a - b) <= step.abs;
    const tol = (step && step.tol) || 0.02;
    return Math.abs(a - b) <= tol * Math.abs(b) + 1e-12;
  }
  // Returns {ok, tag, msg}
  function judge(text, step) {
    const v = num(text);
    if (isNaN(v)) return { ok: false, tag: null, msg: 'Can\u2019t read that number. Try 0.05, 5e-2 or 2*pi/20.' };
    if (close(v, step.ans, step)) return { ok: true };
    for (const w of step.wrongs || []) {
      if (isFinite(w[0]) && close(v, w[0], step)) return { ok: false, tag: w[1] };
    }
    if (close(-v, step.ans, step)) return { ok: false, tag: 'sign' };
    for (const k of [-3, -2, -1, 1, 2, 3]) {
      if (close(v, step.ans * Math.pow(10, k), { tol: 0.02 })) return { ok: false, tag: 'units' };
    }
    return { ok: false, tag: 'arithmetic' };
  }
  // Feynman rubric: which points does the text touch?
  function rubric(text, points) {
    return points.map(pt => ({ p: pt.p, probe: pt.probe, hit: pt.re.test(text || '') }));
  }
  function fmt(x) {
    if (!isFinite(x)) return '\u2014';
    const a = Math.abs(x);
    if (a !== 0 && (a < 1e-3 || a >= 1e5)) {
      const [m, e] = x.toExponential(2).split('e');
      return m + '\u00d710^' + parseInt(e, 10);
    }
    return String(Number(x.toPrecision(4)));
  }
  UL.check = { num, close, judge, rubric, fmt };
})();
