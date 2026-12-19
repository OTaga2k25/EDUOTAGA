# Plus One and Plus Two Physics: course plan

Goal: cover the basics of Plus One and Plus Two Physics (Class 11 and 12), chapter by chapter from the
NCERT textbooks, with 2D and 3D labs. The BSc Physics map stays in the app as the next step ("BSc" tab).

## Divisions

```
Class        Plus One (Class 11)            Plus Two (Class 12)
 └ Unit      10 CBSE units                  9 CBSE units
    └ Chapter   14 NCERT chapters           14 NCERT chapters
       ├ Read      the NCERT chapter PDF, section by section (tick when you can explain it without the book)
       ├ 2D labs   concept labs and flat practicals
       ├ 3D labs   apparatus practicals and ideas that need depth
       └ Sprints   ultralearning sprints, 1 to 3 sections each (to be written)
```

All of this is data in `js/plus.js`. The Course tab shows Class, Unit and Chapter; the Labs tab shows the two lab divisions.

### The 2D / 3D rule

| | 2D labs | 3D labs |
|---|---|---|
| Use for | Ideas you see as a graph, a plane diagram or a circuit | Apparatus you handle in the board practical exam; ideas that need depth (rotation, fields around a wire, an EM wave, polarisation) |
| Built with | Canvas or SVG, `labs/kit.js` | three.js, vendored at `experiments/shared/vendor/three.min.js` (works offline) |
| Device | Any phone | Mid-range phone or better; keep a flat fallback |
| Lives in | Concept labs: `ultralearn/labs/<id>.html`. Practicals: EDUOTAGA `experiments/physics/<id>/` | EDUOTAGA `experiments/physics/<id>-3d/` (concept 3D labs may live in `ultralearn/labs/`) |
| Used in a sprint | Predict and test step | Lab step, with readings, a table, a graph and a result |

Every lab has a `kind`: **concept** (one idea, a minute or two) or **practical** (a board practical).
A chapter with no 3D lab says so: not every chapter gains from 3D.

### Where things stand (this branch)

| | 2D live | 2D planned | 3D live | 3D planned |
|---|---|---|---|---|
| Plus One | 12 | 12 | 3 | 9 |
| Plus Two | 11 | 13 | 8 | 9 |

All 31 existing EDUOTAGA physics experiments are placed in a chapter (a test checks this, and that each lab's
division matches whether it really uses three.js). Three Plus Two labs (Zener diode, transistor, logic gates)
are marked "board practical, not in the NCERT book": the rationalised NCERT edition dropped those topics.

## The big picture

The Course page opens on **Big picture**, so a student sees how the whole two years fit before diving into a chapter. It lives in `js/plus.js` (`strands`, `bridges`, `ideas`, `marks`) and is tested so every chapter stays on exactly one strand.

- **Six strands**: Motion and forces (11.1-11.7), Matter and heat (11.8-11.12), Oscillations and waves (11.13-11.14), Electricity and magnetism (12.1-12.7), Light (12.8-12.10), Modern physics (12.11-12.14). Each chapter is a stop whose ring fills as sections are ticked.
- **Bridges**: where a Plus One idea comes back in Plus Two (gravitation to Coulomb's law, SHM to AC, waves to light, and so on). Shown again on each chapter as "Builds on" and "Comes back in".
- **Four big ideas**: conservation, fields, oscillations and waves, models of matter.
- **Where the marks are**: CBSE theory marks per unit group (2024-25). Check against each year's syllabus.

## NCERT textbooks

- Linked, not copied. Each chapter opens the official PDF on ncert.nic.in (`P.ncertUrl`). The PDFs are NCERT
  copyright, so they are not committed to this MIT-licensed repo.
- Books: Class 11 `keph1` (chapters 1-7) and `keph2` (8-14); Class 12 `leph1` (1-8) and `leph2` (9-14).
  Chapter files are `keph101.pdf` and so on; `ps` = prelims, `an` = answers, `a1` = appendices.
- Section lists in `plus.js` were taken from the PDFs (2023 rationalised reprint). A test checks the numbering.
- Authors keep a local copy for writing content (downloaded December 2026, English medium, all 28 chapters,
  prelims, answers and appendices, with extracted text) outside the repo.

## Build order

0. **Infrastructure (this branch).** Course map with all 28 chapters, lab registry with both divisions,
   section progress, 2D lab kit, first 2D lab (Motion graphs, Chapter 2 of Plus One), tests.
1. **Plus One mechanics, chapters 1-5.** Sprints for each chapter; 2D labs: significant figures, vectors,
   projectile, free-body diagrams, collisions; 3D: inclined plane.
2. **Plus Two electricity, chapters 1-4** (the most marks in the board exam). 2D: field lines, equipotentials,
   Kirchhoff; 3D: capacitor, magnetic field of a wire, loop and solenoid, charge in a magnetic field.
3. **Plus Two optics and modern physics, chapters 9-14.** 2D: ray diagrams, Young's double slit, photoelectric
   effect, Bohr model, radioactive decay, rectifier; 3D: polarisation.
4. **Rest of Plus One, chapters 6-14**, and the remaining 3D labs (spherometer, Searle's apparatus,
   calorimeter, metre-scale moments, rolling, orbits, molecules in a box).
5. **Plus Two chapters 5-8**: bar magnet, Faraday's coil, AC generator, phasors and LCR, transformer, EM wave.

Each sprint reuses the existing station format in `js/content.js` (why, recall, worked example, faded example,
predictions tested in a lab, generated problems with mistake tags, explain-it rubric, review cards).
Plus stations will be keyed by chapter, for example `c11-02-a`.

## Conventions

- Every student-facing string lives in `js/plus.js`, `js/content.js` or the lab's own HTML (translations later).
- A 2D lab is one HTML file that loads `kit.css` and `kit.js`, sets `data-lab` on `<body>`, and reports a solved
  challenge with `Kit.report('solved', …)` so the app can count it later.
- New labs start as `status: 'planned'` in `plus.js` and switch to `live` when the file exists; the tests fail
  if a live lab's file is missing.
- Content must be checked by a physics teacher before a chapter is called done.

## Open questions

- Kerala HSE (SCERT) uses the NCERT books, so this course fits both CBSE and Kerala. Should we add the Kerala
  practical list as a filter?
- Malayalam and Hindi: NCERT publishes Hindi editions of both books; Malayalam would come from SCERT Kerala.
