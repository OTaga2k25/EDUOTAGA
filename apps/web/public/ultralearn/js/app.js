// Screens and routing. Views: #today #course #labs #map #sprint #review #drill #lab
{
  const P = UL.plus, C = UL.content, S = UL.store, K = UL.check, fmt = K.fmt;
  const main = document.getElementById('main');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STEPS = ['Focus', 'Recall', 'See', 'Predict and test', 'Do', 'Explain', 'Wrap up'];
  const PRINC = ['Focus', 'Retrieval', 'See: worked examples', 'Directness', 'Drill and feedback', 'Intuition', 'Retention'];
  const VIEWS = ['today', 'course', 'labs', 'map', 'sprint', 'review', 'drill', 'lab'];
  let st;
  let timerId = null;

  const save = () => S.save(st);
  // Served by the EDUOTAGA website (at /ultralearn/), labs are on the same site; anywhere else, on edu.otaga.in.
  // Labs open in a new tab so the sprint in this tab is never lost.
  const ON_SITE = location.pathname.startsWith('/ultralearn/');
  const SAME_SITE = (() => { try { return window.parent !== window && window.parent.location.host === location.host; } catch (e) { return false; } })();
  const LAB_BASE = ON_SITE || SAME_SITE ? '' : 'https://edu.otaga.in';
  // Follow the website's light/dark choice: from the parent page when embedded, else from its saved setting.
  if (SAME_SITE) {
    const root = window.parent.document.documentElement;
    const sync = () => { document.documentElement.dataset.theme = root.classList.contains('dark') ? 'dark' : 'light'; };
    sync(); new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  } else if (ON_SITE) {
    const sync = () => { let t = null; try { t = localStorage.getItem('eduotaga-theme') || 'light'; } catch (e) {} if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
    sync(); addEventListener('storage', e => { if (e.key === 'eduotaga-theme') { sync(); toggleSync(); } });
  }
  // The logo goes to the EDUOTAGA home page; the light/dark switch saves the same setting the site uses.
  const home = document.getElementById('home'), tgl = document.getElementById('tgl');
  if (home && !ON_SITE && !SAME_SITE) home.href = 'https://edu.otaga.in/';
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  function toggleSync() { if (tgl) tgl.setAttribute('aria-checked', String(isDark())); }
  if (tgl && !SAME_SITE) {
    tgl.hidden = false; toggleSync();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', toggleSync);
    tgl.addEventListener('click', () => {
      const t = isDark() ? 'light' : 'dark';
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem('eduotaga-theme', t); } catch (e) {}
      toggleSync();
    });
  }
  const labLinks = n => (n.labs || []).map(l => `<a class="btn" href="${LAB_BASE}/experiments/${l.slug}" target="_blank" rel="noopener">${esc(l.title)} \u2197</a>`).join('');
  const view = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : 'today'; };
  const go = v => { if (location.hash.slice(1) === v) render(); else location.hash = v; };
  const tagLabel = t => (C.tags[t] && C.tags[t].label) || t;
  const tagMsg = t => (C.tags[t] && C.tags[t].msg) || '';
  const nextNode = () => C.liveIds().find(id => !(st.nodes[id] && st.nodes[id].done)) || C.liveIds()[0];
  const weakest = () => Object.entries(st.tags).filter(([t]) => C.tags[t] && C.tags[t].drill).sort((a, b) => b[1] - a[1])[0];

  // ---------- shared: a multi-step problem with checking, hints and solutions ----------
  // prob = {given, steps:[step]}, rec = {a:[answers], n:[attempts], ok:[bool], shown:[bool], fb:[{ok,tag,msg}]}
  function newRec(n) { return { a: Array(n).fill(''), n: Array(n).fill(0), ok: Array(n).fill(false), shown: Array(n).fill(false), fb: Array(n).fill(null) }; }
  function probHTML(prob, rec, key) {
    return `<div class="prob"><p class="given">${prob.given}</p>${prob.steps.map((s, i) => {
      const fb = rec.fb[i], done = rec.ok[i] || rec.shown[i];
      const hints = s.hints.slice(0, Math.min(rec.n[i], s.hints.length));
      return `<div class="pstep${rec.ok[i] ? ' good' : ''}">
        <label for="${key}-${i}">${s.label}${s.unit ? ' <span class="unit">(' + s.unit + ')</span>' : ''}</label>
        <div class="row">
          <input id="${key}-${i}" inputmode="decimal" autocomplete="off" value="${esc(rec.a[i])}" data-ans="${key}" data-i="${i}" ${done ? 'disabled' : ''} placeholder="e.g. 0.05 or 2*pi/20">
          ${done ? '' : `<button type="button" class="btn primary" data-act="check" data-key="${key}" data-i="${i}">Check</button>`}
        </div>
        ${fb ? `<p class="fb ${fb.ok ? 'ok' : 'no'}">${fb.ok ? 'Correct.' : esc(fb.msg || tagMsg(fb.tag))}</p>` : ''}
        ${hints.length && !done ? `<ol class="hints">${hints.map(h => `<li>${h}</li>`).join('')}</ol>` : ''}
        ${!done && rec.n[i] === 0 ? '<p class="mute small">Hints unlock after each attempt.</p>' : ''}
        ${!done && rec.n[i] >= 3 ? `<button type="button" class="btn" data-act="showsol" data-key="${key}" data-i="${i}">Show the solution</button>` : ''}
        ${done ? `<p class="sol">${s.sol}</p>` : ''}
      </div>`;
    }).join('')}</div>`;
  }
  function getProb(key) {
    if (key === 'faded') return { prob: { given: '', steps: st.sprint.faded.steps }, rec: st.sprint.faded.rec };
    if (key === 'do') { const d = st.sprint.do; return { prob: d.probs[d.i], rec: d.recs[d.i] }; }
    if (key === 'drill') { const d = st.drill; return { prob: d.items[d.i], rec: d.recs[d.i] }; }
  }
  function checkStep(key, i) {
    const { prob, rec } = getProb(key);
    const step = prob.steps[i];
    const inp = document.getElementById(key + '-' + i);
    rec.a[i] = inp ? inp.value : rec.a[i];
    const r = K.judge(rec.a[i], step);
    if (r.tag === null && !r.ok) { rec.fb[i] = r; render(); return; }
    rec.n[i]++;
    rec.fb[i] = r;
    if (r.ok) rec.ok[i] = true;
    else {
      S.addTag(st, r.tag);
      if (st.sprint && key !== 'drill') st.sprint.errs.push(r.tag);
    }
    save(); render();
    const nx = document.getElementById(key + '-' + (i + 1));
    if (r.ok && nx) nx.focus();
  }
  const solved = rec => rec.ok.every((o, i) => o || rec.shown[i]);

  // ---------- Today ----------
  function vToday() {
    const due = S.dueCards(st).length, nid = nextNode(), n = C.station(nid), wk = weakest();
    const live = C.liveIds(), done = live.filter(id => st.nodes[id] && st.nodes[id].done).length;
    return `<section class="hero band">
      <div class="hero-in">
        <div class="hero-txt">
          <p class="kicker">EDUOTAGA Ultralearn \u00b7 Plus One and Plus Two Physics, then BSc</p>
          <h1>Learn smarter, in less time</h1>
          <p class="lede">Every chapter of the NCERT Class 11 and 12 Physics books, with 2D and 3D labs, and proven learning methods: focused sprints, recall, worked examples, predictions you test in a simulator, step-checked problems and spaced review.</p>
          <div class="row">
            <a class="btn big light" href="#course">Open the course</a>
            ${st.sprint ? `<button class="btn big ghost" data-act="resume">Resume: ${esc(C.station(st.sprint.node).title)}</button>` : `<a class="btn big ghost" href="#labs">Explore the labs</a>`}
          </div>
        </div>
        <div class="hero-sim" id="hero-sim"></div>
      </div>
    </section>
    <section class="band">
      <div class="wrap stats">
        <div class="stat"><span class="num">${due}</span><span>review cards due</span>${due ? '<a class="btn" href="#review">Review now</a>' : `<span class="mute small">${Object.keys(st.cards).length ? 'All caught up' : 'Cards arrive after your first sprint'}</span>`}</div>
        <div class="stat"><span class="num">${done}<small>/${live.length}</small></span><span>stations done</span><a class="btn" href="#map">Open map</a></div>
        <div class="stat"><span class="num">${S.weekFocus(st)}<small> min</small></span><span>focused this week</span><span class="mute small">Counted when a sprint ends</span></div>
        <div class="stat"><span class="num sm">${wk ? esc(tagLabel(wk[0])) : 'None yet'}</span><span>weakest skill${wk ? ' \u00b7 ' + wk[1] + (wk[1] === 1 ? ' slip' : ' slips') : ''}</span>${wk ? `<button class="btn" data-act="drilltag" data-tag="${wk[0]}">Drill it</button>` : '<span class="mute small">Found from your wrong answers</span>'}</div>
      </div>
    </section>
    <section class="band alt">
      <div class="wrap">
        <h2>How a sprint works</h2>
        <p class="mute">Each step uses one of Scott Young\u2019s ultralearning principles.</p>
        <ol class="steps">${STEPS.map((s, i) => `<li><b>${s}</b><span>${PRINC[i]}</span></li>`).join('')}</ol>
      </div>
    </section>`;
  }

  // ---------- Map ----------
  function vMap() {
    const sel = C.station(st.ui.sel || 'shm');
    return `<section class="band">
      <div class="wrap">
        <h1>Your BSc Physics map, first year to final year</h1>
        <p class="lede">Seven tracks, each matched to MIT courses, IIT courses and a section of the IIT JAM Physics syllabus. Start with Oscillations: Plus Two already gives you half of it. Bold stations are ready now.</p>
        <div class="metro">${C.tracks.map(t => `<div class="line" style="--lc:${t.color}">
          <div class="lname"><b>${t.name}</b>${t.start ? ' <span class="pill">Start here</span>' : ''}<span class="mute small">${t.src}</span></div>
          <div class="stops">${t.stations.map(s => {
            const d = st.nodes[s.id] && st.nodes[s.id].done;
            return `<button class="stop${s.live ? ' live' : ''}${d ? ' done' : ''}${sel && sel.id === s.id ? ' sel' : ''}" data-act="sel" data-node="${s.id}" aria-pressed="${sel && sel.id === s.id}"><i></i><span>${s.title}</span></button>`;
          }).join('')}</div></div>`).join('')}</div>
        <div class="btech">
          <h2>BTech engineering <span class="pill">Coming next</span></h2>
          <p class="mute">${C.btech.src}</p>
          <div class="bgroups">${C.btech.groups.map(g => `<div><h3>${g.name}</h3><ul class="chips">${g.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>
        </div>
      </div>
    </section>
    <section class="band alt" id="detail">
      <div class="wrap">${sel ? detail(sel) : ''}</div>
    </section>`;
  }
  function detail(n) {
    const d = st.nodes[n.id];
    if (!n.live) return `<h2>${n.title}</h2><p class="mute">${n.trackObj.name} \u00b7 taught in ${n.trackObj.src}</p><p>This station is being written. Start with the Oscillations track, which is ready now.</p>`;
    return `<div class="detail">
      <div>
        <h2>${n.title}</h2>
        <p class="mute">${n.trackObj.name} \u00b7 about ${n.minutes} minutes \u00b7 ${d && d.done ? 'done ' + d.sprints + '\u00d7' : 'not started'}</p>
        <p><b>Why it matters.</b> ${n.why}</p>
        <p><b>From Plus Two.</b> ${n.plusTwo}</p>
        <p><b>What\u2019s new at BSc level.</b> ${n.bsc}</p>
        <button class="btn primary big" data-act="start" data-node="${n.id}">${d && d.done ? 'Sprint again' : 'Start this sprint'}</button>
      </div>
      <div>
        <h3>You will be able to</h3>
        <ul class="ticks">${n.outcomes.map(o => `<li>${o}</li>`).join('')}</ul>
        <h3>Where this is taught</h3>
        <p class="mute">${n.trackObj.src}</p>
        ${n.labs ? `<h3>Do it in an EDUOTAGA lab</h3><div class="row labs">${labLinks(n)}</div>` : ''}
      </div>
    </div>`;
  }

  // ---------- Course: Plus One and Plus Two (NCERT Class 11 and 12) ----------
  const labHref = l => l.href || (l.where === 'edu' ? `${LAB_BASE}/experiments/${l.id}` : `labs/${l.id}.html`);
  const readOf = id => st.read[id] || [];
  const chPct = c => Math.round(readOf(c.id).length / c.sections.length * 100);
  const dimName = { '2d': '2D labs', '3d': '3D labs' };
  function labItem(l) {
    const tags = `<span class="ltag">${l.kind === 'practical' ? 'Practical' : 'Concept'}</span>${l.extra ? '<span class="ltag">Board practical, not in the NCERT book</span>' : ''}`;
    if (l.status !== 'live') return `<li class="lab-i planned"><span class="lt">${esc(l.title)}</span><span class="ltags">${tags}<span class="ltag soon">Planned</span></span></li>`;
    const ext = !l.href && l.where === 'edu';
    return `<li class="lab-i"><a href="${labHref(l)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l.title)}${ext ? ' \u2197' : ''}</a><span class="ltags">${tags}</span></li>`;
  }
  function vCourse() {
    const cls = st.ui.cls ? +st.ui.cls : 0, K = P.classOf(cls);
    const sel = P.chapter(st.ui.ch) || (cls ? P.chapters.find(c => c.cls === cls) : null);
    const tabs = [[0, 'Big picture', 'How it all fits'], ...P.classes.map(k => [k.cls, k.name, k.sub])];
    return `<section class="band">
      <div class="wrap">
        <h1>Plus One and Plus Two Physics</h1>
        <p class="lede">All 28 chapters of the NCERT books, in the order of the CBSE units. Each chapter has the textbook reading, 2D labs for ideas and graphs, and 3D labs for apparatus and anything that needs depth.</p>
        <div class="seg" role="group" aria-label="View">${tabs.map(([k, n, sub]) => `<button class="segb${k === cls ? ' on' : ''}" data-act="cls" data-cls="${k}" aria-pressed="${k === cls}"><b>${n}</b> <span>${sub}</span></button>`).join('')}</div>
        ${cls ? '' : bigPicture()}
        ${!cls ? '' : `<div class="units" style="--lc:${K.color}">${K.units.map(u => `<div class="unit">
          <h2 class="uname"><span>Unit ${u.u}</span>${u.name}</h2>
          <div class="chs">${u.ch.map(no => {
            const c = P.chapters.find(x => x.cls === cls && x.no === no), n2 = P.labsFor(c.id, '2d').length, n3 = P.labsFor(c.id, '3d').length, pct = chPct(c);
            return `<button class="chc${sel && sel.id === c.id ? ' sel' : ''}" data-act="ch" data-ch="${c.id}" aria-pressed="${sel && sel.id === c.id}">
              <span class="chn">Chapter ${c.no}</span><b>${c.title}</b>
              <span class="chm"><span>2D \u00b7 ${n2}</span><span>3D \u00b7 ${n3}</span>${pct ? `<span>${pct}% read</span>` : ''}</span>
              <i class="bar"><i style="width:${pct}%"></i></i></button>`;
          }).join('')}</div></div>`).join('')}</div>`}
      </div>
    </section>
    ${sel ? `<section class="band alt" id="detail"><div class="wrap">${chapterDetail(sel)}</div></section>` : ''}`;
  }
  // The big picture: six strands over two years, the bridges between them, the big ideas and the marks.
  const chTag = id => { const c = P.chapter(id); return `<b>${c.cls}.${c.no}</b> ${esc(c.title)}`; };
  const chip = id => `<button class="bp-chip" style="--lc:${P.strandOf(id).color}" data-act="ch" data-ch="${id}">${chTag(id)}</button>`;
  const readPct = ids => { const cs = ids.map(P.chapter), tot = cs.reduce((a, c) => a + c.sections.length, 0); return tot ? Math.round(cs.reduce((a, c) => a + readOf(c.id).length, 0) / tot * 100) : 0; };
  function bigPicture() {
    const live = P.labs.filter(l => l.status === 'live').length, all = P.chapters.map(c => c.id);
    const strand = s => `<div class="bp-strand" style="--lc:${s.color}">
        <div class="bp-sh"><h3>${s.name}</h3><p>${s.blurb}</p><span class="bp-meta">${s.ch.length} chapters \u00b7 ${readPct(s.ch)}% read</span></div>
        <ol class="bp-line" style="--n:${s.ch.length}">${s.ch.map(id => { const c = P.chapter(id); return `<li><button class="bp-stop${st.ui.ch === id ? ' sel' : ''}" style="--p:${chPct(c)}%" data-act="ch" data-ch="${id}" aria-label="Chapter ${c.no}, ${esc(c.title)}, ${chPct(c)}% read"><i>${c.no}</i><span>${esc(c.title)}</span></button></li>`; }).join('')}</ol>
      </div>`;
    const marks = cls => { const K = P.classOf(cls); return `<div class="bp-mk"><b>${K.name}</b><div class="bp-bar">${P.marks[cls].map((g, i) => `<span style="flex:${g.m}" title="Units ${g.units.join(', ')}: ${g.m} marks"><b>${g.m}</b><small>Unit${g.units.length > 1 ? 's' : ''} ${g.units.length > 1 ? g.units[0] + '\u2013' + g.units[g.units.length - 1] : g.units[0]}</small></span>`).join('')}</div>
      <ul class="bp-mkl">${P.marks[cls].map(g => `<li><b>${g.m}</b> ${g.units.map(u => K.units.find(x => x.u === u).name).join(', ')}</li>`).join('')}</ul></div>`; };
    return `<div class="bp">
      <div class="bp-sum">
        <div><b>2</b><span>years</span></div><div><b>6</b><span>strands</span></div><div><b>28</b><span>chapters</span></div>
        <div><b>${live}</b><span>labs live</span></div><div><b>${readPct(all)}%</b><span>of the course read</span></div>
      </div>
      <h2>Six strands, two years</h2>
      <p class="mute">Physics in Plus One and Plus Two is six connected stories. Every chapter sits on one of them. The ring around each chapter fills as you tick its sections. Tap a chapter to open it.</p>
      ${P.classes.map(K => `<div class="bp-year"><span>${K.name} \u00b7 ${K.sub}</span></div>${P.strands.filter(s => s.cls === K.cls).map(strand).join('')}`).join('')}
      <h2 class="bp-h">Bridges between the years</h2>
      <p class="mute">Plus Two reuses Plus One. Knowing where an idea comes back saves you learning it twice. <span class="small">(11.7 means Class 11, Chapter 7.)</span></p>
      <ul class="bp-bridges">${P.bridges.map(b => `<li><div class="bp-pair">${chip(b.from)}<span class="bp-arrow">\u2193 comes back in</span>${chip(b.to)}</div><p>${b.text}</p></li>`).join('')}</ul>
      <h2 class="bp-h">Four big ideas</h2>
      <p class="mute">A few principles do most of the work. When a chapter feels new, look for one of these underneath.</p>
      <div class="bp-ideas">${P.ideas.map(d => `<div class="bp-idea"><h3>${d.name}</h3><p>${d.text}</p><div class="bp-chips">${d.ch.map(chip).join('')}</div></div>`).join('')}</div>
      <h2 class="bp-h">Where the marks are</h2>
      <p class="mute">CBSE board theory paper, 70 marks for each year (2024\u201325 syllabus; check the current year\u2019s). Plan your time to match.</p>
      <div class="bp-marks">${marks(11)}${marks(12)}</div>
    </div>`;
  }
  function whereFits(c) {
    const s = P.strandOf(c.id), i = s.ch.indexOf(c.id), prev = s.ch[i - 1], next = s.ch[i + 1];
    const inB = P.bridges.filter(b => b.to === c.id), outB = P.bridges.filter(b => b.from === c.id), ids = P.ideas.filter(d => d.ch.includes(c.id));
    return `<div class="fits" style="--lc:${s.color}">
      <h3>Where this fits</h3>
      <p><span class="bp-tag">${s.name}</span> chapter ${i + 1} of ${s.ch.length} on this strand.</p>
      ${prev || next ? `<div class="bp-chips">${prev ? `<span class="mute small">Before:</span>${chip(prev)}` : ''}${next ? `<span class="mute small">Next:</span>${chip(next)}` : ''}</div>` : ''}
      ${inB.length ? `<p class="fits-h">Builds on</p>${inB.map(b => `<div class="fits-b">${chip(b.from)}<p>${b.text}</p></div>`).join('')}` : ''}
      ${outB.length ? `<p class="fits-h">Comes back in</p>${outB.map(b => `<div class="fits-b">${chip(b.to)}<p>${b.text}</p></div>`).join('')}` : ''}
      ${ids.length ? `<p class="fits-h">Big ideas here</p><p>${ids.map(d => `<b>${d.name}</b>`).join(' \u00b7 ')}</p>` : ''}
    </div>`;
  }
  function chapterDetail(c) {
    const K = P.classOf(c.cls), u = P.unitOf(c), rd = readOf(c.id), book = P.books[c.ncert.slice(0, 5)];
    const col = dim => { const ls = P.labsFor(c.id, dim); return `<div class="labcol"><h3>${dimName[dim]}</h3>${ls.length ? `<ul class="labl">${ls.map(labItem).join('')}</ul>` : `<p class="mute small">${dim === '3d' ? 'None planned: this chapter works best in 2D.' : 'None yet.'}</p>`}</div>`; };
    const bsc = (c.bsc || []).map(id => C.station(id)).filter(n => n && n.live);
    return `<div class="detail">
      <div>
        <p class="kicker">${K.name} \u00b7 Unit ${u.u}, ${u.name}</p>
        <h2>Chapter ${c.no}: ${c.title}</h2>
        <div class="row"><a class="btn primary" href="${P.ncertUrl(c.ncert)}" target="_blank" rel="noopener">Read the NCERT chapter (PDF) \u2197</a></div>
        <p class="mute small">${book.title}, chapters ${book.chapters}. Opens the official copy on ncert.nic.in.</p>
        <h3>Sections <span class="mute small">tick each one when you have read it and can explain it without the book</span></h3>
        <ul class="checks secs">${c.sections.map((s, i) => `<li><label><input type="checkbox" data-act="readsec" data-ch="${c.id}" data-i="${i}" ${rd.includes(i) ? 'checked' : ''}><span>${esc(s)}</span></label></li>`).join('')}</ul>
      </div>
      <div>
        ${whereFits(c)}
        ${col('2d')}${col('3d')}
        <h3>Sprints</h3>
        ${bsc.length ? `<p class="mute small">Chapter sprints are being written. These go one step further, to BSc level:</p><div class="row">${bsc.map(n => `<button class="btn" data-act="start" data-node="${n.id}">${esc(n.title)}</button>`).join('')}</div>` : '<p class="mute small">Sprints for this chapter are being written.</p>'}
      </div>
    </div>`;
  }
  function vLabs() {
    const dim = st.ui.dim || '2d', cls = st.ui.lcls || 0;
    const all = P.labs.filter(l => !cls || l.ch.startsWith('c' + cls));
    const ls = all.filter(l => l.dim === dim), live = ls.filter(l => l.status === 'live').length;
    const chs = P.chapters.filter(c => ls.some(l => l.ch === c.id));
    return `<section class="band">
      <div class="wrap">
        <h1>Labs</h1>
        <p class="lede">Two divisions. <b>2D labs</b> are flat and light, for ideas you see as a graph, a plane diagram or a circuit; they run on any phone. <b>3D labs</b> are for apparatus you handle, as in the board practical exam, and for ideas that need depth, like fields around a wire or a rotating body.</p>
        <div class="seg" role="group" aria-label="Division">${['2d', '3d'].map(d => { const n = all.filter(l => l.dim === d); return `<button class="segb${d === dim ? ' on' : ''}" data-act="dim" data-dim="${d}" aria-pressed="${d === dim}"><b>${dimName[d]}</b> <span>${n.filter(l => l.status === 'live').length} live \u00b7 ${n.length} in all</span></button>`; }).join('')}</div>
        <div class="seg small-seg" role="group" aria-label="Class">${[[0, 'Both'], [11, 'Plus One'], [12, 'Plus Two']].map(([k, n]) => `<button class="segb${k === cls ? ' on' : ''}" data-act="lcls" data-cls="${k}" aria-pressed="${k === cls}">${n}</button>`).join('')}</div>
        <p class="mute">${live} of ${ls.length} ${dimName[dim]} are live. The rest are planned and listed so you can see the whole course.</p>
        <div class="labgrid">${chs.map(c => `<div class="labch">
          <h3><span class="mute small">${P.classOf(c.cls).name} \u00b7 Chapter ${c.no}</span><button class="linkb" data-act="ch" data-ch="${c.id}" data-go="course">${c.title}</button></h3>
          <ul class="labl">${ls.filter(l => l.ch === c.id).map(labItem).join('')}</ul></div>`).join('')}</div>
      </div>
    </section>`;
  }

  // ---------- Sprint ----------
  function startSprint(id) {
    const n = C.station(id);
    if (!n || !n.live) return;
    st.sprint = { node: id, step: 0, t0: null, min: 40, recall: { text: '', shown: false, got: [] }, seen: 1,
      faded: { steps: n.faded.ask(), rec: null }, pi: 0, pred: n.predict.map(() => ({ choice: null, why: '', locked: false, tested: false })),
      do: { probs: [n.gen(), n.gen(), n.gen()], recs: null, i: 0 }, expl: { text: '', res: null }, note: '', errs: [] };
    st.sprint.faded.rec = newRec(st.sprint.faded.steps.length);
    st.sprint.do.recs = st.sprint.do.probs.map(p => newRec(p.steps.length));
    save(); go('sprint');
  }
  function timerHTML() {
    const sp = st.sprint;
    if (!sp || !sp.t0) return '';
    const left = Math.max(0, sp.t0 + sp.min * 60e3 - Date.now()), m = Math.floor(left / 60e3), s = Math.floor(left % 60e3 / 1000);
    return left > 0 ? `${m}:${String(s).padStart(2, '0')} left` : 'Time\u2019s up: finish this step, then stop';
  }
  function vSprint() {
    const sp = st.sprint;
    if (!sp) return `<section class="band"><div class="wrap"><h1>Pick a station</h1><div class="picks">${C.liveIds().map(id => { const n = C.station(id); return `<button class="pick" data-act="start" data-node="${id}"><b>${n.title}</b><span>${n.trackObj.name} \u00b7 about ${n.minutes} min</span></button>`; }).join('')}</div></div></section>`;
    const n = C.station(sp.node);
    return `<section class="band sprint">
      <div class="wrap">
        <div class="sprint-head">
          <div><p class="kicker">Sprint \u00b7 ${n.trackObj.name}</p><h1>${n.title}</h1></div>
          <div class="timer" id="timer" aria-live="off">${timerHTML()}</div>
        </div>
        <ol class="progress">${STEPS.map((s, i) => `<li class="${i < sp.step ? 'past' : i === sp.step ? 'now' : ''}"><button data-act="goto" data-step="${i}" ${i > sp.step ? 'disabled' : ''}>${s}</button></li>`).join('')}</ol>
        <div class="stepbody">${[sFocus, sRecall, sSee, sPredict, sDo, sExplain, sWrap][sp.step](n, sp)}</div>
      </div>
    </section>`;
  }
  const nextBtn = (label = 'Next step') => `<div class="row end"><button class="btn primary big" data-act="next">${label}</button></div>`;
  function sFocus(n, sp) {
    return `<div class="two">
      <div>
        <h2>Before you start</h2>
        <p><b>Why it matters.</b> ${n.why}</p>
        <p><b>From Plus Two.</b> ${n.plusTwo}</p>
        <p><b>New at BSc level.</b> ${n.bsc}</p>
      </div>
      <div class="card">
        <h3>Set up to focus</h3>
        <ul class="checks">
          <li><label><input type="checkbox" id="f-c1"> Phone on silent, other apps closed</label></li>
          <li><label><input type="checkbox" id="f-c2"> Notebook and pen ready: work every step by hand</label></li>
          <li><label><input type="checkbox" id="f-c3"> Water nearby, nothing else to fetch</label></li>
        </ul>
        <p class="lab">Sprint length</p>
        <div class="seg">${[25, 40, 50].map(m => `<label><input type="radio" name="f-min" id="f-min-${m}" value="${m}" ${sp.min === m ? 'checked' : ''}><span>${m} min</span></label>`).join('')}</div>
        <button class="btn primary big" data-act="clock">Start the clock</button>
      </div>
    </div>`;
  }
  function sRecall(n, sp) {
    const r = sp.recall;
    return `<h2>Recall first, from memory</h2>
      <p class="q">${n.recall.q}</p>
      <p class="mute">Write it without looking anything up. Struggling to remember is what makes it stick.</p>
      <textarea id="rc-text" data-bind="recall" rows="4" placeholder="Type or write in your notebook, then reveal">${esc(r.text)}</textarea>
      ${r.shown ? `<h3>Tick the points you got</h3><ul class="checks">${n.recall.points.map((p, i) => `<li><label><input type="checkbox" id="rc-${i}" data-act="rcget" data-i="${i}" ${r.got.includes(i) ? 'checked' : ''}> ${p}</label></li>`).join('')}</ul>${nextBtn()}` : '<div class="row end"><button class="btn primary big" data-act="reveal">Reveal the key points</button></div>'}`;
  }
  function sSee(n, sp) {
    const w = n.worked, all = sp.seen >= w.steps.length;
    return `<h2>See it done: ${w.title}</h2>
      <p class="given">${w.given}</p>
      <ol class="worked">${w.steps.slice(0, sp.seen).map(s => `<li>${s}</li>`).join('')}</ol>
      ${all ? '' : '<div class="row"><button class="btn" data-act="seemore">Show the next step</button><span class="mute small">Try to predict each step before you reveal it.</span></div>'}
      ${all ? `<h2>Your turn: a faded example</h2>
        <p class="given">${n.faded.given}</p>
        <ul class="shown">${n.faded.shown.map(s => `<li>${s}</li>`).join('')}</ul>
        ${probHTML({ given: '', steps: sp.faded.steps }, sp.faded.rec, 'faded')}${nextBtn()}` : ''}`;
  }
  function sPredict(n, sp) {
    const pr = n.predict[sp.pi], ps = sp.pred[sp.pi], last = sp.pi >= n.predict.length - 1;
    const ch = ps.choice != null ? pr.opts[ps.choice] : null;
    return `<h2>Predict, then test it <span class="mute small">(${sp.pi + 1} of ${n.predict.length})</span></h2>
      <p class="q">${pr.q}</p>
      <div class="opts">${pr.opts.map((o, i) => `<label class="opt${ps.tested && o.ok ? ' right' : ''}${ps.tested && ps.choice === i && !o.ok ? ' wrong' : ''}"><input type="radio" name="pr-${sp.pi}" id="pr-${sp.pi}-${i}" data-act="choose" data-i="${i}" ${ps.choice === i ? 'checked' : ''} ${ps.locked ? 'disabled' : ''}><span>${o.t}</span></label>`).join('')}</div>
      ${ps.locked ? '' : `<label class="lab" for="pr-why">Why do you think so? One line.</label><input id="pr-why" data-bind="why" value="${esc(ps.why)}" placeholder="Because\u2026"><div class="row end"><button class="btn primary big" data-act="lock" ${ps.choice == null ? 'disabled' : ''}>Lock in my prediction</button></div>`}
      ${ps.locked ? `<div class="card test"><h3>Test it</h3><p>${pr.test}</p><div class="simbox" id="pred-sim"></div>
        ${ps.tested ? `<div class="verdict ${ch.ok ? 'ok' : 'no'}"><p><b>${ch.ok ? 'Your prediction holds.' : 'The experiment disagrees with your prediction.'}</b> ${ch.ok ? '' : esc(ch.why || '')}</p><p>${pr.explain}</p></div>${nextBtn(last ? 'Next step' : 'Next prediction')}` : '<div class="row end"><button class="btn primary big" data-act="tested">I\u2019ve tested it: show me</button></div>'}</div>` : ''}`;
  }
  function sDo(n, sp) {
    const d = sp.do, rec = d.recs[d.i], ok = solved(rec), last = d.i >= d.probs.length - 1;
    return `<h2>Do: problem ${d.i + 1} of ${d.probs.length}</h2>
      <p class="mute">Fresh numbers every time. Answers are checked step by step, and each wrong answer is matched to a known mistake.</p>
      ${probHTML(d.probs[d.i], rec, 'do')}
      ${ok ? (last ? nextBtn() : '<div class="row end"><button class="btn primary big" data-act="nextprob">Next problem</button></div>') : ''}`;
  }
  function sExplain(n, sp) {
    const e = sp.expl;
    return `<h2>Explain it simply (the Feynman test)</h2>
      <p class="q">${n.explain.q}</p>
      <p class="mute">Use plain words, no formulas copied from above. Where you get stuck is what you don\u2019t understand yet.</p>
      <textarea id="ex-text" data-bind="expl" rows="5" placeholder="Explain it as if to a friend">${esc(e.text)}</textarea>
      <div class="row end"><button class="btn primary big" data-act="rubric">Check my explanation</button></div>
      ${e.res ? `<ul class="rub">${e.res.map(r => `<li class="${r.hit ? 'ok' : 'no'}"><b>${r.hit ? 'Covered' : 'Missing'}:</b> ${r.p}${r.hit ? '' : `<br><span class="mute">Think about it: ${r.probe}</span>`}</li>`).join('')}</ul>
        <p class="mute small">This check only looks for key ideas in your words, so it can miss a correct answer. Judge your own explanation too.</p>${nextBtn()}` : ''}`;
  }
  function sWrap(n, sp) {
    const errs = {}; sp.errs.forEach(t => errs[t] = (errs[t] || 0) + 1);
    const firstTry = sp.do.recs.reduce((a, r) => a + r.ok.filter((o, i) => o && r.n[i] === 1).length, 0);
    const total = sp.do.recs.reduce((a, r) => a + r.ok.length, 0);
    return `<h2>Wrap up</h2>
      <div class="stats">
        <div class="stat"><span class="num">${sp.recall.got.length}<small>/${n.recall.points.length}</small></span><span>recall points</span></div>
        <div class="stat"><span class="num">${firstTry}<small>/${total}</small></span><span>steps right first try</span></div>
        <div class="stat"><span class="num">${sp.pred.filter((p, i) => p.choice != null && n.predict[i].opts[p.choice].ok).length}<small>/${n.predict.length}</small></span><span>predictions right</span></div>
        <div class="stat"><span class="num">${n.cards.length}</span><span>cards added to review</span></div>
      </div>
      ${Object.keys(errs).length ? `<h3>Mistakes to drill</h3><ul class="bars">${Object.entries(errs).sort((a, b) => b[1] - a[1]).map(([t, c]) => `<li><span>${esc(tagLabel(t))}</span><b>${c}</b></li>`).join('')}</ul>` : '<p>No mistakes matched in this sprint. Next time try the 25-minute version from memory.</p>'}
      ${n.labs ? `<h3>Now do it in a real lab</h3><p class="mute">Measure it yourself in an EDUOTAGA virtual lab.</p><div class="row labs">${labLinks(n)}</div>` : ''}
      <label class="lab" for="wr-note">One thing that is still fuzzy (you\u2019ll see it next time)</label>
      <textarea id="wr-note" data-bind="note" rows="2">${esc(sp.note)}</textarea>
      ${nextBtn('Finish sprint')}`;
  }
  function finishSprint() {
    const sp = st.sprint, n = C.station(sp.node);
    const nd = st.nodes[sp.node] || { done: false, sprints: 0 };
    nd.done = true; nd.sprints++; nd.last = Date.now(); st.nodes[sp.node] = nd;
    S.addCards(st, sp.node, n.cards);
    if (sp.note.trim()) st.notes.push({ node: sp.node, text: sp.note.trim(), d: S.today() });
    if (sp.t0) S.logFocus(st, Math.min(sp.min, Math.round((Date.now() - sp.t0) / 60e3)));
    st.sprint = null; save(); go('today');
  }

  // ---------- Review ----------
  function vReview() {
    const due = S.dueCards(st), rv = st.review;
    const all = Object.keys(st.cards);
    if (!all.length) return `<section class="band"><div class="wrap"><h1>Spaced review</h1><p class="lede">Finish a sprint and its key ideas become review cards. Each card comes back just before you would forget it.</p><button class="btn primary big" data-act="start" data-node="${nextNode()}">Start a sprint</button></div></section>`;
    const ahead = rv && rv.ahead;
    const queue = ahead ? all.slice().sort((a, b) => st.cards[a].due - st.cards[b].due) : due;
    if (!queue.length) {
      const nx = Math.min(...all.map(id => st.cards[id].due)), hrs = Math.max(1, Math.round((nx - Date.now()) / 36e5));
      return `<section class="band"><div class="wrap"><h1>Spaced review</h1><p class="lede">Nothing due. Next card in about ${hrs < 48 ? hrs + ' hours' : Math.round(hrs / 24) + ' days'}.</p><button class="btn" data-act="ahead">Review ahead anyway</button></div></section>`;
    }
    const id = queue[0], c = st.cards[id], n = C.station(c.node), [q, a] = n.cards[c.i];
    const shown = rv && rv.id === id && rv.shown;
    return `<section class="band"><div class="wrap narrow">
      <p class="kicker">${queue.length} ${ahead ? 'cards' : 'due'} \u00b7 ${n.title}</p>
      <h1 class="cardq">${q}</h1>
      <label class="lab" for="rv-text">Answer from memory first</label>
      <textarea id="rv-text" rows="3" data-bind="rv"></textarea>
      ${shown ? `<div class="card ans"><p>${a}</p></div>
        <p class="lab">How well did you know it?</p>
        <div class="grades">${['Again', 'Hard', 'Good', 'Easy'].map((g, i) => `<button class="btn${i === 2 ? ' primary' : ''}" data-act="grade" data-g="${i}" data-id="${id}">${g}</button>`).join('')}</div>`
        : `<div class="row end"><button class="btn primary big" data-act="showans" data-id="${id}">Show answer</button></div>`}
    </div></section>`;
  }

  // ---------- Drill ----------
  function makeDrill(tags) {
    const gens = tags.map(t => C.drills[t]).filter(Boolean);
    if (!gens.length) return;
    const items = Array.from({ length: 5 }, (_, i) => gens[i % gens.length]());
    st.drill = { items, recs: items.map(p => newRec(p.steps.length)), i: 0, title: tags.length === 1 ? Object.keys(C.tags).filter(k => C.tags[k].drill === tags[0]).map(tagLabel)[0] || 'Drill' : 'Interleaved mix' };
    save(); go('drill');
  }
  function vDrill() {
    const d = st.drill;
    if (d) {
      const rec = d.recs[d.i], ok = solved(rec), last = d.i >= d.items.length - 1;
      return `<section class="band"><div class="wrap narrow">
        <p class="kicker">Drill \u00b7 ${esc(d.title)} \u00b7 ${d.i + 1} of ${d.items.length}</p>
        ${probHTML(d.items[d.i], rec, 'drill')}
        <div class="row end">${ok ? `<button class="btn primary big" data-act="${last ? 'enddrill' : 'nextdrill'}">${last ? 'Finish drill' : 'Next'}</button>` : '<button class="btn" data-act="enddrill">Stop drill</button>'}</div>
      </div></section>`;
    }
    const rows = Object.entries(st.tags).sort((a, b) => b[1] - a[1]), max = rows.length ? rows[0][1] : 1;
    return `<section class="band"><div class="wrap">
      <h1>Drill your weakest skills</h1>
      <p class="lede">Every wrong answer is matched to a known mistake. Drill the one that costs you most, in short bursts with fresh numbers.</p>
      ${rows.length ? `<ul class="tagbars">${rows.map(([t, c]) => `<li><span class="tl">${esc(tagLabel(t))}</span><span class="tb"><i style="width:${Math.round(c / max * 100)}%"></i></span><b>${c}</b>${C.tags[t] && C.tags[t].drill ? `<button class="btn" data-act="drilltag" data-tag="${t}">Drill</button>` : '<span></span>'}</li>`).join('')}</ul>` : '<p class="mute">No mistakes recorded yet. They appear here as you work through sprints.</p>'}
      <h2>Interleaved mix</h2>
      <p class="mute">Mixed problem types make you choose the method, not just apply it. Harder now, better on the exam.</p>
      <button class="btn primary big" data-act="mix">Start a mixed drill</button>
    </div></section>`;
  }

  // ---------- Lab: measure g with a real pendulum ----------
  function vLab() {
    const lab = st.ui.lab || { L: '', N: '10', T: null, running: false, t0: 0 };
    st.ui.lab = lab;
    const rows = st.lab;
    let fit = null;
    if (rows.length >= 2) { const sxy = rows.reduce((a, r) => a + r.L * r.T * r.T, 0), sxx = rows.reduce((a, r) => a + r.L * r.L, 0); fit = 4 * Math.PI ** 2 / (sxy / sxx); }
    const L = parseFloat(lab.L), g = lab.T && L > 0 ? 4 * Math.PI ** 2 * L / lab.T ** 2 : null;
    return `<section class="band"><div class="wrap">
      <h1>Lab: measure g with a real pendulum</h1>
      <p class="lede">Tie a key or a stone to a thread and hang it from a door frame. Measure the length from the pivot to the middle of the weight. Pull it aside a little (under 10\u00b0) and let go.</p>
      <div class="two">
        <div class="card">
          <label class="lab" for="lab-L">Length L (m)</label><input id="lab-L" inputmode="decimal" data-bind="labL" value="${esc(lab.L)}" placeholder="e.g. 0.75">
          <label class="lab" for="lab-N">Swings to time</label><input id="lab-N" inputmode="numeric" data-bind="labN" value="${esc(lab.N)}">
          <p class="mute small">Start the stopwatch as it passes the lowest point, stop after that many full swings (there and back).</p>
          <div class="row"><button class="btn primary big" data-act="sw">${lab.running ? 'Stop' : 'Start stopwatch'}</button><span class="timer" id="sw">${lab.running ? '0.0 s' : lab.T ? 'T = ' + fmt(lab.T) + ' s' : ''}</span></div>
          <div class="row"><button class="btn" data-act="sensor">Use the phone\u2019s motion sensor instead</button></div>
          <p class="mute small" id="sensor-msg">${esc(st.ui.sensorMsg || 'Sensor mode: hang the phone as the bob (in a sock), start, let it swing for 20 s.')}</p>
          ${g ? `<div class="verdict ok"><p>g = 4\u03c0\u00b2L/T\u00b2 = <b>${fmt(g)} m/s\u00b2</b> (${fmt(Math.abs(g - 9.81) / 9.81 * 100)}% from 9.81)</p></div><button class="btn primary" data-act="labsave">Save this reading</button>` : ''}
        </div>
        <div>
          <h2>Your readings</h2>
          ${rows.length ? `<div class="scroll"><table><thead><tr><th>L (m)</th><th>T (s)</th><th>g (m/s\u00b2)</th></tr></thead><tbody>${rows.map(r => `<tr><td>${fmt(r.L)}</td><td>${fmt(r.T)}</td><td>${fmt(4 * Math.PI ** 2 * r.L / r.T ** 2)}</td></tr>`).join('')}</tbody></table></div>
          ${fit ? `<p>Fit of T\u00b2 against L, through the origin: <b>g = ${fmt(fit)} m/s\u00b2</b>. Using several lengths averages out timing errors.</p>` : '<p class="mute">Add a second length to fit T\u00b2 against L.</p>'}
          <button class="btn" data-act="labclear">Clear readings</button>` : '<p class="mute">No readings yet. Try three lengths, such as 0.4, 0.8 and 1.2 m.</p>'}
          <h3>Why your g is off (experimentation)</h3>
          <ul class="ticks"><li>Reaction time: timing 10 swings cuts it tenfold</li><li>Length to the centre of the weight, not its top</li><li>Big swings: the formula assumes sin \u03b8 \u2248 \u03b8</li><li>A stretchy thread or a moving pivot</li></ul>
        </div>
      </div>
    </div></section>`;
  }
  function sensorRun() {
    const msg = t => { st.ui.sensorMsg = t; const e = document.getElementById('sensor-msg'); if (e) e.textContent = t; };
    const begin = () => {
      const data = [];
      let got = false;
      const h = e => {
        const r = e.rotationRate, a = e.accelerationIncludingGravity;
        const v = r && r.alpha != null ? [r.alpha, r.beta, r.gamma] : a ? [a.x, a.y, a.z] : null;
        if (v && v.every(x => x != null)) { got = true; data.push([performance.now() / 1000, v]); }
      };
      addEventListener('devicemotion', h);
      msg('Recording for 20 s\u2026 let it swing.');
      setTimeout(() => { if (!got) { removeEventListener('devicemotion', h); msg('No motion data. Sensors are blocked in this viewer or on this device. Open the app file directly in Chrome on your phone, or use the stopwatch.'); } }, 2500);
      setTimeout(() => {
        removeEventListener('devicemotion', h);
        if (data.length < 50) return;
        let best = 0, bv = -1;
        for (let ax = 0; ax < 3; ax++) { const m = data.reduce((s, d) => s + d[1][ax], 0) / data.length; const v = data.reduce((s, d) => s + (d[1][ax] - m) ** 2, 0); if (v > bv) { bv = v; best = ax; } }
        const mean = data.reduce((s, d) => s + d[1][best], 0) / data.length, ups = [];
        for (let i = 1; i < data.length; i++) { const p = data[i - 1][1][best] - mean, q = data[i][1][best] - mean; if (p < 0 && q >= 0) ups.push(data[i][0]); }
        if (ups.length < 3) { msg('Could not find a steady swing. Try a bigger (but under 10\u00b0) swing.'); return; }
        const T = (ups[ups.length - 1] - ups[0]) / (ups.length - 1);
        st.ui.lab.T = T; msg('Measured from the sensor: ' + (ups.length - 1) + ' swings.'); save(); render();
      }, 20000);
    };
    if (typeof DeviceMotionEvent === 'undefined') { msg('This browser has no motion sensor access. Use the stopwatch.'); return; }
    if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(r => r === 'granted' ? begin() : msg('Motion permission was refused.')).catch(() => msg('Motion permission was refused.'));
    else begin();
  }

  // ---------- render + events ----------
  function render() {
    const v = view();
    document.querySelectorAll('nav.tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
    const due = S.dueCards(st).length, badge = document.getElementById('due-badge');
    if (badge) badge.textContent = due ? String(due) : '';
    main.innerHTML = { today: vToday, course: vCourse, labs: vLabs, map: vMap, sprint: vSprint, review: vReview, drill: vDrill, lab: vLab }[v]();
    if (v === 'today') UL.sim.mount(document.getElementById('hero-sim'), { id: 'hero', hero: true, p: { m: 1, k: 25, b: 0.5, F0: 0.5, w: 4.6, x0: 0 } });
    if (v === 'sprint' && st.sprint && st.sprint.step === 3) {
      const n = C.station(st.sprint.node), pr = n.predict[st.sprint.pi], el = document.getElementById('pred-sim');
      if (el) UL.sim.mount(el, Object.assign({ id: 'ps' + st.sprint.pi }, pr.sim));
    }
  }
  function tickTimers() {
    const t = document.getElementById('timer'); if (t) t.textContent = timerHTML();
    const lab = st.ui.lab, sw = document.getElementById('sw');
    if (sw && lab && lab.running) sw.textContent = ((Date.now() - lab.t0) / 1000).toFixed(1) + ' s';
  }

  main.addEventListener('input', e => {
    const b = e.target.dataset.bind, val = e.target.value, sp = st.sprint;
    if (e.target.dataset.ans) { const { rec } = getProb(e.target.dataset.ans); rec.a[+e.target.dataset.i] = val; }
    else if (b === 'recall') sp.recall.text = val;
    else if (b === 'why') sp.pred[sp.pi].why = val;
    else if (b === 'expl') sp.expl.text = val;
    else if (b === 'note') sp.note = val;
    else if (b === 'labL') st.ui.lab.L = val;
    else if (b === 'labN') st.ui.lab.N = val;
    else if (e.target.name === 'f-min') sp.min = +val;
    else return;
    save();
  });
  main.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset.ans) { e.preventDefault(); checkStep(e.target.dataset.ans, +e.target.dataset.i); }
  });
  main.addEventListener('change', e => {
    const a = e.target.dataset.act, sp = st.sprint;
    if (a === 'rcget') { const i = +e.target.dataset.i; sp.recall.got = e.target.checked ? [...new Set([...sp.recall.got, i])] : sp.recall.got.filter(x => x !== i); save(); }
    if (a === 'readsec') { const id = e.target.dataset.ch, i = +e.target.dataset.i, r = readOf(id); st.read[id] = e.target.checked ? [...new Set([...r, i])].sort((x, y) => x - y) : r.filter(x => x !== i); save(); render(); return; }
    if (a === 'choose') { sp.pred[sp.pi].choice = +e.target.dataset.i; save(); const lb = main.querySelector('[data-act=lock]'); if (lb) lb.disabled = false; }
  });
  main.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    const a = el.dataset.act, sp = st.sprint, d = el.dataset;
    const acts = {
      start: () => startSprint(d.node),
      cls: () => { st.ui.cls = +d.cls; st.ui.ch = null; save(); render(); },
      ch: () => { st.ui.ch = d.ch; if (+st.ui.cls) st.ui.cls = P.chapter(d.ch).cls; save(); if (d.go && view() !== d.go) { go(d.go); return; } render(); const dt = document.getElementById('detail'); if (dt) scrollTo({ top: dt.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); },
      dim: () => { st.ui.dim = d.dim; save(); render(); },
      lcls: () => { st.ui.lcls = +d.cls; save(); render(); },
      resume: () => go('sprint'),
      sel: () => { st.ui.sel = d.node; save(); render(); const dt = document.getElementById('detail'); if (dt && innerWidth < 900) scrollTo({ top: dt.getBoundingClientRect().top + scrollY, behavior: 'smooth' }); },
      goto: () => { sp.step = +d.step; save(); render(); scrollTo(0, 0); },
      next: () => { if (sp.step === 3 && sp.pi < C.station(sp.node).predict.length - 1) { sp.pi++; } else if (sp.step === 6) { finishSprint(); return; } else sp.step++; save(); render(); scrollTo(0, 0); },
      clock: () => { sp.t0 = Date.now(); sp.step = 1; save(); render(); scrollTo(0, 0); },
      reveal: () => { sp.recall.shown = true; save(); render(); },
      seemore: () => { sp.seen++; save(); render(); },
      check: () => checkStep(d.key, +d.i),
      showsol: () => { const { rec } = getProb(d.key); rec.shown[+d.i] = true; save(); render(); },
      lock: () => { const ps = sp.pred[sp.pi]; if (ps.choice == null) return; ps.locked = true; const o = C.station(sp.node).predict[sp.pi].opts[ps.choice]; if (!o.ok) { S.addTag(st, o.tag); sp.errs.push(o.tag); } save(); render(); },
      tested: () => { sp.pred[sp.pi].tested = true; save(); render(); },
      nextprob: () => { sp.do.i++; save(); render(); scrollTo(0, 0); },
      rubric: () => { sp.expl.res = K.rubric(sp.expl.text, C.station(sp.node).explain.points); save(); render(); },
      showans: () => { st.review = Object.assign({}, st.review, { id: d.id, shown: true }); save(); render(); },
      grade: () => { S.grade(st, d.id, +d.g); st.review = { ahead: st.review && st.review.ahead }; save(); render(); },
      ahead: () => { st.review = { ahead: true }; save(); render(); },
      drilltag: () => makeDrill([C.tags[d.tag].drill]),
      mix: () => { const keys = Object.keys(C.drills); const pickN = keys.sort(() => Math.random() - 0.5).slice(0, 5); makeDrill(pickN); },
      nextdrill: () => { st.drill.i++; save(); render(); },
      enddrill: () => { st.drill = null; save(); render(); },
      sw: () => { const lab = st.ui.lab; if (!lab.running) { lab.running = true; lab.t0 = Date.now(); lab.T = null; } else { lab.running = false; const N = Math.max(1, parseFloat(lab.N) || 1); lab.T = (Date.now() - lab.t0) / 1000 / N; } save(); render(); },
      sensor: () => sensorRun(),
      labsave: () => { const lab = st.ui.lab, L = parseFloat(lab.L); if (L > 0 && lab.T) { st.lab.push({ L, T: lab.T }); lab.T = null; save(); render(); } },
      labclear: () => { st.lab = []; save(); render(); }
    };
    if (acts[a]) acts[a]();
  });
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

  function start(data) {
    st = (data && data.st) || S.load();
    window.claude?.hot?.snapshot?.(() => ({ st }));
    render();
    clearInterval(timerId); timerId = setInterval(tickTimers, 250);
  }
  const hot = window.claude?.hot;
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
