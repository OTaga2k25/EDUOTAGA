# EDUOTAGA Ultralearn: project notes

An app for Plus One / Plus Two (Class 11-12) students, using Scott H. Young's ultralearning method.
First it covers Plus One and Plus Two Physics chapter by chapter from the NCERT books, with 2D and 3D labs
(see COURSE-PLAN.md); then it gives a head start on first-year university physics (the BSc map).

## Decisions (December 2026)

| Topic | Decision | Later |
|---|---|---|
| Subject | Plus One and Plus Two Physics (NCERT, all 28 chapters), then BSc Physics | BSc Computer Science next (code runs and is auto-tested in the browser, e.g. Pyodide) |
| Platform | Offline web app (plain HTML/CSS/JS, no build step) | React Native Android app (reuse `js/content.js` and `js/check.js` as-is) |
| Syllabus | IIT + MIT blend, see "Syllabus study" below | Keep checking against the official JAM syllabus PDF |
| Language | English | Malayalam, Hindi (content strings live only in `js/content.js`) |
| AI | None yet; rule-based tutor from topic cards | Small on-device model per the "On-device AI tutor for EDUOTAGA" Drive doc (tiers 0-3) |

## Syllabus study (summary)

The map has five tracks. Each one is anchored to an MIT course, an IIT first-year course, and an IIT JAM Physics section.

| Track | MIT | IIT first year | IIT JAM PH section |
|---|---|---|---|
| Math tools | 18.01, 18.02, 18.03 | First-year maths | Mathematical methods |
| Mechanics | 8.01 | Classical mechanics (e.g. IIT Guwahati PH1130) | Mechanics and general properties of matter |
| Oscillations and waves | 8.03 (French, *Vibrations and Waves*) | IIT Kanpur PHY115; IIT Bhubaneswar PH1L301; IIT Kharagpur Physics of Waves | Oscillations, waves and optics |
| Electricity and magnetism | 8.02 | IIT Kanpur PHY113 | Electricity and magnetism |
| Quantum and modern | 8.04 | IIT Kanpur PHY114 | Modern physics |

We start with Oscillations because it is a standalone first-year course at several IITs and at MIT (8.03),
and Plus Two already covers SHM, so the bridge is short.
Convention used: gamma = b/m (as in MIT 8.03 and French). Some Indian books use beta = b/2m.

## How the app maps Scott Young's principles

- Metalearning: the Map (tracks, stations, where each is taught, Plus Two bridge)
- Focus: sprint timer and checklist
- See (worked examples): step-by-step example, then a faded example
- Directness: simulator tests of each prediction; real pendulum lab (phone sensor or stopwatch)
- Drill: every wrong answer is matched against known mistakes and tagged; Drill page targets the weakest tag
- Retrieval: recall warm-up at the start of each sprint; free-recall review cards
- Feedback: step-by-step numeric checks, mistake-specific messages, hint ladder unlocked only by attempts
- Retention: spaced review (simple SM-2 style now; FSRS planned)
- Intuition: Feynman "explain it" box with a keyword rubric
- Experimentation: sliders and lab readings (T^2 vs L fit)

## Files

- `index.html` - shell, loads scripts in order
- `css/app.css` - styles, in the EDUOTAGA site look (cream paper, black outlines, hard shadows, Inter; dark mode follows the site's `eduotaga-theme` setting)
- `img/` - small copies of the OTAGA logo (light and dark marks) and the site icon
- `js/check.js` - number parser and answer checker (no eval)
- `js/content.js` - BSc map, stations, problem generators, mistake tags
- `js/plus.js` - Plus One and Plus Two course: classes, units, NCERT chapters and sections, labs in the 2D and 3D divisions
- `labs/kit.js`, `labs/kit.css` - shared kit for 2D labs (canvas, sliders, graphs, clock, theme)
- `labs/<id>.html` - one 2D lab each (first: `motion-graphs.html`)
- `labs/motion1d.js` - 1D motion engine: bodies in phases (formula, or acceleration as any function of t, x, v), exact events (turn, meet, stop), frames (bank, water, any body), readouts, slope and area tools, and a solver that recovers an unknown parameter
- `labs/scenes/ch02.js` - Chapter 2 scenes as data: NCERT Fig. 2.1, Examples 2.3 to 2.7, and the benchmarks Irodov 1.1 (raft and motorboat) and 1.10 (braking that depends on speed); tested in `tests/motion1d.test.mjs`
- `COURSE-PLAN.md` - the divisions, the 2D/3D rule, NCERT source policy and build order
- `js/sim.js` - damped and driven oscillator simulator (RK4) and resonance curve
- `js/store.js` - saved progress (localStorage) and the spaced-review scheduler
- `js/app.js` - screens and routing (#today, #course, #labs, #map, #sprint, #review, #drill, #lab)

## Next steps

See COURSE-PLAN.md for the Plus One and Plus Two build order. For the BSc map:

1. Have a physics teacher check every station's content and answers
2. Add the next stations: coupled oscillators and normal modes, then waves on a string
3. Add the Math tools stations: complex numbers and e^(iwt), then linear ODEs
4. Switch spaced review to FSRS
5. Start BSc Computer Science with in-browser Python
6. Malayalam and Hindi
7. React Native wrapper (sensors work better natively)
8. On-device model for checking explanations (see Drive doc)
