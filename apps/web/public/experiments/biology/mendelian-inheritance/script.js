/* Mendelian inheritance with gamete beads: monohybrid and dihybrid crosses (Plus Two botany, genetics). */
(function (root) {
  'use strict';
  // a gamete is a string: mono 'R' or 'r'; di 'RY', 'Ry', 'rY', 'ry'
  var GAMETES = { mono: ['R', 'r'], di: ['RY', 'Ry', 'rY', 'ry'] };
  function genotype(m, f) {   // e.g. 'Rr' or 'RrYy' with dominant allele first in each pair
    var out = '';
    for (var i = 0; i < m.length; i++) { var a = m[i], b = f[i]; out += a === a.toUpperCase() ? a + b : b + a; }
    return out;
  }
  function phenotype(g) {
    var shape = g.indexOf('R') >= 0 ? 'Round' : 'Wrinkled';
    if (g.length === 2) return shape;
    return shape + ' ' + (g.indexOf('Y') >= 0 ? 'yellow' : 'green');
  }
  var PHENO = { mono: ['Round', 'Wrinkled'], di: ['Round yellow', 'Round green', 'Wrinkled yellow', 'Wrinkled green'] };
  var EXPECT = { mono: [3, 1], di: [9, 3, 3, 1] };
  function draw(mode, rnd) { var G = GAMETES[mode]; return { m: G[Math.floor(rnd() * G.length)], f: G[Math.floor(rnd() * G.length)] }; }
  function tally(mode, draws) {
    var ph = {}, gt = {}; PHENO[mode].forEach(function (p) { ph[p] = 0; });
    draws.forEach(function (d) { var g = genotype(d.m, d.f); gt[g] = (gt[g] || 0) + 1; ph[phenotype(g)]++; });
    return { ph: ph, gt: gt, n: draws.length };
  }
  // Largest absolute difference between observed and expected proportions.
  // Six percentage points is a descriptive classroom threshold, not a significance test.
  var CLOSE = 0.06;
  function maxDeviation(counts, expected) {
    var n = counts.reduce(function (a, b) { return a + b; }, 0), sum = expected.reduce(function (a, b) { return a + b; }, 0);
    if (!n) return null;
    return Math.max.apply(null, counts.map(function (c, i) { return Math.abs(c / n - expected[i] / sum); }));
  }
  function describeAgreement(counts, expected) {
    var d = maxDeviation(counts, expected);
    if (d == null) return 'No observations yet.';
    return 'Observed proportions ' + (d < CLOSE ? 'are close to' : 'differ from') + ' the expected ' + expected.join(' : ') + ' ratio (largest difference: ' + (d * 100).toFixed(1) + ' percentage points). Random variation is normal; larger samples generally approach the expected proportions.';
  }
  function parseAnswer(value) {
    var s = String(value).trim();
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return NaN;
    return Number(s);
  }
  function checkCalculation(mode, t, raw) {
    if (t.n < 16) return { ok: false, text: 'Draw more pairs first (at least 50 is good).' };
    var v = parseAnswer(raw);
    if (mode === 'mono') {
      var R = t.ph.Round, W = t.ph.Wrinkled;
      if (!W) return { ok: false, text: 'No wrinkled seeds yet: the observed ratio cannot be written as x : 1. Draw more.' };
      var r = R / W;
      if (!Number.isFinite(v)) return { ok: false, text: 'Enter a non-negative decimal number for x.' };
      if (Math.abs(v - r) <= 0.02) return { ok: true, text: 'Correct calculation: ' + R + ' : ' + W + ' = ' + r.toFixed(2) + ' : 1. ' + describeAgreement([R, W], EXPECT.mono) };
      if (R && Math.abs(v - W / R) <= 0.02) return { ok: false, text: 'Divide the round count by the wrinkled count (dominant : recessive), not the other way round.' };
      return { ok: false, text: 'Ratio = number of round seeds (' + R + ') ÷ number of wrinkled seeds (' + W + '), written as x : 1.' };
    }
    var e = 9 / 16 * t.n;
    if (!Number.isFinite(v)) return { ok: false, text: 'Enter a non-negative decimal number for the expected count.' };
    if (Math.abs(v - e) <= 0.06) return { ok: true, text: 'Correct: expected round yellow = 9/16 × ' + t.n + ' = ' + e.toFixed(1) + '. You observed ' + t.ph['Round yellow'] + '.' };
    return { ok: false, text: 'Of every 16 zygotes, 9 are expected to be round yellow. Expected number = 9 ÷ 16 × total (' + t.n + ').' };
  }
  var exp = { maxDeviation: maxDeviation, describeAgreement: describeAgreement, checkCalculation: checkCalculation, GAMETES: GAMETES, PHENO: PHENO, EXPECT: EXPECT, genotype: genotype, phenotype: phenotype, draw: draw, tally: tally };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else root.Mend = exp;
})(this);
if (typeof document !== 'undefined') (function () {
  'use strict';
  var M = Mend, $ = function (id) { return document.getElementById(id); }, NS = 'http://www.w3.org/2000/svg', MANUAL = 8;
  var st = { mode: 'mono', draws: [], pending: null, tries: 0, idErr: 0, msg: null, calcOk: false, last: null };
  function fresh(mode) { st.mode = mode || st.mode; $('calcBox').innerHTML = st.mode === 'mono' ? '<label>Observed ratio round : wrinkled = x : 1. Enter x<input id="cR" inputmode="decimal"></label>' : '<label>Expected number of round yellow seeds<input id="cE" inputmode="decimal"></label>'; st.draws = []; st.pending = null; st.tries = 0; st.idErr = 0; st.calcOk = false; st.last = null; $('calcFb').textContent = ''; Array.prototype.forEach.call(document.querySelectorAll('#calcBox input'), function (i) { i.value = ''; }); }
  function invalidateCalculation(clearInput) {
    st.calcOk = false;
    $('calcFb').textContent = '';
    if (clearInput) { var input = $(st.mode === 'mono' ? 'cR' : 'cE'); if (input) input.value = ''; }
  }
  $('calcBox').addEventListener('input', function () { invalidateCalculation(false); });
  function say(k, t) { st.msg = { kind: k, text: t }; }
  var rnd = Math.random;
  $('modeChips').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b || b.getAttribute('data-m') === st.mode) return; fresh(b.getAttribute('data-m')); st.msg = null; render(); });
  $('drawBtn').addEventListener('click', function () {
    if (st.pending) { say('err', 'First decide the seed type for the pair you just drew.'); return render(); }
    var d = M.draw(st.mode, rnd); st.last = d;
    if (st.draws.length < MANUAL) { st.pending = d; st.tries = 0; say('', 'You drew ' + d.m + ' (male gamete) and ' + d.f + ' (female gamete): genotype ' + M.genotype(d.m, d.f) + '. What kind of seed does this zygote give?'); }
    else { st.draws.push(d); invalidateCalculation(true); say('', 'Drew ' + d.m + ' × ' + d.f + ' → ' + M.genotype(d.m, d.f) + ' (' + M.phenotype(M.genotype(d.m, d.f)).toLowerCase() + '). Beads returned to the bags.'); }
    render();
  });
  function bulk(n) {
    if (st.draws.length < MANUAL) { say('err', 'Draw and identify the first ' + MANUAL + ' pairs one at a time, so that you see how the genotype decides the seed.'); return render(); }
    if (st.pending) { say('err', 'First decide the seed type for the pair you just drew.'); return render(); }
    for (var i = 0; i < n; i++) { st.last = M.draw(st.mode, rnd); st.draws.push(st.last); }
    invalidateCalculation(true); say('', n + ' more pairs drawn (each bead returned after drawing). Total: ' + st.draws.length + '.'); render();
  }
  $('draw10').addEventListener('click', function () { bulk(10); });
  $('draw50').addEventListener('click', function () { bulk(50); });
  $('phenoBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]'); if (!b || !st.pending) return; var p = b.getAttribute('data-p'), g = M.genotype(st.pending.m, st.pending.f), right = M.phenotype(g);
    if (p === right || st.tries >= 1) {
      if (p !== right) { st.idErr++; say('warn', g + ' gives ' + right.toLowerCase() + ' seeds. ' + rule(g)); }
      else say('good', 'Right: ' + g + ' → ' + right.toLowerCase() + '. ' + (st.draws.length + 1 < MANUAL ? 'Return both beads to their bags and draw again.' : 'Now you can draw many pairs at once.'));
      st.draws.push(st.pending); st.pending = null; invalidateCalculation(true);
    } else { st.tries++; st.idErr++; say('err', 'Not quite. ' + rule(g) + ' Try again.'); }
    render();
  });
  function rule(g) { return 'R (round) is dominant over r (wrinkled)' + (g.length > 2 ? ', and Y (yellow) over y (green)' : '') + ': one dominant allele is enough to show the dominant character.'; }
  $('newSet').addEventListener('click', function () { fresh(); say('', 'Start again: empty table, beads back in the bags.'); render(); });
  $('checkCalc').addEventListener('click', function () {
    var t = M.tally(st.mode, st.draws), result = M.checkCalculation(st.mode, t, $(st.mode === 'mono' ? 'cR' : 'cE').value);
    st.calcOk = result.ok;
    $('calcFb').textContent = result.text;
    render();
  });

  function readingChecks() {
    var out = [], t = M.tally(st.mode, st.draws); if (!t.n) return out;
    out.push(t.n >= (st.mode === 'mono' ? 50 : 100) ? { k: 'ok', t: t.n + ' zygotes recorded.' } : { k: 'warn', t: 'Only ' + t.n + ' zygotes. Chance plays a big part in small samples: draw at least ' + (st.mode === 'mono' ? 50 : 100) + ' to see the ratio clearly.' });
    if (st.idErr) out.push({ k: 'warn', t: st.idErr + ' seed type' + (st.idErr > 1 ? 's' : '') + ' needed a second try. Remember: a heterozygote (Rr) looks like the dominant homozygote (RR).' });
    var exp = M.EXPECT[st.mode], counts = M.PHENO[st.mode].map(function (p) { return t.ph[p]; }), dev = M.maxDeviation(counts, exp);
    if (t.n >= 30) out.push({ k: dev < 0.06 ? 'ok' : 'tip', t: M.describeAgreement(counts, exp) });
    if (st.mode === 'mono' && t.n >= 30) { var g = t.gt, gen = [g.RR || 0, g.Rr || 0, g.rr || 0]; out.push({ k: 'tip', t: 'Genotypes RR : Rr : rr observed = ' + gen.join(' : ') + '. ' + M.describeAgreement(gen, [1, 2, 1]) + ' RR and Rr both give round seeds.' }); }
    if (st.mode === 'di' && t.n >= 30) { var shape = [t.ph['Round yellow'] + t.ph['Round green'], t.ph['Wrinkled yellow'] + t.ph['Wrinkled green']]; out.push({ k: 'tip', t: 'Shape alone, round : wrinkled observed = ' + shape.join(' : ') + '. ' + M.describeAgreement(shape, [3, 1]) + ' The model assumes independent assortment.' }); }
    return out;
  }

  /* ---------- drawing ---------- */
  function el(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
  var BEAD = { R: '#b8323c', r: '#f2ede2', RY: '#b8323c', Ry: '#2f6fb7', rY: '#e8a21c', ry: '#f2ede2' };
  function bead(g, x, y, gam, r) { g.appendChild(el('circle', { cx: x, cy: y, r: r, fill: BEAD[gam], stroke: '#2a2a2a', 'stroke-width': 1 })); g.appendChild(el('text', { x: x, y: y + r * 0.35, 'text-anchor': 'middle', class: 'bt', 'font-size': r * (gam.length > 1 ? 0.8 : 1.05), fill: gam[0] === 'r' && (gam === 'r' || gam === 'ry') ? '#2a2a2a' : '#fff' }, gam)); }
  function seed(g, x, y, ph, s) {
    var col = ph.indexOf('green') >= 0 ? '#8cbf4a' : '#f0cc3a', wr = ph.indexOf('Wrinkled') === 0;
    if (!wr) g.appendChild(el('circle', { cx: x, cy: y, r: s, fill: col, stroke: '#6b5a20', 'stroke-width': 1.5 }));
    else { var d = ''; for (var i = 0; i <= 16; i++) { var a = i / 16 * 2 * Math.PI, rr = s * (0.82 + 0.14 * Math.cos(a * 5)); d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }
      g.appendChild(el('path', { d: d + 'Z', fill: col, stroke: '#6b5a20', 'stroke-width': 1.5 })); for (var j = 0; j < 3; j++) g.appendChild(el('path', { d: 'M' + (x - s * 0.5) + ' ' + (y - s * 0.3 + j * s * 0.3) + ' q' + s * 0.5 + ' ' + (-s * 0.15) + ' ' + s + ' 0', stroke: 'rgba(80,60,20,.5)', fill: 'none' })); }
  }
  function draw() {
    var g = $('app'); while (g.firstChild) g.removeChild(g.firstChild);
    var G = M.GAMETES[st.mode];
    [['♂ gametes (pollen)', 24], ['♀ gametes (egg cells)', 222]].forEach(function (b, k) {
      var y0 = b[1]; g.appendChild(el('text', { x: 24, y: y0 + 4, class: 'lbl' }, b[0]));
      g.appendChild(el('path', { d: 'M24 ' + (y0 + 14) + ' h150 v140 q0 18 -18 18 h-114 q-18 0 -18 -18 z', fill: 'rgba(255,255,255,.08)', stroke: '#cfe0e8', 'stroke-width': 2 }));
      for (var i = 0; i < 20; i++) { var gam = G[i % G.length]; bead(g, 42 + (i % 5) * 28 + (Math.floor(i / 5) % 2) * 8, y0 + 34 + Math.floor(i / 5) * 30, gam, 11); }
    });
    var d = st.pending || st.last, mx = 290;
    g.appendChild(el('text', { x: mx, y: 28, 'text-anchor': 'middle', class: 'lbl' }, 'Fertilisation'));
    if (d) {
      bead(g, mx - 40, 82, d.m, 18); bead(g, mx + 40, 82, d.f, 18);
      g.appendChild(el('text', { x: mx, y: 88, 'text-anchor': 'middle', class: 'big' }, '×'));
      g.appendChild(el('path', { d: 'M' + mx + ' 112 v34', stroke: '#cfe0e8', 'stroke-width': 2, 'marker-end': 'url(#arr)' }));
      var gt = M.genotype(d.m, d.f); g.appendChild(el('text', { x: mx, y: 176, 'text-anchor': 'middle', class: 'geno' }, gt));
      if (!st.pending) { seed(g, mx, 240, M.phenotype(gt), 34); g.appendChild(el('text', { x: mx, y: 300, 'text-anchor': 'middle', class: 'lblm' }, M.phenotype(gt).toLowerCase() + ' seed')); }
      else { g.appendChild(el('circle', { cx: mx, cy: 240, r: 34, fill: 'none', stroke: '#9fb3be', 'stroke-dasharray': '5 4', 'stroke-width': 2 })); g.appendChild(el('text', { x: mx, y: 246, 'text-anchor': 'middle', class: 'big' }, '?')); }
    } else g.appendChild(el('text', { x: mx, y: 120, 'text-anchor': 'middle', class: 'lblm' }, 'Draw one bead from each bag'));
    var defs = el('defs', {}), mk = el('marker', { id: 'arr', markerWidth: 8, markerHeight: 8, refX: 4, refY: 4, orient: 'auto' }); mk.appendChild(el('path', { d: 'M0 0 L8 4 L0 8 z', fill: '#cfe0e8' })); defs.appendChild(mk); g.appendChild(defs);
    // Punnett square with counts
    var n = G.length, px = 392, py = 46, cs = n === 2 ? 104 : 54, cnt = {};
    st.draws.forEach(function (x) { var k = x.m + '|' + x.f; cnt[k] = (cnt[k] || 0) + 1; });
    g.appendChild(el('text', { x: px + 30 + n * cs / 2, y: 28, 'text-anchor': 'middle', class: 'lbl' }, 'Punnett square (your counts)'));
    G.forEach(function (gm, i) { bead(g, px + 30 + i * cs + cs / 2, py + 2, gm, n === 2 ? 13 : 11); bead(g, px + 12, py + 26 + i * cs + cs / 2, gm, n === 2 ? 13 : 11); });
    G.forEach(function (gf, r) { G.forEach(function (gm, c) {
      var x = px + 30 + c * cs, y = py + 26 + r * cs, gt = M.genotype(gm, gf), ph = M.phenotype(gt), hl = st.last && st.last.m === gm && st.last.f === gf && !st.pending;
      g.appendChild(el('rect', { x: x, y: y, width: cs, height: cs, fill: ph.indexOf('Round') === 0 ? (ph.indexOf('green') > 0 ? '#dfeecb' : '#fbf0c4') : (ph.indexOf('green') > 0 ? '#cfe3b4' : '#efe2b0'), stroke: hl ? '#ff7a00' : '#7d8a90', 'stroke-width': hl ? 3 : 1 }));
      g.appendChild(el('text', { x: x + cs / 2, y: y + cs * 0.42, 'text-anchor': 'middle', class: n === 2 ? 'pg' : 'pgs' }, gt));
      g.appendChild(el('text', { x: x + cs / 2, y: y + cs * 0.78, 'text-anchor': 'middle', class: n === 2 ? 'pc' : 'pcs' }, String(cnt[gm + '|' + gf] || 0)));
    }); });
    g.appendChild(el('text', { x: px + 30, y: 412, class: 'lblm' }, 'Zygotes: ' + st.draws.length));
  }
  function renderLearning(t, expected, sum) {
    var G = M.GAMETES[st.mode], grid = $('punnettGrid'), pairCounts = {}, expectedGenotypes = {};
    st.draws.forEach(function (d) { var key = d.m + '|' + d.f; pairCounts[key] = (pairCounts[key] || 0) + 1; });
    grid.innerHTML = ''; grid.style.gridTemplateColumns = 'repeat(' + (G.length + 1) + ', minmax(0,1fr))';
    function cell(label, sub, header, latest) {
      var e = document.createElement('div'); e.className = 'punnett-cell' + (header ? ' header' : '') + (latest ? ' latest' : '');
      var b = document.createElement('b'); b.textContent = label; e.appendChild(b);
      if (sub != null) { var sm = document.createElement('small'); sm.textContent = sub; e.appendChild(sm); } grid.appendChild(e);
    }
    cell('♀ / ♂', null, true); G.forEach(function (m) { cell(m, null, true); });
    G.forEach(function (f) { cell(f, null, true); G.forEach(function (m) {
      var gt = M.genotype(m, f); expectedGenotypes[gt] = (expectedGenotypes[gt] || 0) + 1;
      cell(gt, String(pairCounts[m + '|' + f] || 0) + ' seen', false, st.last && !st.pending && st.last.m === m && st.last.f === f);
    }); });
    var gen = $('genotypeBody'); gen.innerHTML = '';
    Object.keys(expectedGenotypes).forEach(function (g) {
      var tr = document.createElement('tr'); [g, String(t.gt[g] || 0), expectedGenotypes[g] + '/' + (G.length * G.length)].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); gen.appendChild(tr);
    });
    var bars = $('ratioBars'); bars.innerHTML = '';
    M.PHENO[st.mode].forEach(function (p, i) {
      var row = document.createElement('div'); row.className = 'ratio-row'; var label = document.createElement('b'); label.textContent = p; row.appendChild(label);
      [[t.n ? t.ph[p] / t.n * 100 : null, 'observed'], [expected[i] / sum * 100, 'expected']].forEach(function (entry) {
        var line = document.createElement('div'); line.className = 'ratio-line'; var track = document.createElement('div'); track.className = 'ratio-track';
        var fill = document.createElement('span'); fill.className = 'ratio-fill ' + entry[1]; fill.style.width = (entry[0] == null ? 0 : entry[0]) + '%'; track.appendChild(fill); line.appendChild(track);
        var value = document.createElement('span'); value.className = 'ratio-value'; value.textContent = entry[0] == null ? '—' : entry[0].toFixed(1) + '%'; value.setAttribute('aria-label', entry[1] + ' ' + value.textContent); line.appendChild(value); row.appendChild(line);
      }); bars.appendChild(row);
    });
    $('drawProgress').textContent = t.n < MANUAL ? 'Manual identification: ' + t.n + ' of ' + MANUAL + ' completed. Bulk draws unlock after all eight.' : t.n + ' offspring recorded. Suggested sample: at least ' + (st.mode === 'mono' ? 50 : 100) + '.';
    $('calcExample').textContent = st.mode === 'mono' ? 'Example: 36 round and 12 wrinkled gives 36 ÷ 12 = 3, or 3 : 1. Enter the ratio from your own observations, rounded to two decimal places.' : 'Example: for 80 offspring, expected round yellow = 9/16 × 80 = 45. Use your own total and round to one decimal place.';
    $('labConclusion').textContent = !t.n ? 'Draw offspring to compare observed and expected proportions.' : 'Observed ' + M.PHENO[st.mode].map(function (p) { return p.toLowerCase() + ': ' + t.ph[p]; }).join(', ') + ' (n = ' + t.n + '). ' + M.describeAgreement(M.PHENO[st.mode].map(function (p) { return t.ph[p]; }), expected) + (t.n < (st.mode === 'mono' ? 50 : 100) ? ' Collect more observations before drawing a conclusion.' : '');
  }
  function render() {
    Array.prototype.forEach.call(document.querySelectorAll('#modeChips [data-m]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === st.mode)); });
    $('given').innerHTML = st.mode === 'mono' ? 'Cross: Rr (round) × Rr (round), pea seed shape.<br>Each bag holds equal numbers of R and r beads: the gametes of a heterozygous parent.' : 'Cross: RrYy × RrYy (round yellow × round yellow).<br>Each bag holds equal numbers of RY, Ry, rY and ry beads: the four kinds of gametes.';
    $('phenoBtns').innerHTML = M.PHENO[st.mode].map(function (p) { return '<button type="button" class="btn" data-p="' + p + '"' + (st.pending ? '' : ' disabled') + '>' + p + '</button>'; }).join('');
    $('draw10').disabled = $('draw50').disabled = st.draws.length < MANUAL || !!st.pending;
    var t = M.tally(st.mode, st.draws), exp = M.EXPECT[st.mode], sum = exp.reduce(function (a, b) { return a + b; });
    renderLearning(t, exp, sum);
    var body = $('obsBody'); body.innerHTML = '';
    M.PHENO[st.mode].forEach(function (p, i) { var tr = document.createElement('tr'); [p, String(t.ph[p]), exp[i] + '/' + sum, (exp[i] / sum * t.n).toFixed(1)].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); body.appendChild(tr); });
    var list = $('checks'), items = readingChecks(); list.innerHTML = '';
    items.forEach(function (c) { var li = document.createElement('li'); li.className = c.k; li.textContent = c.t; list.appendChild(li); }); $('checksH').hidden = !items.length;
    var stt = $('status'), m = st.msg || { kind: '', text: 'Draw one bead from each bag without looking: one male and one female gamete. Together they form a zygote.' }; stt.textContent = m.text; stt.className = 'status' + (m.kind ? ' ' + m.kind : '');
    draw();
  }
  fresh('mono'); render();
  if (typeof window !== 'undefined') window.__mend = st;
})();
