// Saved progress (this browser only) and the spaced-review scheduler.
window.UL = window.UL || {};
(function () {
  const KEY = 'eduotaga-ultralearn-v1';
  const DAY = 864e5;
  const fresh = () => ({ v: 1, nodes: {}, tags: {}, cards: {}, focus: [], lab: [], read: {}, notes: [], sprint: null, drill: null, review: null, ui: {} });

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1) return Object.assign(fresh(), s);
    } catch (e) { /* storage blocked or corrupt */ }
    return fresh();
  }
  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
  }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function addCards(st, nodeId, cards) {
    cards.forEach((c, i) => {
      const id = nodeId + ':' + i;
      if (!st.cards[id]) st.cards[id] = { node: nodeId, i, due: Date.now() + DAY, ivl: 0, ease: 2.5, reps: 0, lapses: 0 };
    });
  }
  const dueCards = st => Object.entries(st.cards).filter(([, c]) => c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);

  // Simple SM-2 style scheduler. grade: 0 again, 1 hard, 2 good, 3 easy. (FSRS planned.)
  function grade(st, id, g) {
    const c = st.cards[id];
    if (!c) return;
    if (g === 0) { c.lapses++; c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = Date.now() + 10 * 60e3; return; }
    if (g === 1) { c.ivl = Math.max(1, c.ivl * 1.2); c.ease = Math.max(1.3, c.ease - 0.15); }
    else {
      c.ivl = c.reps === 0 ? 1 : c.reps === 1 ? 3 : c.ivl * c.ease;
      if (g === 3) { c.ivl *= 1.3; c.ease += 0.15; }
    }
    c.reps++;
    c.due = Date.now() + c.ivl * DAY;
  }
  function addTag(st, tag) { if (tag) st.tags[tag] = (st.tags[tag] || 0) + 1; }
  function logFocus(st, min) {
    const d = today(), row = st.focus.find(r => r.d === d);
    if (row) row.min += min; else st.focus.push({ d, min });
  }
  function weekFocus(st) {
    const cut = Date.now() - 7 * DAY;
    return st.focus.filter(r => new Date(r.d + 'T00:00').getTime() >= cut).reduce((a, r) => a + r.min, 0);
  }
  UL.store = { load, save, fresh, addCards, dueCards, grade, addTag, logFocus, weekFocus, today, DAY };
})();
