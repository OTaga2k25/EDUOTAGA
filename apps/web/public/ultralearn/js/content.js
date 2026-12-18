// All learning content lives here: the map, stations, generators, mistake tags.
// Translations later: keep every student-facing string in this file.
window.UL = window.UL || {};
(function () {
  const f = x => UL.check.fmt(x);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const PI2 = 2 * Math.PI;
  const deg = r => r * 180 / Math.PI;

  // ---------- Map: the full BSc Physics course (years 1 to 3), anchored to MIT, IIT and IIT JAM ----------
  const tracks = [
    { id: 'math', name: 'Mathematical physics', color: '#0a5cff',
      src: 'MIT 18.01\u201318.06 \u00b7 IIT first-year maths \u00b7 JAM: Mathematical methods',
      stations: [
        { id: 'calc', title: 'Derivatives as rates of change' },
        { id: 'complex', title: 'Complex numbers and e^(i\u03c9t)' },
        { id: 'ode', title: 'Linear differential equations' },
        { id: 'vec', title: 'Div, grad and curl' },
        { id: 'linalg', title: 'Matrices and eigenvalues' },
        { id: 'fourier', title: 'Fourier series and PDEs' }] },
    { id: 'mech', name: 'Mechanics', color: '#e6261f',
      src: 'MIT 8.01 \u00b7 IIT classical mechanics (e.g. IIT Guwahati PH1130) \u00b7 JAM: Mechanics',
      stations: [
        { id: 'polar', title: 'Motion in polar coordinates' },
        { id: 'newton', title: 'Newton\u2019s laws, free-body thinking' },
        { id: 'energy', title: 'Work, energy and potentials' },
        { id: 'momentum', title: 'Momentum and collisions' },
        { id: 'rotation', title: 'Rotation and angular momentum' },
        { id: 'orbits', title: 'Central forces and orbits' }] },
    { id: 'osc', name: 'Oscillations, waves and optics', color: '#ffb400', start: true,
      src: 'MIT 8.03 \u00b7 IIT Kanpur PHY115 \u00b7 IIT Bhubaneswar PH1L301 \u00b7 JAM: Oscillations, waves and optics',
      stations: [
        { id: 'shm', title: 'SHM, the calculus way', live: true },
        { id: 'damped', title: 'Damped oscillations', live: true },
        { id: 'driven', title: 'Driven oscillations and resonance', live: true },
        { id: 'coupled', title: 'Coupled oscillators, normal modes' },
        { id: 'string', title: 'Waves on a string' },
        { id: 'interf', title: 'Interference and diffraction' }] },
    { id: 'em', name: 'Electricity and magnetism', color: '#00a05a',
      src: 'MIT 8.02, 8.07 \u00b7 IIT Kanpur PHY113 \u00b7 JAM: Electricity and magnetism',
      stations: [
        { id: 'gauss', title: 'Electric field and Gauss\u2019s law' },
        { id: 'potential', title: 'Potential and capacitance' },
        { id: 'ampere', title: 'Magnetic field and Amp\u00e8re\u2019s law' },
        { id: 'faraday', title: 'Induction' },
        { id: 'maxwell', title: 'Maxwell\u2019s equations' },
        { id: 'radiation', title: 'EM waves and radiation' }] },
    { id: 'thermo', name: 'Thermal and statistical physics', color: '#ff6a00',
      src: 'MIT 8.044 \u00b7 JAM: Kinetic theory and thermodynamics',
      stations: [
        { id: 'kinetic', title: 'Kinetic theory of gases' },
        { id: 'laws', title: 'Laws of thermodynamics' },
        { id: 'entropy', title: 'Entropy and heat engines' },
        { id: 'statmech', title: 'Statistical mechanics' },
        { id: 'blackbody', title: 'Blackbody radiation' }] },
    { id: 'qm', name: 'Quantum and modern', color: '#8a4fff',
      src: 'MIT 8.04, 8.05, 8.20 \u00b7 IIT Kanpur PHY114 \u00b7 JAM: Modern physics',
      stations: [
        { id: 'relativity', title: 'Special relativity' },
        { id: 'photon', title: 'Photons, photoelectric effect' },
        { id: 'duality', title: 'Wave\u2013particle duality' },
        { id: 'schrod', title: 'Schr\u00f6dinger equation in 1D' },
        { id: 'box', title: 'Particle in a box' },
        { id: 'hydrogen', title: 'The hydrogen atom' }] },
    { id: 'solid', name: 'Solid state, electronics and nuclear', color: '#00a3b4',
      src: 'MIT 6.002, 22.02 \u00b7 JAM: Solid state physics, devices and electronics',
      stations: [
        { id: 'crystal', title: 'Crystal structure' },
        { id: 'bands', title: 'Energy bands' },
        { id: 'semis', title: 'Semiconductor devices' },
        { id: 'amps', title: 'Transistors and op-amps' },
        { id: 'digital', title: 'Digital electronics' },
        { id: 'nuclei', title: 'Nuclei and radioactivity' }] }
  ];
  // BTech engineering: planned after BSc Physics (common first year, then branches).
  const btech = {
    src: 'IIT common first-year core, then branch courses \u00b7 MIT 6.100A, 2.001, 6.002 and more',
    groups: [
      { name: 'Common first year', items: ['Engineering mathematics', 'Engineering mechanics', 'Basic electrical and electronics', 'Programming in Python and C', 'Engineering graphics'] },
      { name: 'Branches', items: ['Computer science', 'Electronics and communication', 'Electrical', 'Mechanical', 'Civil'] }]
  };

  // ---------- Mistake tags: every wrong answer is matched to one ----------
  const tags = {
    'sqrt-inverted': { label: '\u03c9\u2080 upside down', msg: 'That is \u221a(m/k). A stiffer spring oscillates faster, so k goes on top: \u03c9\u2080 = \u221a(k/m).', drill: 'omega' },
    'missing-sqrt': { label: 'Forgot a square root', msg: 'You have the square of the answer. Take the square root.', drill: 'omega' },
    'two-pi': { label: 'Mixing up \u03c9, f and T', msg: 'Mix-up between \u03c9, f and T. Remember \u03c9 = 2\u03c0f and T = 1/f = 2\u03c0/\u03c9.', drill: 'twopi' },
    'quadrature': { label: 'Amplitude from x\u2080 and v\u2080', msg: 'The amplitude needs the start position and the start speed together: A = \u221a(x\u2080\u00b2 + (v\u2080/\u03c9\u2080)\u00b2). They add as squares, not directly.', drill: 'amp' },
    'vmax': { label: 'Maximum speed', msg: 'Maximum speed is \u03c9\u2080A, reached at the centre. v\u2080 is only the speed at t = 0.', drill: 'vmax' },
    'energy-formula': { label: 'Energy of an oscillator', msg: 'Total energy is \u00bdkA\u00b2: at the turning point it is all in the spring. Using m, or only the starting kinetic energy, misses part of it.', drill: 'energy' },
    'gamma-def': { label: 'Damping constant convention', msg: 'In this course \u03b3 = b/m. You used b/2m, which some books call \u03b2 (so \u03b3 = 2\u03b2).', drill: 'gamma' },
    'damped-freq': { label: 'Damped frequency', msg: '\u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4). Subtract inside the root, and use \u03b3/2, not \u03b3.', drill: 'wd' },
    'q-def': { label: 'Quality factor', msg: 'Q = \u03c9\u2080/\u03b3. Light damping gives a big Q.', drill: 'q' },
    'amp-vs-energy': { label: 'Amplitude vs energy decay', msg: 'e^(\u2212\u03b3t) is how energy decays. Amplitude decays half as fast: e^(\u2212\u03b3t/2).', drill: 'decay' },
    'static-vs-dynamic': { label: 'Height of the resonance peak', msg: 'F\u2080/k is the static stretch. At resonance it is multiplied by Q: A = F\u2080/(m\u03b3\u03c9\u2080) = Q\u00b7F\u2080/k.', drill: 'res' },
    'resonance-formula': { label: 'Driven amplitude formula', msg: 'Keep both terms under the root: A = (F\u2080/m)/\u221a((\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2)\u00b2 + \u03b3\u00b2\u03c9\u00b2).', drill: 'drivenA' },
    'phase': { label: 'Phase lag of a driven oscillator', msg: 'The lag runs from 0 to 180\u00b0. Above resonance \u03c9\u2080\u00b2 \u2212 \u03c9\u00b2 is negative, so the lag is past 90\u00b0: \u03b4 = 180\u00b0 \u2212 arctan(\u03b3\u03c9/|\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2|).', drill: 'phase' },
    'angle-units': { label: 'Degrees vs radians', msg: 'That looks like radians. Give the answer in degrees.', drill: 'phase' },
    'units': { label: 'Units and powers of ten', msg: 'Right digits, wrong power of ten. Check your units and prefixes.', drill: null },
    'sign': { label: 'Sign slips', msg: 'Right size, wrong sign.', drill: null },
    'arithmetic': { label: 'Unmatched slips', msg: 'Not quite. Check the formula first, then the arithmetic.', drill: null },
    // misconceptions found in predictions
    'linear-scaling': { label: 'Assuming T \u221d m instead of \u221am', drill: 'scaling' },
    'mass-irrelevant': { label: 'Spring vs pendulum: does mass matter?', drill: 'scaling' },
    'inverted-change': { label: 'Getting the direction of a change backwards', drill: 'scaling' },
    'amplitude-period': { label: 'Thinking bigger swings take longer', drill: 'scaling' },
    'regime': { label: 'Under, critical and over damping', drill: 'crit' },
    'resonance-q': { label: 'How damping sets the resonance peak', drill: 'res' }
  };

  // ---------- Step builders, shared by stations and drills ----------
  const S = {
    omega: (m, k) => ({ label: 'Natural angular frequency \u03c9\u2080', unit: 'rad/s', ans: Math.sqrt(k / m),
      wrongs: [[Math.sqrt(m / k), 'sqrt-inverted'], [k / m, 'missing-sqrt'], [Math.sqrt(k / m) / PI2, 'two-pi']],
      hints: ['Start from m d\u00b2x/dt\u00b2 = \u2212kx. Divide by m: what multiplies x?', '\u03c9\u2080\u00b2 = k/m', '\u03c9\u2080 = \u221a(k \u00f7 m)'],
      sol: `\u03c9\u2080 = \u221a(${k}/${m}) = ${f(Math.sqrt(k / m))} rad/s` }),
    period: w => ({ label: 'Period T', unit: 's', ans: PI2 / w,
      wrongs: [[1 / w, 'two-pi'], [w / PI2, 'two-pi'], [PI2 * w, 'two-pi']],
      hints: ['In one full cycle, how much does the phase \u03c9\u2080t advance?', '\u03c9\u2080T = 2\u03c0', 'T = 2\u03c0/\u03c9\u2080'],
      sol: `T = 2\u03c0/\u03c9\u2080 = 2\u03c0/${f(w)} = ${f(PI2 / w)} s` }),
    amp: (x0, v0, w) => {
      const A = Math.hypot(x0, v0 / w);
      return { label: 'Amplitude A', unit: 'm', ans: A,
        wrongs: [[x0, 'quadrature'], [x0 + v0 / w, 'quadrature'], [Math.hypot(x0, v0), 'quadrature'], [v0 / w, 'quadrature']],
        hints: ['It is moving at t = 0, so it goes past x\u2080. Write x\u2080 = A cos \u03c6 and v\u2080 = \u2212A\u03c9\u2080 sin \u03c6.', 'Square and add: x\u2080\u00b2 + (v\u2080/\u03c9\u2080)\u00b2 = A\u00b2', 'A = \u221a(x\u2080\u00b2 + (v\u2080/\u03c9\u2080)\u00b2)'],
        sol: `A = \u221a(${x0}\u00b2 + (${v0}/${f(w)})\u00b2) = ${f(A)} m` };
    },
    vmax: (A, w, v0, x0) => ({ label: 'Maximum speed', unit: 'm/s', ans: w * A,
      wrongs: [[v0, 'vmax'], [A / w, 'vmax'], [w * x0, 'vmax']],
      hints: ['Where is the mass fastest?', 'v = \u2212A\u03c9\u2080 sin(\u03c9\u2080t + \u03c6), so the largest |v| is A\u03c9\u2080', 'v_max = \u03c9\u2080A'],
      sol: `v_max = \u03c9\u2080A = ${f(w)} \u00d7 ${f(A)} = ${f(w * A)} m/s` }),
    energy: (k, A, m, v0, x0) => ({ label: 'Total energy E', unit: 'J', ans: 0.5 * k * A * A,
      wrongs: [[0.5 * m * A * A, 'energy-formula'], [k * A * A, 'energy-formula'], [0.5 * m * v0 * v0, 'energy-formula'], [0.5 * k * x0 * x0, 'energy-formula']],
      hints: ['At the turning point the mass is still. Where is all the energy?', 'E = \u00bdkA\u00b2', 'Check: \u00bdmv\u2080\u00b2 + \u00bdkx\u2080\u00b2 gives the same number.'],
      sol: `E = \u00bdkA\u00b2 = \u00bd \u00d7 ${k} \u00d7 ${f(A)}\u00b2 = ${f(0.5 * k * A * A)} J` }),
    gamma: (b, m) => ({ label: 'Damping rate \u03b3 = b/m', unit: 's\u207b\u00b9', ans: b / m,
      wrongs: [[b / (2 * m), 'gamma-def'], [m / b, 'gamma-def']],
      hints: ['Divide m d\u00b2x/dt\u00b2 + b dx/dt + kx = 0 by m.', 'The coefficient of dx/dt is \u03b3.', '\u03b3 = b/m'],
      sol: `\u03b3 = ${b}/${m} = ${f(b / m)} s\u207b\u00b9` }),
    wd: (w0, g) => ({ label: 'Damped angular frequency \u03c9_d (4 significant figures)', unit: 'rad/s', tol: 0.002,
      ans: Math.sqrt(w0 * w0 - g * g / 4),
      wrongs: [[w0 - g / 2, 'damped-freq'], [Math.sqrt(w0 * w0 - g * g), 'damped-freq'], [w0, 'damped-freq'], [Math.sqrt(w0 * w0 - g * g / 2), 'damped-freq']],
      hints: ['Try x = e^(st). What quadratic does s satisfy?', 's = \u2212\u03b3/2 \u00b1 \u221a(\u03b3\u00b2/4 \u2212 \u03c9\u2080\u00b2). The imaginary part is the oscillation.', '\u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4)'],
      sol: `\u03c9_d = \u221a(${f(w0)}\u00b2 \u2212 ${f(g)}\u00b2/4) = ${Math.sqrt(w0 * w0 - g * g / 4).toPrecision(5)} rad/s` }),
    q: (w0, g) => ({ label: 'Quality factor Q', unit: '', ans: w0 / g,
      wrongs: [[g / w0, 'q-def'], [w0 / (2 * g), 'q-def']],
      hints: ['Q compares how fast it oscillates with how fast it loses energy.', 'Q = \u03c9\u2080/\u03b3', `Q = ${f(w0)}/${f(g)}`],
      sol: `Q = \u03c9\u2080/\u03b3 = ${f(w0)}/${f(g)} = ${f(w0 / g)}` }),
    decay: (A0, g, t) => ({ label: `Amplitude after ${t} s`, unit: 'm', ans: A0 * Math.exp(-g * t / 2),
      wrongs: [[A0 * Math.exp(-g * t), 'amp-vs-energy'], [A0 * Math.exp(-g * t / 4), 'gamma-def'], [A0 * (1 - g * t / 2), 'amp-vs-energy']],
      hints: ['The envelope of x(t) = A\u2080e^(\u2212\u03b3t/2)cos(\u03c9_d t + \u03c6) is the amplitude.', 'A(t) = A\u2080 e^(\u2212\u03b3t/2)', `A = ${A0} \u00d7 e^(\u2212${f(g)} \u00d7 ${t}/2)`],
      sol: `A = ${A0} \u00d7 e^(\u2212${f(g * t / 2)}) = ${f(A0 * Math.exp(-g * t / 2))} m` }),
    res: (F0, m, g, w0, k) => ({ label: 'Steady amplitude at resonance (\u03c9 = \u03c9\u2080)', unit: 'm', ans: F0 / (m * g * w0),
      wrongs: [[F0 / k, 'static-vs-dynamic'], [F0 / (m * g), 'resonance-formula'], [F0 / (m * g * w0 * w0), 'resonance-formula']],
      hints: ['At \u03c9 = \u03c9\u2080 the first term under the root vanishes.', 'A = (F\u2080/m)/(\u03b3\u03c9\u2080)', 'Same thing: A = Q \u00d7 F\u2080/k'],
      sol: `A = F\u2080/(m\u03b3\u03c9\u2080) = ${F0}/(${m} \u00d7 ${f(g)} \u00d7 ${f(w0)}) = ${f(F0 / (m * g * w0))} m` }),
    drivenA: (F0, m, g, w0, w) => {
      const D = Math.sqrt((w0 * w0 - w * w) ** 2 + g * g * w * w), A = F0 / m / D;
      return { label: `Steady amplitude at \u03c9 = ${f(w)} rad/s`, unit: 'm', ans: A,
        wrongs: [[F0 / m / Math.abs(w0 * w0 - w * w), 'resonance-formula'], [F0 / m / (D * D), 'missing-sqrt'], [F0 / D, 'resonance-formula']],
        hints: ['Use A = (F\u2080/m)/\u221a((\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2)\u00b2 + \u03b3\u00b2\u03c9\u00b2).', `\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2 = ${f(w0 * w0 - w * w)}, \u03b3\u03c9 = ${f(g * w)}`, `Root = ${f(D)}; divide F\u2080/m = ${f(F0 / m)} by it.`],
        sol: `A = ${f(F0 / m)}/\u221a(${f(w0 * w0 - w * w)}\u00b2 + ${f(g * w)}\u00b2) = ${f(A)} m` };
    },
    phase: (g, w0, w) => {
      const d = deg(Math.atan2(g * w, w0 * w0 - w * w));
      return { label: `Phase lag \u03b4 at \u03c9 = ${f(w)} rad/s`, unit: '\u00b0', ans: d, abs: 1,
        wrongs: [[deg(Math.atan(g * w / (w0 * w0 - w * w))), 'phase'], [d * Math.PI / 180, 'angle-units'], [90 - d, 'phase']],
        hints: ['tan \u03b4 = \u03b3\u03c9/(\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2)', w > w0 ? 'Here \u03c9 > \u03c9\u2080, so the denominator is negative: \u03b4 is between 90\u00b0 and 180\u00b0.' : 'Here \u03c9 < \u03c9\u2080, so \u03b4 is between 0 and 90\u00b0.', w > w0 ? '\u03b4 = 180\u00b0 \u2212 arctan(\u03b3\u03c9/|\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2|)' : '\u03b4 = arctan(\u03b3\u03c9/(\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2))'],
        sol: `\u03b4 = ${f(d)}\u00b0` };
    },
    scaling: (T1, m1, m2) => ({ label: `Period with ${m2} kg`, unit: 's', ans: T1 * Math.sqrt(m2 / m1),
      wrongs: [[T1 * m2 / m1, 'linear-scaling'], [T1, 'mass-irrelevant'], [T1 * Math.sqrt(m1 / m2), 'inverted-change']],
      hints: ['T = 2\u03c0\u221a(m/k). The spring is the same, so k cancels in a ratio.', 'T\u2082/T\u2081 = \u221a(m\u2082/m\u2081)', `T\u2082 = ${T1} \u00d7 \u221a(${m2}/${m1})`],
      sol: `T\u2082 = ${T1} \u00d7 \u221a(${m2}/${m1}) = ${f(T1 * Math.sqrt(m2 / m1))} s` }),
    crit: (m, k) => ({ label: 'Damping coefficient b for critical damping', unit: 'kg/s', ans: 2 * Math.sqrt(m * k),
      wrongs: [[Math.sqrt(m * k), 'regime'], [2 * Math.sqrt(k / m), 'regime'], [4 * m * k, 'missing-sqrt']],
      hints: ['Critical damping is where the two roots for s meet.', '\u03b3 = 2\u03c9\u2080, so b/m = 2\u221a(k/m)', 'b = 2\u221a(mk)'],
      sol: `b = 2\u221a(${m} \u00d7 ${k}) = ${f(2 * Math.sqrt(m * k))} kg/s` })
  };

  // ---------- Drill generators: one quick problem per mistake type ----------
  const drills = {
    omega() { const m = pick([0.2, 0.5, 0.8, 1, 2, 4]), k = pick([20, 32, 50, 80, 100, 200]); return { given: `A ${m} kg mass on a spring with k = ${k} N/m.`, steps: [S.omega(m, k)] }; },
    twopi() { const w = pick([4, 5, 8, 10, 12.5, 20, 31.4]); return { given: `An oscillator has \u03c9\u2080 = ${w} rad/s.`, steps: [S.period(w)] }; },
    amp() { const w = pick([5, 10, 20]), x0 = pick([0.02, 0.03, 0.05, 0.06]), v0 = pick([0.2, 0.4, 0.5, 0.8]); return { given: `\u03c9\u2080 = ${w} rad/s. At t = 0, x\u2080 = ${x0} m and v\u2080 = ${v0} m/s.`, steps: [S.amp(x0, v0, w)] }; },
    vmax() { const w = pick([5, 10, 20]), A = pick([0.02, 0.05, 0.1]); return { given: `An oscillator with \u03c9\u2080 = ${w} rad/s swings with amplitude ${A} m. It started at x\u2080 = ${A / 2} m.`, steps: [S.vmax(A, w, NaN, A / 2)] }; },
    energy() { const k = pick([20, 50, 100, 200]), A = pick([0.02, 0.05, 0.1]), m = pick([0.5, 1, 2]); return { given: `A ${m} kg mass on a k = ${k} N/m spring oscillates with amplitude ${A} m.`, steps: [S.energy(k, A, m, NaN, NaN)] }; },
    gamma() { const m = pick([0.2, 0.5, 1, 2]), b = pick([0.1, 0.4, 0.5, 1, 2]); return { given: `Mass ${m} kg, damping coefficient b = ${b} kg/s.`, steps: [S.gamma(b, m)] }; },
    wd() { const w0 = pick([5, 10, 20]), g = w0 * pick([0.3, 0.4, 0.5, 0.6]); return { given: `\u03c9\u2080 = ${w0} rad/s and \u03b3 = ${f(g)} s\u207b\u00b9.`, steps: [S.wd(w0, g)] }; },
    q() { const w0 = pick([5, 10, 20, 50]), g = pick([0.5, 1, 2, 4]); return { given: `\u03c9\u2080 = ${w0} rad/s and \u03b3 = ${g} s\u207b\u00b9.`, steps: [S.q(w0, g)] }; },
    decay() { const g = pick([0.5, 1, 2, 4]), t = pick([0.5, 1, 2]), A0 = pick([0.05, 0.1, 0.2]); return { given: `A damped oscillator with \u03b3 = ${g} s\u207b\u00b9 starts with amplitude ${A0} m.`, steps: [S.decay(A0, g, t)] }; },
    res() { const m = pick([0.1, 0.2, 0.5]), w0 = pick([5, 10, 20]), Q = pick([5, 10, 20]), F0 = pick([0.2, 0.5, 1]); const k = m * w0 * w0, g = w0 / Q; return { given: `m = ${m} kg, k = ${f(k)} N/m, b = ${f(m * g)} kg/s, driven with force amplitude F\u2080 = ${F0} N.`, steps: [S.res(F0, m, g, w0, k)] }; },
    drivenA() { const m = pick([0.1, 0.5, 1]), w0 = pick([5, 10]), Q = pick([5, 10]), F0 = pick([0.5, 1]), r = pick([0.5, 0.8, 1.25, 1.5]); const g = w0 / Q; return { given: `m = ${m} kg, \u03c9\u2080 = ${w0} rad/s, \u03b3 = ${f(g)} s\u207b\u00b9, F\u2080 = ${F0} N.`, steps: [S.drivenA(F0, m, g, w0, w0 * r)] }; },
    phase() { const w0 = pick([5, 10]), Q = pick([4, 5, 10]), r = pick([0.5, 0.8, 1.25, 1.5, 2]); return { given: `\u03c9\u2080 = ${w0} rad/s, \u03b3 = ${f(w0 / Q)} s\u207b\u00b9.`, steps: [S.phase(w0 / Q, w0, w0 * r)] }; },
    scaling() { const m1 = pick([0.5, 1, 2]), m2 = m1 * pick([2, 3, 4, 0.5]), T1 = pick([0.5, 0.8, 1.2, 2]); return { given: `A ${m1} kg mass on a spring has period ${T1} s. The mass is changed to ${m2} kg, same spring.`, steps: [S.scaling(T1, m1, m2)] }; },
    crit() { const m = pick([0.5, 1, 2]), k = pick([18, 32, 50, 72]); return { given: `A ${m} kg mass hangs on a k = ${k} N/m spring in a damper.`, steps: [S.crit(m, k)] }; }
  };

  // ---------- Stations with full sprint content ----------
  const stations = {
    shm: {
      track: 'osc', minutes: 40,
      labs: [{ slug: 'hookes-law', title: 'Hooke\u2019s law: force and extension of a spring' }, { slug: 'simple-pendulum', title: 'Simple pendulum: time period and g' }],
      why: 'Almost everything that vibrates, from atoms in a crystal to bridges and circuits, behaves like a mass on a spring for small motions. Learn this one equation properly and you have the key to a whole chapter of physics and engineering.',
      plusTwo: 'You know x = A sin(\u03c9t + \u03c6), T = 2\u03c0\u221a(m/k) and T = 2\u03c0\u221a(L/g).',
      bsc: 'At BSc level you start from the force law, write a differential equation, and derive all of those results from it, including the amplitude and phase from how the motion starts.',
      outcomes: ['Write m d\u00b2x/dt\u00b2 = \u2212kx and solve it', 'Find A and \u03c6 from x\u2080 and v\u2080', 'Explain why the period does not depend on amplitude', 'Measure g with a real pendulum (Lab)'],
      recall: { q: 'From Plus Two: what makes a motion simple harmonic? Write the condition and say what \u03c9 means.',
        points: ['Restoring force proportional to displacement (F = \u2212kx)', 'Acceleration always points back to the equilibrium position', 'a = \u2212\u03c9\u00b2x', '\u03c9 = 2\u03c0/T, the angular frequency'] },
      worked: { title: 'A block on a spring, started with a push',
        given: 'm = 0.5 kg, k = 200 N/m. At t = 0 the block is at x\u2080 = 0.03 m, moving at v\u2080 = 0.8 m/s.',
        steps: [
          'Newton\u2019s second law: m d\u00b2x/dt\u00b2 = \u2212kx, so d\u00b2x/dt\u00b2 + \u03c9\u2080\u00b2x = 0 with \u03c9\u2080 = \u221a(k/m) = \u221a(200/0.5) = 20 rad/s.',
          'The general solution is x(t) = A cos(\u03c9\u2080t + \u03c6). Differentiate: v(t) = \u2212A\u03c9\u2080 sin(\u03c9\u2080t + \u03c6).',
          'At t = 0: x\u2080 = A cos \u03c6 and v\u2080 = \u2212A\u03c9\u2080 sin \u03c6. Square and add, since cos\u00b2 + sin\u00b2 = 1: A = \u221a(x\u2080\u00b2 + (v\u2080/\u03c9\u2080)\u00b2).',
          'A = \u221a(0.03\u00b2 + (0.8/20)\u00b2) = \u221a(0.0009 + 0.0016) = \u221a0.0025 = 0.05 m.',
          'Phase: tan \u03c6 = \u2212v\u2080/(\u03c9\u2080x\u2080) = \u22120.8/0.6, and cos \u03c6 > 0, so \u03c6 \u2248 \u22120.927 rad (\u221253\u00b0).',
          'Check with energy: \u00bdkA\u00b2 = \u00bd \u00d7 200 \u00d7 0.0025 = 0.25 J. Also \u00bdmv\u2080\u00b2 + \u00bdkx\u2080\u00b2 = 0.16 + 0.09 = 0.25 J. They agree.'] },
      faded: { given: 'Now you finish one. m = 2 kg, k = 50 N/m, x\u2080 = 0.06 m, v\u2080 = 0.40 m/s.',
        shown: ['\u03c9\u2080 = \u221a(50/2) = 5 rad/s'],
        ask: () => [S.amp(0.06, 0.4, 5), S.energy(50, 0.1, 2, 0.4, 0.06)] },
      predict: [
        { q: 'You double the mass on the spring. What happens to the period?',
          opts: [{ t: 'It doubles', tag: 'linear-scaling', why: 'The period goes as \u221am, not m.' },
            { t: 'It grows by about 1.41 times', ok: true },
            { t: 'It stays the same', tag: 'mass-irrelevant', why: 'That is true for a pendulum, where mass cancels. On a spring, k stays fixed, so a heavier mass accelerates less.' },
            { t: 'It halves', tag: 'inverted-change', why: 'More mass means more inertia, so slower, not faster.' }],
          sim: { mode: 'shm', p: { m: 1, k: 25, b: 0, F0: 0, x0: 0.6 }, controls: ['m', 'k', 'x0'] },
          test: 'Read the measured period at m = 1 kg. Then set m = 2 kg and read it again.',
          explain: '\u03c9\u2080 = \u221a(k/m), so T = 2\u03c0\u221a(m/k). Doubling m multiplies T by \u221a2 \u2248 1.41.' },
        { q: 'You pull the mass twice as far before letting go. The period\u2026',
          opts: [{ t: 'gets longer: it has further to travel', tag: 'amplitude-period', why: 'It does travel further, but it also moves faster everywhere.' },
            { t: 'stays the same', ok: true },
            { t: 'gets shorter: the force is bigger', tag: 'amplitude-period', why: 'The force is bigger, but the distance is bigger by the same factor.' }],
          sim: { mode: 'shm', p: { m: 1, k: 25, b: 0, F0: 0, x0: 0.3 }, controls: ['x0', 'm'] },
          test: 'Set the start position to 0.3 m and press Release. Note the period, then try 0.9 m.',
          explain: 'Twice the distance, but twice the force, so twice the speed at every point. The two effects cancel exactly when F \u221d x. That is why SHM is isochronous. A pendulum only behaves this way for small angles, where sin \u03b8 \u2248 \u03b8.' }],
      gen() {
        const m = pick([0.2, 0.25, 0.4, 0.5, 0.8, 1, 2]), k = pick([20, 32, 45, 50, 80, 100, 125, 200]);
        const w = Math.sqrt(k / m), x0 = pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.08]), v0 = pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]);
        const A = Math.hypot(x0, v0 / w);
        return { given: `A ${m} kg block on a spring with k = ${k} N/m starts at x\u2080 = ${x0} m, moving at v\u2080 = ${v0} m/s.`,
          steps: [S.omega(m, k), S.period(w), S.amp(x0, v0, w), S.vmax(A, w, v0, x0), S.energy(k, A, m, v0, x0)] };
      },
      explain: { q: 'Explain to a Plus One student why the period of a mass on a spring does not depend on how far you pull it.',
        points: [
          { p: 'The restoring force grows in proportion to the displacement', probe: 'What happens to the force when you pull twice as far?', re: /proportional|linear|hooke|f\s*=\s*-?\s*k\s*x|(force|pull)[^.]{0,40}(bigger|larger|more|greater|increase|double|twice)/i },
          { p: 'So the acceleration and speed are bigger too', probe: 'If the force is bigger, what happens to the speed along the way?', re: /fast|speed|veloc|acceler|quick/i },
          { p: 'Longer distance and higher speed cancel, so the time stays the same', probe: 'It has further to go but moves faster. Why does the time come out exactly the same?', re: /cancel|balanc|compensat|even(s)? out|offset|same time|exactly/i }] },
      cards: [
        ['What equation defines SHM?', 'd\u00b2x/dt\u00b2 = \u2212\u03c9\u2080\u00b2x, from m d\u00b2x/dt\u00b2 = \u2212kx, with \u03c9\u2080 = \u221a(k/m).'],
        ['How do you get the amplitude from x\u2080 and v\u2080?', 'A = \u221a(x\u2080\u00b2 + (v\u2080/\u03c9\u2080)\u00b2)'],
        ['Why is the SHM period independent of amplitude?', 'Force \u221d displacement: twice the distance means twice the speed, and the two cancel.'],
        ['How does the period of a mass on a spring scale with mass?', 'T = 2\u03c0\u221a(m/k), so T \u221d \u221am.'],
        ['Total energy of a simple harmonic oscillator?', 'E = \u00bdkA\u00b2 = \u00bdm\u03c9\u2080\u00b2A\u00b2']]
    },
    damped: {
      track: 'osc', minutes: 40,
      labs: [{ slug: 'simple-pendulum', title: 'Simple pendulum: watch the swing die away' }],
      why: 'Real oscillators lose energy. Car suspensions, building dampers, measuring instruments and circuits are all designed by choosing how much damping to add.',
      plusTwo: 'Plus Two says real oscillations die out because of friction, and stops there.',
      bsc: 'Add a force \u2212b dx/dt, solve the new equation, and you get three different behaviours plus one number, Q, that tells you how good an oscillator is.',
      outcomes: ['Write and solve m d\u00b2x/dt\u00b2 + b dx/dt + kx = 0', 'Tell underdamped, critical and overdamped apart', 'Use Q = \u03c9\u2080/\u03b3', 'Know why energy decays twice as fast as amplitude'],
      recall: { q: 'Recall from the last station: write the equation of motion for a mass on a spring, and its general solution.',
        points: ['m d\u00b2x/dt\u00b2 = \u2212kx, or d\u00b2x/dt\u00b2 + \u03c9\u2080\u00b2x = 0', 'x = A cos(\u03c9\u2080t + \u03c6)', '\u03c9\u2080 = \u221a(k/m)', 'A and \u03c6 come from the starting position and velocity'] },
      worked: { title: 'A lightly damped spring',
        given: 'm = 0.2 kg, k = 80 N/m, b = 0.4 kg/s. Released from rest at x\u2080 = 0.05 m.',
        steps: [
          'Equation: m d\u00b2x/dt\u00b2 + b dx/dt + kx = 0. Divide by m: d\u00b2x/dt\u00b2 + \u03b3 dx/dt + \u03c9\u2080\u00b2x = 0, with \u03b3 = b/m and \u03c9\u2080\u00b2 = k/m. (MIT 8.03 and French use \u03b3 = b/m. Some Indian textbooks use \u03b2 = b/2m, so \u03b3 = 2\u03b2. Check which your book uses.)',
          'Numbers: \u03c9\u2080 = \u221a(80/0.2) = 20 rad/s and \u03b3 = 0.4/0.2 = 2 s\u207b\u00b9.',
          'Try x = e^(st): s\u00b2 + \u03b3s + \u03c9\u2080\u00b2 = 0, so s = \u2212\u03b3/2 \u00b1 \u221a(\u03b3\u00b2/4 \u2212 \u03c9\u2080\u00b2).',
          'Here \u03b3/2 = 1 is much smaller than \u03c9\u2080 = 20, so the root is imaginary: underdamped. x(t) = A\u2080e^(\u2212\u03b3t/2) cos(\u03c9_d t + \u03c6), with \u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4) = \u221a399 \u2248 19.97 rad/s.',
          'The amplitude falls as e^(\u2212\u03b3t/2). It halves when \u03b3t/2 = ln 2, so t = 2 ln 2/\u03b3 \u2248 0.69 s.',
          'Energy goes as amplitude squared, so it falls as e^(\u2212\u03b3t). Q = \u03c9\u2080/\u03b3 = 10. Rule of thumb: the amplitude drops by a factor e in about Q/\u03c0 \u2248 3 cycles.'] },
      faded: { given: 'Now you finish one. m = 0.5 kg, k = 50 N/m, b = 0.5 kg/s, starting amplitude 0.08 m.',
        shown: ['\u03c9\u2080 = \u221a(50/0.5) = 10 rad/s', '\u03b3 = 0.5/0.5 = 1 s\u207b\u00b9'],
        ask: () => [S.wd(10, 1), S.q(10, 1), S.decay(0.08, 1, 2)] },
      predict: [
        { q: 'You add a little more damping (still underdamped). The frequency of oscillation\u2026',
          opts: [{ t: 'stays exactly \u03c9\u2080', tag: 'regime', why: 'Damping lowers it: \u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4). With light damping the drop is tiny, which is why it is easy to miss.' },
            { t: 'goes down slightly', ok: true },
            { t: 'goes up', tag: 'inverted-change', why: 'Friction slows the motion down: \u03c9_d is always below \u03c9\u2080.' }],
          sim: { mode: 'damped', p: { m: 1, k: 25, b: 0.5, F0: 0, x0: 0.8 }, controls: ['b', 'm', 'k'] },
          test: 'Read the measured period at b = 0.5. Then set b = 3, press Release, and compare. Undamped, T = 2\u03c0/5 \u2248 1.26 s.',
          explain: '\u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4). At b = 3, \u03b3 = 3 and \u03c9_d = \u221a(25 \u2212 2.25) \u2248 4.77 rad/s, so T rises from 1.26 s to about 1.32 s.' },
        { q: 'A car\u2019s suspension should settle quickly after a bump, without bouncing. Which damping?',
          opts: [{ t: 'Very light (underdamped)', tag: 'regime', why: 'Light damping bounces several times.' },
            { t: 'Critical', ok: true },
            { t: 'Very heavy (overdamped)', tag: 'regime', why: 'Heavy damping never bounces, but it creeps back slowly.' }],
          sim: { mode: 'damped', p: { m: 1, k: 25, b: 2, F0: 0, x0: 0.8 }, controls: ['b'] },
          test: 'With m = 1 kg and k = 25 N/m, critical damping is at b = 2\u221a(mk) = 10. Try b = 2, 10 and 25, pressing Release each time. Which settles first without crossing zero?',
          explain: 'Critical damping, \u03b3 = 2\u03c9\u2080, gives the fastest return with no overshoot. Real suspensions sit a little below critical, trading a small bounce for a softer ride.' }],
      gen() {
        const m = pick([0.2, 0.25, 0.5, 1]), k = pick([20, 50, 80, 100, 125]), w0 = Math.sqrt(k / m);
        const b = +(m * w0 * pick([0.2, 0.3, 0.4, 0.5, 0.6])).toPrecision(2), g = b / m;
        const A0 = pick([0.05, 0.1, 0.2]);
        const ts = [0.1, 0.2, 0.25, 0.5, 1, 2].filter(t => g * t / 2 >= 0.2 && g * t / 2 <= 3);
        const t = ts.length ? pick(ts) : 0.5;
        return { given: `m = ${m} kg, k = ${k} N/m, b = ${b} kg/s. Starting amplitude ${A0} m.`,
          steps: [S.omega(m, k), S.gamma(b, m), S.wd(w0, g), S.q(w0, g), S.decay(A0, g, t)] };
      },
      explain: { q: 'Explain what Q tells you about an oscillator, to a friend who only knows Plus Two physics.',
        points: [
          { p: 'Q compares the natural frequency with the damping rate (Q = \u03c9\u2080/\u03b3)', probe: 'Which two rates does Q compare?', re: /ratio|compar|q\s*=|\u03c9|omega|natural freq/i },
          { p: 'High Q means light damping: many swings before it dies out', probe: 'What does a high-Q oscillator do after you let go?', re: /(many|lots|more|long)[^.]{0,30}(swing|oscillat|cycle|time)|ring|keeps? (going|swinging|oscillating)|light(ly)? damp/i },
          { p: 'Q tells you what fraction of the energy is lost each cycle', probe: 'How much energy does it lose in one swing?', re: /energy[^.]{0,50}(lost|loss|lose|per cycle|each cycle|fraction|each swing)/i }] },
      cards: [
        ['Damped equation in standard form?', 'd\u00b2x/dt\u00b2 + \u03b3 dx/dt + \u03c9\u2080\u00b2x = 0, with \u03b3 = b/m'],
        ['Damped angular frequency?', '\u03c9_d = \u221a(\u03c9\u2080\u00b2 \u2212 \u03b3\u00b2/4), slightly below \u03c9\u2080'],
        ['How fast do amplitude and energy decay?', 'Amplitude \u221d e^(\u2212\u03b3t/2); energy \u221d e^(\u2212\u03b3t)'],
        ['Condition for critical damping?', '\u03b3 = 2\u03c9\u2080, that is b = 2\u221a(mk): fastest return with no overshoot'],
        ['What is Q, and what does it tell you?', 'Q = \u03c9\u2080/\u03b3. The amplitude falls by a factor e in about Q/\u03c0 cycles.']]
    },
    driven: {
      track: 'osc', minutes: 45,
      labs: [{ slug: 'resonance-column', title: 'Resonance column: speed of sound' }, { slug: 'sonometer-3d', title: 'Sonometer (3D): resonance with a tuning fork' }],
      why: 'Resonance tunes radios, builds MRI images, lets a singer shatter a glass and can bring down a bridge. Engineers either use it or design to avoid it.',
      plusTwo: 'Plus Two describes resonance in words: soldiers breaking step on a bridge, a swing pushed at the right moment.',
      bsc: 'Solve the driven equation and you can predict exactly how big the response is at any driving frequency, how far it lags the force, and why the peak gets taller and sharper as Q grows.',
      outcomes: ['Find the steady-state amplitude A(\u03c9) and phase lag \u03b4(\u03c9)', 'Use A_peak \u2248 Q\u00b7F\u2080/k', 'Explain why the lag is 90\u00b0 at resonance', 'Read a resonance curve'],
      recall: { q: 'Recall: what is the quality factor Q, and what does a large Q mean?',
        points: ['Q = \u03c9\u2080/\u03b3', 'Large Q means light damping', 'A high-Q oscillator swings many times before dying out', 'It loses only a small fraction of its energy each cycle (about 2\u03c0/Q)'] },
      worked: { title: 'Pushing a spring at different frequencies',
        given: 'm = 0.1 kg, k = 40 N/m, b = 0.2 kg/s, driven by F = F\u2080 cos \u03c9t with F\u2080 = 0.5 N.',
        steps: [
          'Equation: m d\u00b2x/dt\u00b2 + b dx/dt + kx = F\u2080 cos \u03c9t. The start-up motion (the transient) dies away like the free damped motion. After that, the mass moves at the driving frequency: x = A cos(\u03c9t \u2212 \u03b4).',
          'Substituting gives A(\u03c9) = (F\u2080/m)/\u221a((\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2)\u00b2 + \u03b3\u00b2\u03c9\u00b2) and tan \u03b4 = \u03b3\u03c9/(\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2).',
          'Numbers: \u03c9\u2080 = \u221a(40/0.1) = 20 rad/s, \u03b3 = 0.2/0.1 = 2 s\u207b\u00b9, Q = 10, F\u2080/m = 5 m/s\u00b2.',
          'Very slow pushing (\u03c9 \u2192 0): A \u2192 F\u2080/k = 0.0125 m. The spring just follows the force, and \u03b4 \u2248 0.',
          'At \u03c9 = \u03c9\u2080 the first term vanishes: A = F\u2080/(m\u03b3\u03c9\u2080) = 5/(2 \u00d7 20) = 0.125 m. That is Q \u00d7 F\u2080/k, ten times the static stretch. The lag is 90\u00b0.',
          'At \u03c9 = 10 rad/s: A = 5/\u221a(300\u00b2 + 20\u00b2) \u2248 0.0166 m. Far above resonance A \u2192 0 and \u03b4 \u2192 180\u00b0.'] },
      faded: { given: 'Now you finish one. m = 0.5 kg, k = 50 N/m, b = 1 kg/s, F\u2080 = 2 N.',
        shown: ['\u03c9\u2080 = \u221a(50/0.5) = 10 rad/s', '\u03b3 = 1/0.5 = 2 s\u207b\u00b9'],
        ask: () => [S.q(10, 2), S.res(2, 0.5, 2, 10, 50), S.drivenA(2, 0.5, 2, 10, 5)] },
      predict: [
        { q: 'You drive the oscillator exactly at \u03c9\u2080. How does the displacement line up with the force?',
          opts: [{ t: 'In step: the biggest push comes at the biggest displacement', tag: 'phase', why: 'That happens only for very slow driving.' },
            { t: 'The displacement lags the force by a quarter cycle (90\u00b0)', ok: true },
            { t: 'Exactly opposite (180\u00b0)', tag: 'phase', why: '180\u00b0 is what you get far above resonance.' }],
          sim: { mode: 'driven', p: { m: 1, k: 25, b: 0.8, F0: 0.8, w: 5, x0: 0 }, controls: ['w', 'b', 'F0'], curve: true },
          test: 'With \u03c9 = 5 rad/s (= \u03c9\u2080), watch the force arrow and the mass, and read the lag. Then try \u03c9 = 2 and \u03c9 = 10.',
          explain: 'At resonance the force is in step with the velocity, not the displacement. A force in step with the velocity always does positive work, which is exactly why the amplitude builds up.' },
        { q: 'You halve the damping. The peak amplitude at resonance\u2026',
          opts: [{ t: 'stays the same', tag: 'resonance-q', why: 'Damping is the only thing limiting the peak.' },
            { t: 'doubles', ok: true },
            { t: 'quadruples', tag: 'resonance-q', why: 'The peak is proportional to 1/\u03b3, not 1/\u03b3\u00b2.' }],
          sim: { mode: 'driven', p: { m: 1, k: 25, b: 1, F0: 0.8, w: 5, x0: 0 }, controls: ['b', 'w'], curve: true },
          test: 'Keep \u03c9 = 5. Note the steady amplitude at b = 1, then set b = 0.5 and wait for it to settle. Watch the resonance curve too.',
          explain: 'A_peak \u2248 F\u2080/(m\u03b3\u03c9\u2080) = Q\u00b7F\u2080/k. Halve \u03b3, Q doubles, and so does the peak. The curve also becomes half as wide: its width is about \u03b3.' }],
      gen() {
        const m = pick([0.1, 0.2, 0.5, 1]), w0 = pick([5, 10, 20]), Q = pick([4, 5, 8, 10]), F0 = pick([0.2, 0.5, 1, 2]);
        const k = +(m * w0 * w0).toPrecision(4), g = w0 / Q, b = +(m * g).toPrecision(3), w = w0 * pick([0.5, 0.8, 1.25, 1.5, 2]);
        const gg = b / m, ww0 = Math.sqrt(k / m);
        return { given: `m = ${m} kg, k = ${k} N/m, b = ${b} kg/s, driven with F\u2080 = ${F0} N.`,
          steps: [S.omega(m, k), S.q(ww0, gg), S.res(F0, m, gg, ww0, k), S.drivenA(F0, m, gg, ww0, w), S.phase(gg, ww0, w)] };
      },
      explain: { q: 'Why does pushing a swing at its natural frequency build a huge amplitude, and what stops it growing forever?',
        points: [
          { p: 'The push is in step with the velocity, so it always does positive work', probe: 'When you push a swing at the right moment, which way is it moving?', re: /veloc|work|in step|same direction|in phase|moving (towards|away|forward)/i },
          { p: 'So energy is added every cycle', probe: 'What happens to the swing\u2019s energy each push?', re: /energy|add|pump|feed|build/i },
          { p: 'Damping removes more energy as the amplitude grows, until loss equals input', probe: 'Why does it stop growing at some amplitude?', re: /(damp|friction|loss|lose|drag)[^.]{0,80}(balanc|equal|limit|stop|match|same)|(balanc|equal|limit|match)[^.]{0,80}(damp|friction|loss|lose|drag)/i },
          { p: 'Lighter damping (bigger Q) means a taller peak', probe: 'What would happen with less friction?', re: /\bq\b|quality|less (damping|friction)|light(er)? damp/i }] },
      cards: [
        ['Steady-state amplitude of a driven oscillator?', 'A = (F\u2080/m)/\u221a((\u03c9\u2080\u00b2 \u2212 \u03c9\u00b2)\u00b2 + \u03b3\u00b2\u03c9\u00b2)'],
        ['Phase lag below, at and far above resonance?', 'About 0 below, 90\u00b0 at \u03c9\u2080, approaching 180\u00b0 far above'],
        ['Peak amplitude in terms of Q?', 'A_peak \u2248 Q\u00b7F\u2080/k'],
        ['How wide is the resonance peak?', '\u0394\u03c9 \u2248 \u03b3 = \u03c9\u2080/Q (full width where the amplitude is 1/\u221a2 of the peak)'],
        ['What is the transient?', 'The free damped motion added at the start. It dies away in a few times 2/\u03b3, leaving the steady state.']]
    }
  };

  function station(id) {
    for (const t of tracks) for (const s of t.stations) if (s.id === id) return Object.assign({ trackObj: t }, s, stations[id] || {});
    return null;
  }
  const liveIds = () => tracks.flatMap(t => t.stations.filter(s => s.live).map(s => s.id));

  UL.content = { tracks, btech, tags, stations, station, liveIds, drills, S };
})();
