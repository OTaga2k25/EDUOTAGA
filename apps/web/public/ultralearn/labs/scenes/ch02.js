// Chapter 2, Motion in a straight line: scenes for the 1D motion engine (labs/motion1d.js).
// NCERT scenes follow the figures and worked examples of the rationalised Class 11 book; problem texts are
// written in our own words. The two Irodov problems are the benchmark: the engine must handle problems this hard.
(function (M) {
  const g = 9.8;

  // NCERT Fig. 2.1 and Table 2.1: velocity at an instant as the limit of the average velocity.
  M.add({
    id: 'ncert-tangent', ch: 'c11-02', title: 'Velocity at an instant: the secant becomes the tangent',
    source: 'NCERT Class 11, Section 2.2, Fig. 2.1 and Table 2.1',
    units: { x: 'm', t: 's', v: 'm/s' },
    params: { k: { label: 'Coefficient k in x = k t\u00b3', value: 0.08, min: 0.02, max: 0.2, step: 0.01, unit: 'm/s\u00b3' },
      t: { label: 'Instant t', value: 4, min: 1, max: 5, step: 0.5, unit: 's' } },
    tEnd: 6,
    bodies: [{ id: 'car', label: 'Car', color: '#2563eb', phases: [{ label: 'x = k t\u00b3', pos: (t, p) => p.k * t * t * t, vel: (t, p) => 3 * p.k * t * t, acc: (t, p) => 6 * p.k * t }] }],
    quantities: { v: { label: 'Velocity at the instant t', unit: 'm/s', of: (r, p) => r.at(p.t).car.v } }
  });

  // NCERT Example 2.3 and Fig. 2.6: a ball thrown up from the top of a building.
  M.add({
    id: 'ncert-ball-building', ch: 'c11-02', title: 'A ball thrown up from a building',
    source: 'NCERT Class 11, Example 2.3 and Fig. 2.6',
    units: { x: 'm', t: 's', v: 'm/s' }, axis: 'up',
    params: { h: { label: 'Height of the building', value: 25, min: 0, max: 60, step: 5, unit: 'm' },
      u: { label: 'Speed thrown up', value: 20, min: 0, max: 40, step: 1, unit: 'm/s' },
      g: { label: 'g', value: 10, min: 1.6, max: 25, step: 0.1, unit: 'm/s\u00b2' } },
    tEnd: 30,
    bodies: [{ id: 'ball', label: 'Ball', color: '#ea580c', x0: p => p.h, v0: p => p.u, phases: [{ label: 'In flight', a: (s, p) => -p.g }] }],
    events: [{ id: 'ground', label: 'Ball hits the ground', g: S => S.ball.x, dir: -1, stop: true }],
    quantities: {
      rise: { label: 'Height risen above the roof', unit: 'm', of: r => { const e = r.event('ball:turn'); return e ? e.S.ball.x - r.p.h : 0; } },
      tTop: { label: 'Time to the highest point', unit: 's', of: r => { const e = r.event('ball:turn'); return e ? e.t : 0; } },
      tGround: { label: 'Time to reach the ground', unit: 's', of: r => r.event('ground').t },
      impact: { label: 'Speed on hitting the ground', unit: 'm/s', of: r => Math.abs(r.event('ground').S.ball.v) }
    },
    problem: { text: 'A ball is thrown straight up at 20 m/s from the top of a 25 m tall building. Take g = 10 m/s\u00b2. How high above the roof does it rise, and how long after the throw does it reach the ground?',
      ask: ['rise', 'tGround'], answer: { rise: p => p.u * p.u / (2 * p.g), tGround: p => (p.u + Math.sqrt(p.u * p.u + 2 * p.g * p.h)) / p.g } }
  });

  // NCERT Example 2.4, 2.5, Fig. 2.7 and Table 2.2: free fall and Galileo's law of odd numbers.
  M.add({
    id: 'ncert-free-fall', ch: 'c11-02', title: 'Free fall and Galileo\u2019s odd numbers',
    source: 'NCERT Class 11, Examples 2.4 and 2.5, Fig. 2.7 and Table 2.2',
    units: { x: 'm', t: 's', v: 'm/s' }, axis: 'up',
    params: { g: { label: 'g', value: g, min: 1.6, max: 25, step: 0.1, unit: 'm/s\u00b2' },
      tau: { label: 'Equal time interval \u03c4', value: 0.5, min: 0.1, max: 1, step: 0.1, unit: 's' } },
    tEnd: p => 6 * p.tau,
    bodies: [{ id: 'stone', label: 'Stone', color: '#9333ea', phases: [{ label: 'Falling', a: (s, p) => -p.g }] }],
    quantities: { ratio: { label: 'Distances in successive intervals, in units of the first', unit: '', of: r => { const d = M.intervals(r, 'stone', r.p.tau, 6); return d.map(x => x / d[0]); } } }
  });

  // NCERT Examples 2.6 and 2.7: stopping distance, with the driver's reaction time.
  M.add({
    id: 'ncert-stopping', ch: 'c11-02', title: 'Stopping distance and reaction time',
    source: 'NCERT Class 11, Examples 2.6 and 2.7',
    units: { x: 'm', t: 's', v: 'm/s' },
    params: { v0: { label: 'Speed when the danger is seen', value: 20, min: 5, max: 40, step: 1, unit: 'm/s' },
      tr: { label: 'Reaction time', value: 0.2, min: 0, max: 1.5, step: 0.05, unit: 's' },
      dec: { label: 'Braking deceleration', value: 5, min: 1, max: 10, step: 0.5, unit: 'm/s\u00b2' } },
    tEnd: 60,
    bodies: [{ id: 'car', label: 'Car', color: '#16a34a', v0: p => p.v0, phases: [
      { label: 'Reacting', a: 0, until: { dt: p => p.tr } },
      { label: 'Braking', a: (s, p) => -p.dec }] }],
    events: [{ id: 'stop', label: 'Car stops', g: S => S.car.v, dir: -1, stop: true, active: S => S.car.phase === 1 }],
    quantities: {
      react: { label: 'Distance while reacting', unit: 'm', of: r => r.p.v0 * r.p.tr },
      brake: { label: 'Braking distance', unit: 'm', of: r => r.event('stop').S.car.x - r.p.v0 * r.p.tr },
      total: { label: 'Total stopping distance', unit: 'm', of: r => r.event('stop').S.car.x }
    },
    problem: { text: 'A car moves at v\u2080 and brakes with a steady deceleration. Show that the braking distance grows as the square of v\u2080, then add the distance covered during the driver\u2019s reaction time.',
      ask: ['brake', 'total'], answer: { brake: p => p.v0 * p.v0 / (2 * p.dec), total: p => p.v0 * p.tr + p.v0 * p.v0 / (2 * p.dec) } }
  });

  // The existing 2D lab's motion, as a scene: uniform acceleration from any start.
  M.add({
    id: 'uniform', ch: 'c11-02', title: 'Uniformly accelerated motion',
    source: 'NCERT Class 11, Section 2.4, Figs. 2.2 to 2.5',
    units: { x: 'm', t: 's', v: 'm/s' },
    params: { x0: { label: 'Start position x\u2080', value: 0, min: -20, max: 20, step: 5, unit: 'm' },
      u: { label: 'Start velocity u', value: 4, min: -10, max: 10, step: 1, unit: 'm/s' },
      a: { label: 'Acceleration a', value: -1, min: -3, max: 3, step: 0.5, unit: 'm/s\u00b2' } },
    tEnd: 8,
    bodies: [{ id: 'car', label: 'Car', color: '#2563eb', x0: p => p.x0, v0: p => p.u, phases: [{ label: 'Moving', a: (s, p) => p.a }] }],
    quantities: { disp: { label: 'Displacement in 8 s', unit: 'm', of: r => r.at(8).car.x - r.p.x0 }, dist: { label: 'Distance travelled in 8 s', unit: 'm', of: r => r.at(8).car.d } }
  });

  // BENCHMARK 1. Irodov, Problems in General Physics, 1.1 (beyond the rationalised NCERT book: relative velocity).
  M.add({
    id: 'irodov-1-1-raft', ch: 'c11-02', level: 'jee', title: 'The raft and the motorboat',
    source: 'I. E. Irodov, Problems in General Physics, problem 1.1 (retold)',
    units: { x: 'km', t: 'h', v: 'km/h' },
    params: { u: { label: 'Speed of the river', value: 3, min: 0.5, max: 8, step: 0.5, unit: 'km/h' },
      w: { label: 'Boat speed relative to the water', value: 12, min: 4, max: 30, step: 1, unit: 'km/h' },
      tau: { label: 'Time before the boat turns, \u03c4', value: 1, min: 0.25, max: 2, step: 0.25, unit: 'h' } },
    tEnd: p => 3 * p.tau + 1,
    bodies: [
      { id: 'raft', label: 'Raft', color: '#ca8a04', v0: p => p.u, phases: [{ label: 'Drifting', a: 0 }] },
      { id: 'boat', label: 'Motorboat', color: '#2563eb', v0: p => p.u + p.w, phases: [
        { label: 'Going downstream', a: 0, until: { t: p => p.tau } },
        { label: 'Coming back upstream', a: 0, set: { v: (S, p) => p.u - p.w } }] }],
    frames: [{ id: 'ground', label: 'The bank' }, { id: 'water', label: 'The water (float with the raft)', x: (t, p) => p.u * t, v: (t, p) => p.u }],
    events: [{ id: 'meet', label: 'Boat meets the raft again', g: S => S.boat.x - S.raft.x, dir: -1, stop: true, active: S => S.boat.phase === 1 }],
    quantities: {
      l: { label: 'Distance from A to the meeting point', unit: 'km', of: r => r.event('meet').S.raft.x },
      tMeet: { label: 'Time from passing A to meeting', unit: 'h', of: r => r.event('meet').t },
      tBack: { label: 'Time from the turn to meeting', unit: 'h', of: r => r.event('meet').t - r.p.tau }
    },
    problem: { text: 'Going downstream, a motorboat passes a raft at a point A. After \u03c4 = 60 min the boat turns back, and some time later it passes the raft again, l = 6.0 km below A. The engine works the same way all the time. Find the speed of the river.',
      given: { tau: 1, l: 6 }, ask: ['u'], unknown: 'u', from: 'l', answer: { u: g => g.l / (2 * g.tau) },
      insight: 'Watch from the water. The raft stands still, and the boat leaves it and comes back at the same speed, so the trip back also takes \u03c4. The raft drifts for 2\u03c4 in all, so l = u \u00b7 2\u03c4, whatever the boat\u2019s speed.' }
  });

  // BENCHMARK 2. Irodov 1.10: deceleration that depends on speed (non-uniform; NCERT Example 2.2 hints at the method, v dv = a dx).
  M.add({
    id: 'irodov-1-10-brake', ch: 'c11-02', level: 'jee', title: 'Braking that depends on speed',
    source: 'I. E. Irodov, Problems in General Physics, problem 1.10 (retold)',
    units: { x: 'm', t: 's', v: 'm/s' },
    params: { v0: { label: 'Starting speed v\u2080', value: 9, min: 1, max: 25, step: 1, unit: 'm/s' },
      alpha: { label: 'Constant \u03b1 in |a| = \u03b1\u221av', value: 2, min: 0.5, max: 5, step: 0.5, unit: 'm\u00bd/s\u00b3\u2044\u00b2' } },
    tEnd: p => 4 * Math.sqrt(p.v0) / p.alpha + 1, steps: 20000,
    bodies: [{ id: 'block', label: 'Point', color: '#db2777', v0: p => p.v0, phases: [{ label: 'Slowing down', a: (s, p) => -p.alpha * Math.sqrt(Math.max(s.v, 0)) }] }],
    events: [{ id: 'stop', label: 'Comes to rest', g: S => S.block.v, dir: -1, stop: true }],
    quantities: {
      s: { label: 'Distance before stopping', unit: 'm', of: r => r.event('stop').S.block.x },
      t: { label: 'Time to stop', unit: 's', of: r => r.event('stop').t }
    },
    problem: { text: 'A point moves along a straight line and slows down with a deceleration of size \u03b1\u221av, where v is its speed and \u03b1 is a positive constant. It starts with speed v\u2080. How far does it go before it stops, and how long does that take?',
      ask: ['s', 't'], answer: { s: p => 2 * Math.pow(p.v0, 1.5) / (3 * p.alpha), t: p => 2 * Math.sqrt(p.v0) / p.alpha },
      insight: 'The acceleration depends on v, so the constant-acceleration equations do not apply. Use a = dv/dt to get the time and a = v dv/dx to get the distance, as NCERT does in Example 2.2.' }
  });
})(window.Motion1D);
