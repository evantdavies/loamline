# trailcheck

Builds a trail, rides it with the reference riders (`tools/sim/rider.ts`, the real physics in
Node), and reports what happens: every jump, every corner, every technical piece, and the speed and
grade profile. Nothing in a trail script should guess a speed: size pieces from what this tool
measures.

```sh
node tools/trailcheck/run.mjs honey_run                       # full report
node tools/trailcheck/run.mjs slate_works --bike 4 --level normal --json /tmp/out.json
node tools/trailcheck/run.mjs honey_run --sweep               # every entry speed tried on every jump
node tools/trailcheck/run.mjs honey_run --no-sweep --no-corners   # fast: rides and profile only
node tools/trailcheck/run.mjs --piece tabletop --v 9.5 --grade -0.1 --lip 22 --window 3.5
node tools/trailcheck/run.mjs --piece drop --v 6 --h 1.5
node tools/trailcheck/run.mjs --fit honey_run slate_works     # measure rolling speeds, write src/world/trailFit.ts
```

Defaults: the first bike (Sprout), stock parts, Expert. `--bike n` picks another (0-4).

## What it prints

- **Header**: length to the finish, total drop, mean grade, steepest 5 m and 20 m, share of the
  length in each grade band, build time and triangles (terrain, trail ribbon, far terrain, scenery).
- **RIDES**: four reference rides start to finish.
  - `rolling`: no pedalling after the gate, brakes only where a corner or a technical piece needs
    them, never for a jump. This is the speed the trail is built for.
  - `careful`: brakes early for every lip, corner and technical piece (a bronze rider).
  - `clean`: pedals where it can, judges every lip and corner, pumps (a gold rider).
  - `flat out`: throttle held, never brakes. It should slide out of the tight corners and go long
    on the fast jumps: that is the trail working.
- **PROFILE**: grade and each ride's speed by 50 m.
- **JUMPS**: for each lip, its size (lip height above the bottom of its transition, lip angle,
  deck / gap / face, landing length and angle) and design speed and window; the measured sweet spot
  (the lip speeds that land between the knuckle and the end of the landing, found by riding the
  jump at every entry speed from 2 to 21 m/s); and for each ride the lip speed, the flight, and
  where it came down: `short` (cased), `sweet`, `long` (past the landing), or a crash.
- **CORNERS**: every corner found on the centreline (radius, banking, kind, design speed), the
  fastest entry the rider gets round cleanly, and each ride's entry speed against it.
- **TECHNICAL PIECES**: chutes, rock rolls, rock gardens, root lattices, off-camber: each ride's
  speed in and out against the speed the piece was built for.

## Sizing a trail with `fit`

A piece laid with `fit: 'name'` is sized for the rolling speed stored under that name in
`src/world/trailFit.ts` (the builder's `fit` table) instead of the `v` in the script. Lay the trail
with rough `v`s, then:

```sh
node tools/trailcheck/run.mjs --fit <trail id>
```

rides the whole built world with the `rolling` rider, reads the speed at each named piece (the lip
speed for a jump, the entry speed otherwise; the mean when several pieces share a name, as a rhythm
section does), rebuilds, and repeats until nothing moves by more than 0.15 m/s. Re-run it whenever
the physics or the trail script changes, then run the full report to check.

## The piece API (`src/world/Trail.ts`, maths in `src/world/TrailDesign.ts`)

Grades are rise per metre (negative is downhill), turns in degrees (+ is left), speeds in m/s,
lengths in metres. A jump's `v` is the speed **at the lip** (the middle of the sweet spot) and
`window` the width of the sweet spot (green 3.5-4, blue 3, black 1.5-2.5). Every speed-designed
piece records `designSpeed` and `speedWindow` on its `TrailFeature` (jumps also `knuckleAt`,
`landEndAt` and the solved `geom`), and Easy's speed trim reads them. `t.last` is the piece just
laid (for placing a bell over it). The speed-designed pieces bring their own ground: a jump's
landing falls below the line of the incoming grade, so a piece loses more height than a plain
segment of the same length.

| Piece | Example | Notes |
| --- | --- | --- |
| Tabletop | `t.tabletop({ fit: 'first', v: 9, lip: 20, window: 4, grade: -0.1 })` | Deck as long as the slowest rider in the window flies; rolls at any speed. |
| Gap (double) | `t.gap({ v: 11, lip: 26, window: 2, chicken: 'right' })` | Real knuckle; cannot be rolled. Give it `chicken` (a filled strip down one edge) or put it in the hard lane of a split. |
| Step-down | `t.stepDown({ fit: 'step', v: 10, lip: 8, step: 0.7, window: 4 })` | Landing `step` m below the trail line through the lip. Rolls like a table; `open: true` leaves a gap. |
| Step-up | `t.stepUp({ v: 9, lip: 26, step: 0.5, window: 3 })` | Landing above the lip line. Bleeds speed. |
| Hip | `t.hip({ fit: 'hip', v: 9.5, lip: 18, window: 4, turn: -30, width: 6.2 })` | Deck and landing swing `turn` degrees, catch berm on the outside. |
| Drop | `t.drop({ fit: 'bench1', v: 6.5, h: 1.3, window: 4, gradeOut: -0.05 })` | Level run-up, face `h` m, landing slope from the foot of the face long enough for the whole window. Lands about as hard as the face is tall (see notes). |
| Rhythm | `t.rhythm(3, { fit: 'rhythm', v: 9, lip: 15, window: 4, spacing: 3 })` | `count` tables back to back, all sized for one speed. |
| Pump rollers | `t.pumpRollers(4, { fit: 'rollers', v: 9, amp: 0.45, grade: -0.085 })` | Wavelength set so the wheels just stay down over each crest at `v`. |
| Chute | `t.chute(8, { face: -0.5, v: 5.5, gradeOut: -0.05 })` | Loses `drop` m: rolled entry (wheels stay down at `v`), straight face, compression out. |
| Rock roll / slab | `t.slab(6, { face: -0.62, v: 4.5, gradeOut: -0.05, width: 4 })` | Bare rock, domed top, hard compression at the foot. |
| Rock garden | `t.rockGarden(26, { amp: 0.26, safe: 'left', v: 6.5, grade: -0.14, width: 4.4 })` | Straight line fast and rough, a smoother line weaves down the `safe` side. |
| Root lattice | `t.rootLattice(18, { amp: 0.12, v: 6.5, grade: -0.14 })` | Two sets of roots on opposite diagonals. |
| Off-camber | `t.offCamber(30, { tilt: 10, low: 'left', v: 6, grade: -0.11 })` | Tread tilts toward `low`; nothing but the tyres holds the bike. |
| Berm | `t.berm(140, 12, { v: 9.5, grade: -0.06 })` | Banked for `v` on that radius (80 % of the no-grip angle on the riding line, at most 40°). |
| Flat corner | `t.flatCorner(55, 9, { v: 6, grade: -0.09 })` | Unbanked on purpose: brake first. `v` is recorded for hints and Easy's trim. |
| Switchback | `t.switchback(-140, { radius: 6.5, v: 4.5, grade: -0.08, width: 5.2 })` | Flat hairpin. Give it a wide apex (about 5 m) and a flatter run-in. |
| Hillside | `hill: true` (or `{ relief: 7, crags: 1, valley: 26 }`) on the `ZoneDesign` | The ground becomes one hillside the trail is benched into (bank above, fall-away below, spurs, gullies, outcrops, a valley below). Off by default: older trails are unchanged. |

The older pieces (`table`, `double`, `ledge`, `rocks`, `roots`, `mud`, `log`, `mound`, `bridge`,
`woodKicker`, `rollers`) still build exactly as before and are used by the other seven trails and
the trail generator. They have no design speed.

### Notes for building trails

- Grades: flow 8-12 % with 12-18 % run-ins; technical 15-25 % with 40-70 % pitches and benches.
  A never-pedalling rider stops on anything flatter than about 5 %: keep run-outs from slow
  corners at 7 % or more.
- Lip angles: steeper on slow jumps, flatter on fast ones. Past about 26° at 12 m/s or 22° at
  14 m/s the transition gets taller than 2.5 m (`geom.faceH`).
- Landings at the design speed land like a 0.5-1 m drop to flat on green jumps, up to 1.7 m on
  fast ones: the landing angle is limited by how much height each jump may lose (`sink`, default
  0.4 m below the grade line). More `sink` gives softer landings and more speed out of every jump.
- Drops land about as hard as the face is tall (0.85-0.95 of it at these speeds): a steeper
  landing barely helps because the rider keeps falling alongside it. A softer drop needs a built-up
  landing ramp with its knuckle partway down (not built yet).
- Do not put a hairpin straight after a drop on a steep trail: the drop lands fast. Land onto a
  bench first.
- No two pieces of the same kind in a row except a rhythm section; `tests/trailkit` checks this
  for the showcase trails.
