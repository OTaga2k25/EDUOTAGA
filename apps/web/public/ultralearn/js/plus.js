// Plus One and Plus Two Physics: the course map (NCERT Class 11 and 12, rationalised edition).
// Division: Class -> Unit (CBSE units) -> Chapter (one NCERT chapter) -> Sections, 2D labs, 3D labs, sprints.
// All student-facing strings live here (translations later). See COURSE-PLAN.md for the rules.
window.UL = window.UL || {};
(function () {
  // Official NCERT chapter PDFs. We link to them; we do not copy them (NCERT copyright).
  const NCERT = 'https://ncert.nic.in/textbook/pdf/';
  const ncertUrl = code => NCERT + code + '.pdf';
  const books = {
    keph1: { title: 'Physics Part I, Textbook for Class XI', chapters: '1\u20137' },
    keph2: { title: 'Physics Part II, Textbook for Class XI', chapters: '8\u201314' },
    leph1: { title: 'Physics Part I, Textbook for Class XII', chapters: '1\u20138' },
    leph2: { title: 'Physics Part II, Textbook for Class XII', chapters: '9\u201314' }
  };

  const classes = [
    { cls: 11, name: 'Plus One', sub: 'Class 11', color: '#0a5cff',
      units: [
        { u: 'I', name: 'Physical world and measurement', ch: [1] },
        { u: 'II', name: 'Kinematics', ch: [2, 3] },
        { u: 'III', name: 'Laws of motion', ch: [4] },
        { u: 'IV', name: 'Work, energy and power', ch: [5] },
        { u: 'V', name: 'Motion of systems of particles and rigid bodies', ch: [6] },
        { u: 'VI', name: 'Gravitation', ch: [7] },
        { u: 'VII', name: 'Properties of bulk matter', ch: [8, 9, 10] },
        { u: 'VIII', name: 'Thermodynamics', ch: [11] },
        { u: 'IX', name: 'Kinetic theory of gases', ch: [12] },
        { u: 'X', name: 'Oscillations and waves', ch: [13, 14] }] },
    { cls: 12, name: 'Plus Two', sub: 'Class 12', color: '#00a05a',
      units: [
        { u: 'I', name: 'Electrostatics', ch: [1, 2] },
        { u: 'II', name: 'Current electricity', ch: [3] },
        { u: 'III', name: 'Magnetic effects of current and magnetism', ch: [4, 5] },
        { u: 'IV', name: 'Electromagnetic induction and alternating currents', ch: [6, 7] },
        { u: 'V', name: 'Electromagnetic waves', ch: [8] },
        { u: 'VI', name: 'Optics', ch: [9, 10] },
        { u: 'VII', name: 'Dual nature of radiation and matter', ch: [11] },
        { u: 'VIII', name: 'Atoms and nuclei', ch: [12, 13] },
        { u: 'IX', name: 'Electronic devices', ch: [14] }] }
  ];

  // Section lists are taken from the NCERT chapter PDFs (2023 rationalised reprint).
  const chapters = [
    { cls: 11, no: 1, ncert: 'keph101', title: 'Units and measurement',
      sections: ['1.1 Introduction', '1.2 The international system of units', '1.3 Significant figures', '1.4 Dimensions of physical quantities', '1.5 Dimensional formulae and dimensional equations', '1.6 Dimensional analysis and its applications'] },
    { cls: 11, no: 2, ncert: 'keph102', title: 'Motion in a straight line',
      sections: ['2.1 Introduction', '2.2 Instantaneous velocity and speed', '2.3 Acceleration', '2.4 Kinematic equations for uniformly accelerated motion'] },
    { cls: 11, no: 3, ncert: 'keph103', title: 'Motion in a plane',
      sections: ['3.1 Introduction', '3.2 Scalars and vectors', '3.3 Multiplication of vectors by real numbers', '3.4 Addition and subtraction of vectors: graphical method', '3.5 Resolution of vectors', '3.6 Vector addition: analytical method', '3.7 Motion in a plane', '3.8 Motion in a plane with constant acceleration', '3.9 Projectile motion', '3.10 Uniform circular motion'] },
    { cls: 11, no: 4, ncert: 'keph104', title: 'Laws of motion',
      sections: ['4.1 Introduction', '4.2 Aristotle\u2019s fallacy', '4.3 The law of inertia', '4.4 Newton\u2019s first law of motion', '4.5 Newton\u2019s second law of motion', '4.6 Newton\u2019s third law of motion', '4.7 Conservation of momentum', '4.8 Equilibrium of a particle', '4.9 Common forces in mechanics', '4.10 Circular motion', '4.11 Solving problems in mechanics'] },
    { cls: 11, no: 5, ncert: 'keph105', title: 'Work, energy and power',
      sections: ['5.1 Introduction', '5.2 Notions of work and kinetic energy: the work-energy theorem', '5.3 Work', '5.4 Kinetic energy', '5.5 Work done by a variable force', '5.6 The work-energy theorem for a variable force', '5.7 The concept of potential energy', '5.8 The conservation of mechanical energy', '5.9 The potential energy of a spring', '5.10 Power', '5.11 Collisions'] },
    { cls: 11, no: 6, ncert: 'keph106', title: 'Systems of particles and rotational motion',
      sections: ['6.1 Introduction', '6.2 Centre of mass', '6.3 Motion of centre of mass', '6.4 Linear momentum of a system of particles', '6.5 Vector product of two vectors', '6.6 Angular velocity and its relation with linear velocity', '6.7 Torque and angular momentum', '6.8 Equilibrium of a rigid body', '6.9 Moment of inertia', '6.10 Kinematics of rotational motion about a fixed axis', '6.11 Dynamics of rotational motion about a fixed axis', '6.12 Angular momentum in case of rotation about a fixed axis'] },
    { cls: 11, no: 7, ncert: 'keph107', title: 'Gravitation',
      sections: ['7.1 Introduction', '7.2 Kepler\u2019s laws', '7.3 Universal law of gravitation', '7.4 The gravitational constant', '7.5 Acceleration due to gravity of the earth', '7.6 Acceleration due to gravity below and above the surface of earth', '7.7 Gravitational potential energy', '7.8 Escape speed', '7.9 Earth satellites', '7.10 Energy of an orbiting satellite'] },
    { cls: 11, no: 8, ncert: 'keph201', title: 'Mechanical properties of solids',
      sections: ['8.1 Introduction', '8.2 Stress and strain', '8.3 Hooke\u2019s law', '8.4 Stress-strain curve', '8.5 Elastic moduli', '8.6 Applications of elastic behaviour of materials'] },
    { cls: 11, no: 9, ncert: 'keph202', title: 'Mechanical properties of fluids',
      sections: ['9.1 Introduction', '9.2 Pressure', '9.3 Streamline flow', '9.4 Bernoulli\u2019s principle', '9.5 Viscosity', '9.6 Surface tension'] },
    { cls: 11, no: 10, ncert: 'keph203', title: 'Thermal properties of matter',
      sections: ['10.1 Introduction', '10.2 Temperature and heat', '10.3 Measurement of temperature', '10.4 Ideal-gas equation and absolute temperature', '10.5 Thermal expansion', '10.6 Specific heat capacity', '10.7 Calorimetry', '10.8 Change of state', '10.9 Heat transfer', '10.10 Newton\u2019s law of cooling'] },
    { cls: 11, no: 11, ncert: 'keph204', title: 'Thermodynamics',
      sections: ['11.1 Introduction', '11.2 Thermal equilibrium', '11.3 Zeroth law of thermodynamics', '11.4 Heat, internal energy and work', '11.5 First law of thermodynamics', '11.6 Specific heat capacity', '11.7 Thermodynamic state variables and equation of state', '11.8 Thermodynamic processes', '11.9 Second law of thermodynamics', '11.10 Reversible and irreversible processes', '11.11 Carnot engine'] },
    { cls: 11, no: 12, ncert: 'keph205', title: 'Kinetic theory',
      sections: ['12.1 Introduction', '12.2 Molecular nature of matter', '12.3 Behaviour of gases', '12.4 Kinetic theory of an ideal gas', '12.5 Law of equipartition of energy', '12.6 Specific heat capacity', '12.7 Mean free path'] },
    { cls: 11, no: 13, ncert: 'keph206', title: 'Oscillations', bsc: ['shm', 'damped', 'driven'],
      sections: ['13.1 Introduction', '13.2 Periodic and oscillatory motions', '13.3 Simple harmonic motion', '13.4 Simple harmonic motion and uniform circular motion', '13.5 Velocity and acceleration in simple harmonic motion', '13.6 Force law for simple harmonic motion', '13.7 Energy in simple harmonic motion', '13.8 The simple pendulum'] },
    { cls: 11, no: 14, ncert: 'keph207', title: 'Waves',
      sections: ['14.1 Introduction', '14.2 Transverse and longitudinal waves', '14.3 Displacement relation in a progressive wave', '14.4 The speed of a travelling wave', '14.5 The principle of superposition of waves', '14.6 Reflection of waves', '14.7 Beats'] },

    { cls: 12, no: 1, ncert: 'leph101', title: 'Electric charges and fields',
      sections: ['1.1 Introduction', '1.2 Electric charge', '1.3 Conductors and insulators', '1.4 Basic properties of electric charge', '1.5 Coulomb\u2019s law', '1.6 Forces between multiple charges', '1.7 Electric field', '1.8 Electric field lines', '1.9 Electric flux', '1.10 Electric dipole', '1.11 Dipole in a uniform external field', '1.12 Continuous charge distribution', '1.13 Gauss\u2019s law', '1.14 Applications of Gauss\u2019s law'] },
    { cls: 12, no: 2, ncert: 'leph102', title: 'Electrostatic potential and capacitance',
      sections: ['2.1 Introduction', '2.2 Electrostatic potential', '2.3 Potential due to a point charge', '2.4 Potential due to an electric dipole', '2.5 Potential due to a system of charges', '2.6 Equipotential surfaces', '2.7 Potential energy of a system of charges', '2.8 Potential energy in an external field', '2.9 Electrostatics of conductors', '2.10 Dielectrics and polarisation', '2.11 Capacitors and capacitance', '2.12 The parallel plate capacitor', '2.13 Effect of dielectric on capacitance', '2.14 Combination of capacitors', '2.15 Energy stored in a capacitor'] },
    { cls: 12, no: 3, ncert: 'leph103', title: 'Current electricity',
      sections: ['3.1 Introduction', '3.2 Electric current', '3.3 Electric currents in conductors', '3.4 Ohm\u2019s law', '3.5 Drift of electrons and the origin of resistivity', '3.6 Limitations of Ohm\u2019s law', '3.7 Resistivity of various materials', '3.8 Temperature dependence of resistivity', '3.9 Electrical energy, power', '3.10 Cells, emf, internal resistance', '3.11 Cells in series and in parallel', '3.12 Kirchhoff\u2019s rules', '3.13 Wheatstone bridge'] },
    { cls: 12, no: 4, ncert: 'leph104', title: 'Moving charges and magnetism',
      sections: ['4.1 Introduction', '4.2 Magnetic force', '4.3 Motion in a magnetic field', '4.4 Magnetic field due to a current element, Biot-Savart law', '4.5 Magnetic field on the axis of a circular current loop', '4.6 Amp\u00e8re\u2019s circuital law', '4.7 The solenoid', '4.8 Force between two parallel currents, the ampere', '4.9 Torque on current loop, magnetic dipole', '4.10 The moving coil galvanometer'] },
    { cls: 12, no: 5, ncert: 'leph105', title: 'Magnetism and matter',
      sections: ['5.1 Introduction', '5.2 The bar magnet', '5.3 Magnetism and Gauss\u2019s law', '5.4 Magnetisation and magnetic intensity', '5.5 Magnetic properties of materials'] },
    { cls: 12, no: 6, ncert: 'leph106', title: 'Electromagnetic induction',
      sections: ['6.1 Introduction', '6.2 The experiments of Faraday and Henry', '6.3 Magnetic flux', '6.4 Faraday\u2019s law of induction', '6.5 Lenz\u2019s law and conservation of energy', '6.6 Motional electromotive force', '6.7 Inductance', '6.8 AC generator'] },
    { cls: 12, no: 7, ncert: 'leph107', title: 'Alternating current',
      sections: ['7.1 Introduction', '7.2 AC voltage applied to a resistor', '7.3 Representation of AC current and voltage by rotating vectors: phasors', '7.4 AC voltage applied to an inductor', '7.5 AC voltage applied to a capacitor', '7.6 AC voltage applied to a series LCR circuit', '7.7 Power in AC circuit: the power factor', '7.8 Transformers'] },
    { cls: 12, no: 8, ncert: 'leph108', title: 'Electromagnetic waves',
      sections: ['8.1 Introduction', '8.2 Displacement current', '8.3 Electromagnetic waves', '8.4 Electromagnetic spectrum'] },
    { cls: 12, no: 9, ncert: 'leph201', title: 'Ray optics and optical instruments',
      sections: ['9.1 Introduction', '9.2 Reflection of light by spherical mirrors', '9.3 Refraction', '9.4 Total internal reflection', '9.5 Refraction at spherical surfaces and by lenses', '9.6 Refraction through a prism', '9.7 Optical instruments'] },
    { cls: 12, no: 10, ncert: 'leph202', title: 'Wave optics',
      sections: ['10.1 Introduction', '10.2 Huygens principle', '10.3 Refraction and reflection of plane waves using Huygens principle', '10.4 Coherent and incoherent addition of waves', '10.5 Interference of light waves and Young\u2019s experiment', '10.6 Diffraction', '10.7 Polarisation'] },
    { cls: 12, no: 11, ncert: 'leph203', title: 'Dual nature of radiation and matter',
      sections: ['11.1 Introduction', '11.2 Electron emission', '11.3 Photoelectric effect', '11.4 Experimental study of photoelectric effect', '11.5 Photoelectric effect and wave theory of light', '11.6 Einstein\u2019s photoelectric equation: energy quantum of radiation', '11.7 Particle nature of light: the photon', '11.8 Wave nature of matter'] },
    { cls: 12, no: 12, ncert: 'leph204', title: 'Atoms',
      sections: ['12.1 Introduction', '12.2 Alpha-particle scattering and Rutherford\u2019s nuclear model of atom', '12.3 Atomic spectra', '12.4 Bohr model of the hydrogen atom', '12.5 The line spectra of the hydrogen atom', '12.6 De Broglie\u2019s explanation of Bohr\u2019s second postulate of quantisation'] },
    { cls: 12, no: 13, ncert: 'leph205', title: 'Nuclei',
      sections: ['13.1 Introduction', '13.2 Atomic masses and composition of nucleus', '13.3 Size of the nucleus', '13.4 Mass-energy and nuclear binding energy', '13.5 Nuclear force', '13.6 Radioactivity', '13.7 Nuclear energy'] },
    { cls: 12, no: 14, ncert: 'leph206', title: 'Semiconductor electronics: materials, devices and simple circuits',
      sections: ['14.1 Introduction', '14.2 Classification of metals, conductors and semiconductors', '14.3 Intrinsic semiconductor', '14.4 Extrinsic semiconductor', '14.5 p-n junction', '14.6 Semiconductor diode', '14.7 Application of junction diode as a rectifier'] }
  ];
  chapters.forEach(c => { c.id = 'c' + c.cls + '-' + String(c.no).padStart(2, '0'); });

  // ---------- Labs, in two divisions ----------
  // dim: '2d' (flat canvas or SVG: graphs, plane diagrams, circuits; light, any phone)
  //      '3d' (three.js: apparatus you handle, or ideas that need depth)
  // kind: 'concept' (one idea, used in a sprint's Predict-and-test step)
  //       'practical' (a board practical: readings, table, graph, result)
  // where: 'edu' = an EDUOTAGA experiment at /experiments/<id>; 'ul' = an Ultralearn lab at labs/<id>.html
  // status: 'live' or 'planned'. extra: in board practicals but no longer in the NCERT book.
  const L = (ch, id, title, dim, kind, where, status, more) => Object.assign({ ch, id, title, dim, kind, where, status }, more || {});
  const labs = [
    // Class 11
    L('c11-01', 'vernier-calipers', 'Vernier calipers: diameters and depth', '2d', 'practical', 'edu', 'live'),
    L('c11-01', 'screw-gauge', 'Screw gauge: wire diameter and sheet thickness', '2d', 'practical', 'edu', 'live'),
    L('c11-01', 'sig-figs', 'Significant figures and errors in a measurement', '2d', 'concept', 'ul', 'planned'),
    L('c11-01', 'spherometer-3d', 'Spherometer (3D): radius of curvature', '3d', 'practical', 'edu', 'planned'),
    L('c11-02', 'motion-graphs', 'Motion graphs: x\u2013t, v\u2013t and a\u2013t', '2d', 'concept', 'ul', 'live'),
    L('c11-02', 'free-fall-3d', 'Free fall and reaction time (3D)', '3d', 'concept', 'ul', 'planned'),
    L('c11-03', 'vectors', 'Adding and resolving vectors', '2d', 'concept', 'ul', 'planned'),
    L('c11-03', 'projectile', 'Projectile motion: range and height', '2d', 'concept', 'ul', 'planned'),
    L('c11-03', 'circular-motion', 'Uniform circular motion: centripetal acceleration', '2d', 'concept', 'ul', 'planned'),
    L('c11-04', 'free-body', 'Free-body diagrams and Newton\u2019s second law', '2d', 'concept', 'ul', 'planned'),
    L('c11-04', 'inclined-plane-3d', 'Inclined plane (3D): limiting friction and the downhill force', '3d', 'practical', 'edu', 'planned'),
    L('c11-05', 'energy-story', 'The Energy Exchange: kinetic and potential energy', '2d', 'concept', 'edu', 'live'),
    L('c11-05', 'collisions', 'Elastic and inelastic collisions in 1D', '2d', 'concept', 'ul', 'planned'),
    L('c11-06', 'moments-3d', 'Metre scale balance (3D): principle of moments', '3d', 'practical', 'edu', 'planned'),
    L('c11-06', 'rolling-3d', 'Rolling down a slope (3D): moment of inertia', '3d', 'concept', 'ul', 'planned'),
    L('c11-06', 'centre-of-mass', 'Centre of mass of a system of particles', '2d', 'concept', 'ul', 'planned'),
    L('c11-07', 'gravitation', 'The Force Within: the law of gravitation', '2d', 'concept', 'edu', 'live'),
    L('c11-07', 'orbits-3d', 'Satellites and escape speed (3D)', '3d', 'concept', 'ul', 'planned'),
    L('c11-08', 'hookes-law', 'Hooke\u2019s law: force and extension of a spring', '2d', 'practical', 'edu', 'live'),
    L('c11-08', 'youngs-modulus-3d', 'Searle\u2019s apparatus (3D): Young\u2019s modulus of a wire', '3d', 'practical', 'edu', 'planned'),
    L('c11-09', 'surface-tension', 'Surface tension by capillary rise', '2d', 'practical', 'edu', 'live'),
    L('c11-09', 'stokes-viscosity', 'Viscosity by Stokes\u2019 law: terminal velocity', '3d', 'practical', 'edu', 'live'),
    L('c11-09', 'bernoulli', 'Pressure and speed in a pipe: Bernoulli\u2019s principle', '2d', 'concept', 'ul', 'planned'),
    L('c11-10', 'newton-cooling', 'Newton\u2019s law of cooling: cooling curve', '2d', 'practical', 'edu', 'live'),
    L('c11-10', 'specific-heat-3d', 'Calorimeter (3D): specific heat by the method of mixtures', '3d', 'practical', 'edu', 'planned'),
    L('c11-11', 'pv-diagram', 'Processes on a P\u2013V diagram and the Carnot cycle', '2d', 'concept', 'ul', 'planned'),
    L('c11-12', 'gas-box-3d', 'Molecules in a box (3D): pressure and temperature', '3d', 'concept', 'ul', 'planned'),
    L('c11-12', 'boyles-law', 'Boyle\u2019s law: P against 1/V', '2d', 'practical', 'ul', 'planned'),
    L('c11-13', 'spring-oscillator', 'Spring oscillator: period, damping and resonance', '2d', 'concept', 'ul', 'live', { href: '#sprint' }),
    L('c11-13', 'simple-pendulum', 'Simple pendulum: time period and g', '2d', 'practical', 'edu', 'live'),
    L('c11-13', 'home-pendulum', 'Home lab: measure g with a real pendulum', '2d', 'practical', 'ul', 'live', { href: '#lab' }),
    L('c11-13', 'shm-circle', 'SHM as the shadow of circular motion', '2d', 'concept', 'ul', 'planned'),
    L('c11-14', 'resonance-column', 'Resonance column: speed of sound in air', '2d', 'practical', 'edu', 'live'),
    L('c11-14', 'sonometer-3d', 'Sonometer (3D): frequency and length', '3d', 'practical', 'edu', 'live'),
    L('c11-14', 'sonometer-tension-3d', 'Sonometer (3D): resonant length and tension', '3d', 'practical', 'edu', 'live'),
    L('c11-14', 'standing-waves', 'Travelling and standing waves, beats', '2d', 'concept', 'ul', 'planned'),
    // Class 12
    L('c12-01', 'field-lines', 'Electric field lines of point charges and a dipole', '2d', 'concept', 'ul', 'planned'),
    L('c12-01', 'gauss-flux-3d', 'Flux through a closed surface (3D): Gauss\u2019s law', '3d', 'concept', 'ul', 'planned'),
    L('c12-02', 'equipotentials', 'Equipotential surfaces and potential energy', '2d', 'concept', 'ul', 'planned'),
    L('c12-02', 'capacitor-3d', 'Parallel plate capacitor (3D): plates, gap and dielectric', '3d', 'concept', 'ul', 'planned'),
    L('c12-03', 'ohms-law-series-parallel', 'Ohm\u2019s law: V\u2013I graph, series and parallel', '2d', 'practical', 'edu', 'live'),
    L('c12-03', 'meter-bridge-resistance', 'Metre bridge: resistance and resistivity', '2d', 'practical', 'edu', 'live'),
    L('c12-03', 'potentiometer-comparison-of-emf', 'Potentiometer: comparing the emfs of two cells', '2d', 'practical', 'edu', 'live'),
    L('c12-03', 'potentiometer-internal-resistance', 'Potentiometer: internal resistance of a cell', '2d', 'practical', 'edu', 'live'),
    L('c12-03', 'kirchhoff', 'Kirchhoff\u2019s rules on a circuit you build', '2d', 'concept', 'ul', 'planned'),
    L('c12-04', 'galvanometer-half-deflection', 'Galvanometer: resistance by half deflection', '2d', 'practical', 'edu', 'live'),
    L('c12-04', 'galvanometer-conversion', 'Galvanometer: conversion into a voltmeter and an ammeter', '2d', 'practical', 'edu', 'live'),
    L('c12-04', 'tangent-galvanometer-3d', 'Tangent galvanometer (3D): reduction factor and B_H', '3d', 'practical', 'edu', 'live'),
    L('c12-04', 'magnetic-field-3d', 'Field of a wire, a loop and a solenoid (3D)', '3d', 'concept', 'ul', 'planned'),
    L('c12-04', 'charge-in-field-3d', 'A charge in a magnetic field (3D): circle and helix', '3d', 'concept', 'ul', 'planned'),
    L('c12-05', 'bar-magnet-3d', 'Bar magnet and compass (3D): mapping field lines', '3d', 'concept', 'ul', 'planned'),
    L('c12-06', 'faraday-coil', 'Magnet and coil: Faraday\u2019s and Lenz\u2019s laws', '2d', 'concept', 'ul', 'planned'),
    L('c12-06', 'ac-generator-3d', 'AC generator (3D)', '3d', 'concept', 'ul', 'planned'),
    L('c12-07', 'phasors-lcr', 'Phasors and LCR resonance', '2d', 'concept', 'ul', 'planned'),
    L('c12-07', 'transformer-3d', 'Transformer (3D): turns ratio and losses', '3d', 'concept', 'ul', 'planned'),
    L('c12-08', 'em-wave-3d', 'An electromagnetic wave (3D): E and B fields', '3d', 'concept', 'ul', 'planned'),
    L('c12-08', 'em-spectrum', 'The electromagnetic spectrum', '2d', 'concept', 'ul', 'planned'),
    L('c12-09', 'bendinglight', 'Bending Light: reflection and refraction', '2d', 'concept', 'edu', 'live'),
    L('c12-09', 'ray-diagrams', 'Ray diagrams for mirrors and lenses', '2d', 'concept', 'ul', 'planned'),
    L('c12-09', 'concave-mirror-3d', 'Concave mirror (3D): focal length by the u\u2013v method', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'lens-focal-length-3d', 'Convex lens (3D): focal length by the u\u2013v method', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'convex-lens-displacement-3d', 'Convex lens (3D): focal length by the displacement method', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'concave-lens-combination-3d', 'Concave lens (3D): focal length with a convex lens in contact', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'liquid-lens-refractive-index-3d', 'Liquid lens (3D): refractive index of a liquid', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'glass-slab-microscope-3d', 'Glass slab (3D): refractive index with a travelling microscope', '3d', 'practical', 'edu', 'live'),
    L('c12-09', 'prism-minimum-deviation-3d', 'Prism (3D): angle of minimum deviation', '3d', 'practical', 'edu', 'live'),
    L('c12-10', 'young-double-slit', 'Young\u2019s double slit and single-slit diffraction', '2d', 'concept', 'ul', 'planned'),
    L('c12-10', 'polarisation-3d', 'Polaroids (3D): polarisation of light', '3d', 'concept', 'ul', 'planned'),
    L('c12-11', 'photoelectric', 'Photoelectric effect: stopping potential and threshold', '2d', 'concept', 'ul', 'planned'),
    L('c12-12', 'bohr-model', 'Bohr model: energy levels and spectral lines', '2d', 'concept', 'ul', 'planned'),
    L('c12-12', 'alpha-scattering', 'Alpha-particle scattering', '2d', 'concept', 'ul', 'planned'),
    L('c12-13', 'radioactive-decay', 'Radioactive decay and half-life', '2d', 'concept', 'ul', 'planned'),
    L('c12-14', 'pn-junction-diode', 'p-n junction diode: forward and reverse bias', '2d', 'practical', 'edu', 'live'),
    L('c12-14', 'rectifier', 'Half-wave and full-wave rectifiers', '2d', 'concept', 'ul', 'planned'),
    L('c12-14', 'zener-diode', 'Zener diode: I\u2013V characteristic and breakdown', '2d', 'practical', 'edu', 'live', { extra: true }),
    L('c12-14', 'transistor-ce-characteristics', 'Transistor (n-p-n, CE): characteristics', '2d', 'practical', 'edu', 'live', { extra: true }),
    L('c12-14', 'logic-gates-truth-tables', 'Logic gates: truth tables with ICs', '2d', 'practical', 'edu', 'live', { extra: true })
  ];

  // ---------- The big picture: how the 28 chapters hang together ----------
  // Strands: the six lines of physics the two years are made of. Every chapter sits on exactly one.
  const strands = [
    { id: 'mech', cls: 11, name: 'Motion and forces', color: '#2563eb',
      blurb: 'How things move and why: measure it, describe it, then explain it with forces, energy and momentum. Everything else in the course leans on this.',
      ch: ['c11-01', 'c11-02', 'c11-03', 'c11-04', 'c11-05', 'c11-06', 'c11-07'] },
    { id: 'matter', cls: 11, name: 'Matter and heat', color: '#ea580c',
      blurb: 'Solids stretch, fluids flow, and heat moves energy around. Kinetic theory explains it all with molecules in motion.',
      ch: ['c11-08', 'c11-09', 'c11-10', 'c11-11', 'c11-12'] },
    { id: 'waves', cls: 11, name: 'Oscillations and waves', color: '#9333ea',
      blurb: 'Anything that swings back and forth, and how that swing travels as a wave. The maths here returns for AC circuits, light and atoms.',
      ch: ['c11-13', 'c11-14'] },
    { id: 'em', cls: 12, name: 'Electricity and magnetism', color: '#16a34a',
      blurb: 'Charges make fields, moving charges make magnetism, and changing magnetism makes current. The biggest strand in Plus Two.',
      ch: ['c12-01', 'c12-02', 'c12-03', 'c12-04', 'c12-05', 'c12-06', 'c12-07'] },
    { id: 'light', cls: 12, name: 'Light', color: '#ca8a04',
      blurb: 'Light is an electromagnetic wave. Rays explain mirrors, lenses and instruments; waves explain interference and diffraction.',
      ch: ['c12-08', 'c12-09', 'c12-10'] },
    { id: 'modern', cls: 12, name: 'Modern physics', color: '#db2777',
      blurb: 'Light comes in photons, matter behaves like waves, and the atom has a nucleus. Ends with the semiconductors inside every phone.',
      ch: ['c12-11', 'c12-12', 'c12-13', 'c12-14'] }
  ];
  // Bridges: a Plus One idea that comes back in Plus Two (or a strand that feeds another).
  const bridges = [
    { from: 'c11-07', to: 'c12-01', text: 'Coulomb\u2019s law is Newton\u2019s law of gravitation with charge in place of mass: the same inverse-square shape.' },
    { from: 'c11-05', to: 'c12-02', text: 'Electric potential is potential energy per unit charge, and the work-energy ideas carry over unchanged.' },
    { from: 'c11-03', to: 'c12-04', text: 'A charge in a magnetic field moves in a circle; it is uniform circular motion with the magnetic force as the centripetal force.' },
    { from: 'c11-06', to: 'c12-04', text: 'Torque on a current loop and the magnetic dipole use the torque and rotation ideas from systems of particles.' },
    { from: 'c11-13', to: 'c12-07', text: 'An AC voltage is the same sine curve as simple harmonic motion, and phasors are the reference circle of section 13.4 used again.' },
    { from: 'c11-14', to: 'c12-08', text: 'Electromagnetic waves are travelling waves like those in Chapter 14, made of electric and magnetic fields.' },
    { from: 'c11-14', to: 'c12-10', text: 'Interference and diffraction of light are superposition of waves, met first with strings and sound.' },
    { from: 'c11-12', to: 'c12-03', text: 'Drift of electrons in a wire uses the same picture of many particles in random motion as kinetic theory.' },
    { from: 'c11-05', to: 'c12-12', text: 'The Bohr model adds circular motion and energy conservation, then quantises them.' }
  ];
  // Big ideas: the few principles that run through the whole course.
  const ideas = [
    { name: 'Conservation', text: 'Some quantities never change in a closed system: energy, momentum, angular momentum and charge. Most hard problems get easy once you spot which one is conserved.',
      ch: ['c11-04', 'c11-05', 'c11-06', 'c11-11', 'c12-01', 'c12-03', 'c12-06', 'c12-13'] },
    { name: 'Fields', text: 'A mass, a charge or a current changes the space around it, and other objects feel that field. Gravity, electric and magnetic fields share one way of thinking.',
      ch: ['c11-07', 'c12-01', 'c12-02', 'c12-04', 'c12-05', 'c12-06'] },
    { name: 'Oscillations and waves', text: 'Springs, pendulums, AC circuits, sound and light all obey the same equations. Learn them once in Plus One and reuse them in Plus Two.',
      ch: ['c11-13', 'c11-14', 'c12-07', 'c12-08', 'c12-10'] },
    { name: 'Models of matter', text: 'What things are made of, from molecules in a gas to electrons, nuclei and photons, and how a good model predicts what we measure.',
      ch: ['c11-12', 'c12-03', 'c12-11', 'c12-12', 'c12-13', 'c12-14'] }
  ];
  // CBSE theory paper marks (out of 70) by unit group, 2024-25 syllabus. Check each year's syllabus.
  const marks = {
    11: [{ units: ['I', 'II', 'III'], m: 23 }, { units: ['IV', 'V', 'VI'], m: 17 }, { units: ['VII', 'VIII', 'IX'], m: 20 }, { units: ['X'], m: 10 }],
    12: [{ units: ['I', 'II'], m: 16 }, { units: ['III', 'IV'], m: 17 }, { units: ['V', 'VI'], m: 18 }, { units: ['VII', 'VIII'], m: 12 }, { units: ['IX'], m: 7 }]
  };
  const strandOf = id => strands.find(s => s.ch.includes(id)) || null;

  const chapter = id => chapters.find(c => c.id === id) || null;
  const labsFor = (id, dim) => labs.filter(l => l.ch === id && (!dim || l.dim === dim));
  const unitOf = c => classes.find(k => k.cls === c.cls).units.find(u => u.ch.includes(c.no));
  const classOf = cls => classes.find(k => k.cls === cls);

  UL.plus = { books, classes, chapters, labs, chapter, labsFor, unitOf, classOf, ncertUrl, strands, bridges, ideas, marks, strandOf };
})();
