# Loamline

A first-person, physics-driven mountain bike game for the browser. Nine trails, five bikes, low-poly
flat-shaded worlds. TypeScript + Vite + Three.js — every mesh and trail is generated in code; the
sound effects are a small set of generated recordings (see [Sound](#sound)).

Speed comes from the hill, as on a real bike: the trails are steep, and every jump, berm and set of
rollers is built for the speed a rider carries into it off the brakes. See [Speed and the hill](#speed-and-the-hill).

**Play:** https://evantdavies.github.io/loamline/

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

## Trails

All nine were rebuilt for the realism overhaul: each is benched into a real hillside and drops 80 to
200 m from top to bottom.

| Trail | What it is |
| --- | --- |
| **Honey Run** | Green meadow flow trail zig-zagging down a hillside: logs to hop, rollers to pump, linked berms, small tables, a step-down and a hip. |
| **Red Mesa** | Machine-built desert jump line: medium tables, a step-down, a hip off a berm and a gap with a chicken line, linked by big berms. |
| **Mossback** | Narrow singletrack benched into old-growth forest, trunks and ferns at your shoulder: webs of wet roots, mossy rock gardens with a straight line and a clean one, braking bumps into tight flat corners, rutted switchbacks, off-camber traverses, short chutes. |
| **Tinderbox** | The fastest trail: long sweeping berms through autumn woods, fast tables, pump rollers and a big step-down. Carrying speed, and controlling it, is the challenge. |
| **Headland** | Cliff-top flow above the sea: exposed traverses, linked berms, rock-ledge drops and a fast final straight. The wind matters here. |
| **Slate Works** | Narrow technical singletrack benched into an old quarry face: slate rock gardens with a clean line through the blocks, birch roots, braking bumps into two hairpins, a long chute, a rock roll, an off-camber ledge walk, 13 hidden cowbells. |
| **Night Shift** | A lantern-lit jump park with the biggest jumps in the game: large tables and gaps, a step-up, a rhythm section, a lamp on the bars. |
| **Whiteout** | Technical singletrack in a snowbound forest: a packed line benched into a steep slope, frozen rock gardens and fir roots with a clean line through each, steep chutes and rock rolls, wooden drops, braking bumps into tight corners and two switchbacks, and benches to recover on. |
| **First Light** | The finale: the longest and hardest descent, along an alpine ridge at dawn. Fast ridge running, then a narrow line cut into the mountain: scree chutes and a scree fan, rutted hairpins with rock steps between them, big slabs, granite steps, drops and a big jump near the bottom. |

Each trail has bronze / silver / gold times, split times against your personal best, and a task list.

**Line choice.** Every trail opens into two lanes at least once: a signed hard line (a gap, a drop, a
timber skinny, the inside line through the rocks) beside a safe way round. The hard line is faster or
scores more, and riding it cleanly pays a bonus.

**More trails.** The trail select screen also has a **Trail of the day** (the same trail for everyone,
new at 00:00 UTC, with a day streak), **Random trail** (pick length, difficulty, style and scenery;
every trail has a short code to share) and a **Trail builder** (stack pieces, test-ride, copy a link).
A trail link is `…/?trail=<id>`: the id carries the whole trail, so nothing is stored on a server.
Generated trails are built like the hand-made ones: benched into a hillside, at real grades, with
every jump, berm and roller sized for the speed a rider rolls into it (the generator works that speed
out as it lays the trail, so a trail can be built from its id on any device). Harder trails get
bigger jumps with steeper run-ins, gaps (with a filled-in strip down one side to roll), step-downs
and, on technical trails, steep chutes. Ids made now start `gen:2`. A link from before the overhaul
(`gen:1…`) still opens exactly the trail it always did, with a one-line note on its card that it was
made for the old physics. Tests: `node tests/trailgen/run.mjs`; rides of many generated trails with
the reference riders: `node tools/sim/run.mjs tests/trailgen/gen2-ride.ts --seeds 4`.

**Skills Park** (main menu, and offered on the first-ride briefing) is a wide practice trail that teaches
one move per station: pedal and brake, berm, bunny hop, pump, manual, stoppie, a jump, whip, tabletop,
barspin, no-hander, 360, an optional backflip, then rewind. Miss a move and you are put back to try
again; after three tries you can skip. Learned moves are saved and any station can be replayed from the
list. It keeps no times, ghosts or medals. Tests: `node tests/tutorial/run.mjs`.

## Course map

A small map of the whole trail sits under the HUD buttons while riding: the part already ridden in
the trail's colour, jumps and drops as thicker beads, checkpoints and the finish as bars, an arrow
for you, a ring for your ghost and dots for a rival or the other riders in a race. Forward runs up
the map (left to right on a phone held sideways), so a left-hand bend bends left. **M** or Settings
turns it off. In a race on a phone held sideways there is no room for it and the markers on the
progress bar stand in. Code: `src/ui/MiniMap.ts`; tests: `npm run test:map`.

## Speed and the hill

- **The hill makes the speed.** Gravity (9.81 m/s²) pulls you down the slope; rolling resistance
  (more on grass and mud, less on timber) and air drag hold you back, so the bike settles at the speed
  the slope gives. Flow trails roll at about 9-13 m/s (30-45 km/h) and faster on open straights;
  technical sections are ridden at 3-8 m/s; a steep chute runs away with you if you let go of the
  brakes. Bikes differ by about a tenth in how fast they roll.
- **Pedalling** gets you going from a standstill and over flat bits, and fades out as you spin out
  at about 8-9 m/s. It is not a way to hold top speed.
- **Brakes** are only as good as the tyres. Grab a full handful on a steep face and you go over the
  bars: shift your hips back, or feather them (a trigger on a pad).
- **Corners have a speed limit.** Berms carry speed; flat and off-camber corners need braking before
  them; go in too hot and the bike slides wide or washes out.
- **Jumps are built for rolling speed.** Roll in off the brakes and you land on the downslope past the
  knuckle: the sweet spot. Drag the brakes and you come up short onto the deck (a gap's floor, if it
  is a gap); pedal in, or ride a faster bike, and you overshoot onto the flat. The sweet spot is a few
  m/s wide: 3-4 on green jumps, narrower on black ones.
- **Whips** are thrown with lean and the bars in the air, build through the first half of the flight
  and come back before you land; how far the bike gets sideways depends on how long you are in the
  air, the bars, and how you set it up on the lip. See [Controls](#controls).
- **Stuck?** Stop in a gap's floor or a hole and stop making progress, and after a few seconds the
  banner says how to rewind (**R**, pad **RB**, the ↺ button on touch). In a solo run you are put back
  up the trail automatically a few seconds later, sooner on Easy. In multiplayer only the hint shows.

## Singletrack

The four technical trails (Slate Works, Mossback, Whiteout and First Light's lower half) are built
from a singletrack kit (`src/world/TrailDetail.ts`, the `techRocks`, `techRoots`, `bench`, `bumps` and
`rut` pieces in `Trail.ts`):

- **Narrow, benched tread.** A worn line 1.5-2.5 m wide cut into the hillside: a cut bank rises a
  metre or so beside it on the uphill side, the ground falls away on the other, with only a narrow
  verge between. Riding the verge costs grip and speed; going over the edge on Expert ends the run.
- **Rocks and roots you hit.** Real, solid rocks (up to 35 cm) and roots (up to 12 cm) on the line.
  Each tyre rolls up them along its own arc. Small rocks chatter; a square block hit with the front
  loaded bites hard and, at speed on Expert, stops the front wheel dead (lift the front, or pick
  another line); an off-centre hit knocks you off line; a root crossed at a shallow angle pushes the
  wheel along it, much more when wet. A bike with more travel and better tyres rides it better.
  Normal softens it; Easy never lets a rock throw you.
- **Line choice.** Every rough section has a clean line that weaves between the rocks (the coaching
  hint says so) and a straighter line through them.
- **Wear.** Braking bumps on the way into the hairpins (they chatter and cost braking grip) and ruts
  through them.
- **A tight corridor.** Wherever the tread is narrow, `src/world/Scenery.ts` brings the woods in:
  trunks a metre or two off the edge (solid: drift off the line and you can clip one), ferns and brush
  over the verge, branches overhead, rock and roots in the cut bank, the odd log alongside, and a
  shaded forest floor. Things passing at arm's length are what make 25 km/h feel fast. The wide flow
  trails keep their open scenery.

## Rider levels

Pick how much help you get: **Easy** (the default), **Normal** or **Expert**. The picker sits at the
top of the trail select screen, with a line on what each level does, and in Settings. A new level
applies from your next start or restart. The hill, the bike, the trail and the flight through the air
are the same at every level; what changes is the margin for error and the help.

- **Expert:** the real thing, no aids. Land on the downslope or crash; ask too much of the tyres and the
  front washes out; a full brake on a steep face throws you over the bars; trees and rocks stop you
  sooner; leave the trail and the run is over.
- **Normal:** real speeds and real jumps, with wider margins: a bad landing costs speed before it
  costs the run, a little more grip, more room off the trail. No aids.
- **Easy:** rider aids on, so a child can finish every trail and it is still the same sport: forgiving
  landings, extra grip, brakes that never throw you, and help with speed. Before a jump it trims your
  speed toward the middle of the sweet spot, it brakes you into corners, and it holds you back on
  steep chutes; the ground beside the trail is forgiving.
- The trail, the gates, the clock and the medal times are the same at every level: judging your speed
  into the jumps costs almost no time, so a medal on Expert is the same time earned the hard way.
- Medal times come from reference rides on the starter bike on Expert: gold is the faster of a clean,
  judged ride; silver about 9 % slower; bronze a careful ride. Coasting on Easy earns silver or bronze.
- On Normal and Expert a landing that was nearly a crash shows **HEAVY LANDING** and costs speed.
  Drops are judged more gently than jumps, because how hard a drop lands does not depend on speed.
- **Records:** each level keeps its own best time, splits, score, medals and ghost on every trail (and
  its own bests in other conditions). A harder level is strictly harder, so a run also counts for
  every easier level: an Expert run can set your Normal and Easy records too. Trail cards, the HUD and
  the finish card show the records of the level you picked; tasks, unlocks and credits work as before.
- The **skills park** always rides Easy. In **multiplayer** the host picks the room's level in the
  lobby and everyone rides it. A **ghost link** carries its level (and condition), and racing a rival
  puts you on the rival's level for that ride; rivals and replays from Normal or Expert are tagged.
- Finish a trail with gold on Easy and the finish card offers Normal once.
- `node tests/difficulty/run.mjs` (or `npm run test:difficulty`) runs the level tests.

## Conditions

Any trail can be ridden in other conditions: **wet** or damp ground, **wind** (breezy or strong, from
any side), **dusk** or **night**, and **haze** or **thick fog**. Standard (the trail as it always was)
is the default everywhere.

- **Wet:** less grip and longer braking; wet roots, rock and timber are far slipperier than wet dirt,
  and mud is deeper. Rain, spray off the tyres and drops on the visor.
- **Wind:** pushes you sideways in the air and stretches or shortens jumps; a headwind slows you on
  the ground, a tailwind speeds you up. Strong on ridges, cliffs and open desert, sheltered in forest.
  Dust, leaves or snow stream across the trail, a windsock stands before every jump, and the HUD
  shows an arrow when it blows hard. Gusts are the same for every rider at the same place and time.
- **Dusk, night, fog:** relit sky and light (the bar lamp comes on at night); fog pulls the view in,
  never closer than about 150 m.
- **Where:** a **Conditions** picker on every trail card (Custom… sets each part), a Conditions
  option for random trails (standard / random / pick), and the **trail of the day** has its own
  condition from the date, shown on its card. In multiplayer the host picks it with the trail.
  A ghost link carries the condition it was ridden in and opens in it.
- **Records:** best times, medals, splits, ghosts and tasks belong to a trail's own conditions
  (standard; for the trail of the day, the day's condition) and are never touched by a run in other
  conditions. Those runs keep their own best time per trail and condition (shown on the trail card
  and the finish card) and pay a weather bonus.
- `node tests/conditions/run.mjs` runs the unit tests; `node tests/conditions/completable.mjs
  --builtin --gen 60` rides every trail in every physics condition with the game's own autopilot
  (`src/engine/Autopilot.ts`) and the engine's rewind and stuck rules, and fails if any ride does not
  finish on its own (on Easy, the default level; `--level normal|expert` rides another);
  `tests/conditions/e2e.mjs <url>` drives it in a browser.

## Controls

| | Keyboard (default keys) | Gamepad |
| --- | --- | --- |
| Pedal / brake | `W` / `S` | RT / LT |
| Steer (in the air: the bars) | `A` `D` | Left stick |
| Lean (carve; in the air: whip) | `←` `→` (or `J` `L`) | Right stick ←→ |
| Manual · backflip | `↓` (or `K`) | Right stick ↓ |
| Stoppie (with brake) · frontflip | `↑` (or `I`) | Right stick ↑ |
| Bunny hop (hold, release) | `Space` | A |
| Pump | `Shift` | LB |
| 360 spin (in the air) | `Shift` + `←` or `→` | LB + right stick ←→ |
| Barspin · tabletop | `F` · `G` | X · B |
| No-hander | `H` | Click a stick |
| Camera · course map | `C` · `M` | Y |
| Rewind · restart | `R` · `Backspace` | RB |
| Set marker · back to marker | `T` · `Y` | |
| Bell (multiplayer) | `B` | D-pad ↑ |
| Pause | `Esc` or `P` | Start |

**Whips, as a rider does them.** In the air, lean (`←` `→`, right stick) kicks the bike sideways: it
answers within a frame and builds through the first half of the flight. The bars (`A` `D`, left
stick) turned the same way swing it further and quicker; turned against it they bring it back
straighter. Leaning or carving across the lip sets up a bigger one, but a whip thrown in the air is
still a whip. Let go by the top of the jump and the legs bring it back straight for the landing;
hold it too long and you land sideways. Pump plus lean in the air (`Shift` + `←`, LB + right stick)
is a 360; steering and leaning the same way never spins. On touch, the stick sideways in the air is
the whip (bars and hips together); hold PUMP with it for a 360. Code: `src/bike/whipStyle.ts` and the
air-style section of `src/physics/BikePhysics.ts`; tests: `node tests/whips/run.mjs`.

**Your own keys.** Settings → Controls (also **Controls** in the main menu) lists every riding
action with up to two keys each. Pick a slot (click, Enter, pad A or tap), then press a key; Esc
cancels, and the prompt can clear the slot. A key already in use moves to the new action; if that
leaves the other action with no key it takes the old one instead (a swap), and the page says what
happened. Menu keys (Esc, P, Enter, Tab), Ctrl / Alt / ⌘, function keys and other browser keys
cannot be bound. **Reset to defaults** puts the table back. The keys live in the profile
(`settings.keyBindings`, absent for the defaults) and every hint, task line, skills-park card and
the briefing names your keys. The default table is one constant, `DEFAULT_BINDINGS` in
`src/input/bindings.ts`. The pad and touch layouts are fixed.

Touch controls and tilt steering are available on phones.

**Menus on a pad or the keyboard.** Every screen works without a mouse: d-pad, left stick or arrow
keys move between controls, **A** / Enter / Space presses, **B** / Esc goes back (or resumes from
pause), **LB** / **RB** (or Q / E) switch tabs. Left / right change sliders and lists. Text boxes open
an on-screen keyboard on a pad (**X** deletes, **Y** types a space, **B** or Start closes); colour
fields open a swatch palette. A small legend shows the buttons for the current screen. In a run the
pad and keys ride the bike; the press that resumes from pause never also hops. In photo mode the
sticks stay on the camera and the d-pad moves through the panel. Code: `src/ui/FocusNav.ts`; test:
`npm run test:nav` against a served build (`URL=http://127.0.0.1:<port>/`).

## Sound

The bike, the weather and each theme's soundscape are recorded sounds: tyres on every surface (snow on the winter trails), a freehub that clicks at the wheel's real
rate, chain, brakes, skids, landings by surface and how hard, take-off, crash, wind, rain and tyre
spray. Each theme has a bed and its own creatures at random times and places: cows and cowbells on
the meadow, a marmot above the tree line, a woodpecker and creaking trees in the forest, crows in
autumn, a hawk and cicadas on the mesa, machinery and trickling gravel in the quarry, surf and gulls
on the coast, crickets, an owl and a fox at night, ravens in the snow. The synthesized versions play
until the files have loaded, or if they cannot. The musical cues and the bike bell stay synthesized,
in the music's key.

- **Regenerate:** every sound's prompt and settings are in `tools/sfx/sounds.json`.
  `node tools/sfx/generate.mjs --out <folder outside the repo>` makes the raw takes with the
  ElevenLabs sound-effects API (needs `ELEVENLABS_API_KEY` in the environment or `.env`; the game
  itself never calls it; takes already on disk are skipped; the credits
  each one cost go to `<folder>/credits.jsonl`). Choose takes with `pick` (and, for a loop, `region`:
  the steady stretch it is cut from), then `node tools/sfx/build.mjs --raw <folder>` (ffmpeg with
  libmp3lame; `FFMPEG=<path>` if it is not on the PATH) writes one MP3 sprite per set to `public/sfx/`
  and the offset table `src/audio/sfxSprites.ts`.
- **Loops** are crossfaded seamless in the build, then padded in the sprite with their own wrap, so an
  MP3 decoder's start-up delay never reaches the loop region; offsets are whole samples at both 44.1
  and 48 kHz. The freehub is single clicks cut from a take and re-laid as trains at fixed rates, which
  the engine crossfades to follow the wheel.
- **Loading:** the bike set (about 0.8 MB) at the first sound, the weather set with wet conditions, a
  theme's soundscape (about 0.25 MB) with its trail. Nothing waits for them.
- `node tests/audio/run.mjs` decodes every bundle, checks every loop seam as Chrome loops it, and
  renders the engine offline with the recordings and with the synth;
  `URL=<served build> node tests/audio/ride.mjs` rides three trails in the real game.

## Install and offline

Loamline can be installed (Chrome / Edge / Android: **Install** in the main menu; iPhone / iPad:
Safari's Share → Add to Home Screen) and plays solo with no connection after one visit: the menu,
every built-in and generated trail, the garage, settings, replays, photo mode and the builder.
Multiplayer needs a connection and says so. Recorded music is kept after it is first played (up to
48 MB); without it the generated score plays, as before. The bike and weather sounds are precached; a
trail's soundscape is kept once it has been heard (until then, offline, the synthesized one plays). The LAN host serves over plain http, where
no service worker registers.

- **Pieces:** `public/manifest.webmanifest`, icons in `public/icons/` (source
  `tools/icons/loamline-icon.svg`, PNGs from `npm run icons`), the worker `src/pwa/service-worker.js`,
  built into `dist/sw.js` with the precache list by `tools/pwa/swPlugin.ts` (part of `npm run build`),
  page side `src/pwa/pwa.ts`. The build label (`LOAMLINE_BUILD`, default the build time) shows in the
  menu corner.
- **Update sequence:** `index.html` and the manifest are fetched network-first (3.5 s timeout,
  past the HTTP cache), so a normal visit after a deploy loads the new version at once. The browser
  also fetches the new `sw.js` (never from the HTTP cache), which precaches the new build, takes over
  immediately and deletes older caches, keeping the previous one so a tab still open on the old
  version can load its lazy parts. That tab shows a small **Updated · Reload** note in the menu
  (never in a ride or a multiplayer room) and never reloads by itself.
- **Kill switch:** build with `LOAMLINE_SW=off npm run build` and deploy. That `sw.js` deletes
  Loamline's caches and unregisters itself, and the page unregisters any worker it finds. Players
  fall back to plain network loading on their next visit. Deploy a normal build again later.
- `npm run test:pwa` builds three versions and checks installability, offline play, the update and
  the kill switch in headless Chromium.

## Photo mode and clips

- **Photo mode** (pause menu in a solo run, or **Photo** in the replay viewer): the world freezes and
  the camera comes off the bike. Drag to orbit, right- or shift-drag to pan, wheel to zoom (touch:
  one finger orbits, two pan and pinch; pad: sticks, triggers zoom, bumpers scrub). Scrub back
  through the last 15 s of the run (the whole replay in the viewer), set lens, tilt, look, vignette,
  exposure, hide the rider or the controls, add a caption, then **Save PNG** at screen size or 2×
  (or **Share** on a phone). Off during a multiplayer race, which keeps running while paused.
- **Export Clip** (replay viewer): pick up to 20 s and a camera; the section plays in real time and
  is recorded as a silent 16:9 WebM (or MP4 where that is what the browser records).
- **Save Highlight** on the finish card opens the clip exporter on the run's best moment (biggest
  air, biggest combo or a crash).
- `node tests/capture/run.mjs` runs the unit tests; `tests/capture/e2e.mjs` drives it in a browser.

## Multiplayer

Ride with up to eight friends live, on desktop or phone.

- **Host:** Multiplayer → enter your rider name → **Create room**. You get a five-character room
  code (no 0, O, 1 or I). **Copy link** (or **Share link** on a phone) sends an invite.
- **Join:** type the code in Multiplayer → **Join**, or open an invite link (`…/?room=K7MQX`).
  A link drops you at a one-tap Join screen.
- **Lobby:** the host picks the mode and the trail (any of the nine, the **Trail of the day**, or a
  **Random trail**) and starts; everyone else taps **Ready**. The host can start before everyone is
  ready, or alone to try a trail. The Garage is open between races. Quick messages (**Hi!**,
  **Good race**, **Let's ride**) pop up beside your name in the lobby and on the results.
- **Modes:**
  - **Race:** first to the bottom wins.
  - **Trick Jam:** highest trick score wins. Everyone's score is shown live while you ride; the
    round ends when everyone has finished or the close timer runs out. Results rank finishers by
    score (faster time breaks a tie); riders who didn't finish are listed after them.
  - **Elimination:** rounds on the same trail. After each round the slowest rider is out (anyone who
    didn't finish is out instead; riders tied on the slowest time go out together; if nobody
    finished, or everyone tied, nobody is out and the round is run again). The next round starts by
    itself after a short break, until one rider is left. Riders who leave are out. The host can call
    the next round early or end the series.
- **Start:** everyone lines up together. The 3-2-1 waits until every rider's trail has loaded (up to
  about ten seconds for a slow device), then everyone rides their own bike. Riders pass straight
  through each other. Live standings and the other riders' positions on the progress bar are shown.
  When the first rider finishes, the race closes after a short countdown.
- **Bell:** **B** (pad: d-pad up, touch: the bell button) rings your bell. Riders near you hear it
  from your direction and see a bell over your name tag.
- **Watching:** if you join while a race runs, are knocked out of an elimination, retire, or finish
  and tap **Watch the others**, the race plays live with a chase camera on another rider and the
  standings alongside. **←** / **→** (pad: d-pad, touch: tap or the arrows) or a tap on a name
  switches rider. You ride the next race.
- **Pause** doesn't stop the race clock. From it you can **Retire to lobby** or **Leave room**.
- **Results** show place, time (or score), gap to the winner and score. Riders who didn't finish are
  marked DNF, and riders who left or retired are flagged. The host chooses **Race again** or
  **Back to lobby**.
- Everyone needs the same version of the game: a player on an older page is told to reload.
- **Anywhere, public site:** everyone opens the normal link and shares the room code or invite
  link. Rooms run through Loamline's multiplayer server (the relay below, hosted online), which
  works on any network, phones on mobile data included. If the server doesn't answer within a few
  seconds, the room connects browsers directly to each other instead (that can fail on mobile data
  and strict school or office networks), and its invite link sends friends the same way.
  `?net=p2p` forces direct connections. See [`relay/README.md`](relay/README.md#online-server).
- **Same network, no internet:** run `npm run build && npm run lan` on one computer and open the
  address it prints on every device. See [`relay/README.md`](relay/README.md). Phones should use
  this route.
- `npm run test:net` runs the room-logic tests (modes, elimination series, load wait, reactions,
  host changes, hostile peers); `tests/e2e/multiplayer.mjs` races two real pages, including a Trick
  Jam round and a rider joining mid-race to watch.

## Saved data and the overhaul

The realism overhaul changed the physics and rebuilt every trail, so times set before it describe
rides that can no longer happen. The first time you load this version, once:

- **Kept:** credits, bikes, upgrades and paint, settings (rider level included), finished tasks (their
  credits were paid), cowbells found, the first-ride briefing and skills-park progress, your rider
  name, the trail-of-the-day streak and your conditions picks.
- **Reset:** best times, scores, medals and split times on every trail (built-in and generated), the
  records at every level and in every condition, your own ghosts, saved rival ghosts, and saved
  replays of the built-in trails (replays of generated trails are kept: those trails did not change).
- A short notice in the main menu says so the first time, until you tap **Got it**. Nothing is shown
  to a new player. Odd or damaged saved data is repaired, never trusted, and never stops the game
  loading. Code: `src/data/migration.ts`; tests: `npm run test:migration`.

The singletrack rebuild (data epoch 3) rebuilt only Slate Works, Mossback, Whiteout and First Light,
so only their best times, scores, splits and level and condition records are reset; every other
trail keeps its records, and ghosts and replays are left in place (each carries the layout it was
recorded on and is refused on a different one). A player who had records on those trails sees a
one-line notice. Night Shift's medal times were also re-measured (73 / 80 / 84 s) after a fix to the
split signposts; its records stand.

## Ghost links

Your best run on each trail rides beside you as a pale ghost. You can also send a run to a friend
as a link, with no server or account: the whole run is packed into the link itself.

- **Share:** the finish card has **Share this run** (any finished run, not only a best), and each
  trail card has **Share my best**. Phones get the share sheet; desktops copy the link; the link
  is always shown in a box too.
- **Open a link:** a card says who rode which trail in what time, with **Ride** and **Not now**.
  The rival is saved on that trail's card (five per trail, thirty in all, oldest dropped), where you
  can pick which rival to race or remove one. Generated trails work too: the link carries the id.
- **Race:** the rival rides in their own bike and colours, tinted orange with a name tag, beside
  your own ghost. Under the timer you see the live gap, the gap at each split, and at the finish
  "You beat … by …" or "… behind …", with **Send it back**.
- Ghosts are not shown in multiplayer races.
- A ghost only rides on the trail layout it was recorded on. If a trail changes, your old ghost
  and best split times are dropped (the best time stays), and an older rival link says so: a link
  recorded before the trails were rebuilt is refused with a note that the trail has changed since.
- **Times in links are not verified.** Anyone can edit a link, so this is for racing friends, not a
  leaderboard (the [world boards](#world-boards) are).
- The run sits in the `#g=` part of the address, which browsers never send to a web server. If a
  page address has several things, a `?room=` invite wins, then a ghost, then a `?trail=`.
- `npm run test:ghost` runs the link codec, fuzz and storage tests.

## World boards

Every built-in trail and the trail of the day has a world board at each rider level (Easy, Normal and
Expert are separate boards). No time on a board comes from the game: the game sends a record of the
run (the input on every physics step, plus a snapshot of the bike every 2 s), and the server rebuilds
the trail, rides the run again and times it itself.

- **Posting:** a solo finish on a board trail posts by itself. The finish card shows **World #12 of
  340 · new personal best** (or **your best 1:29.41**) and a **World board ›** button. The first
  time, the card asks for a rider name: the made-up "Rider 1234" is never posted, and a name that
  the filter refuses says so before anything is sent (the server checks again).
- **What counts:** solo runs in the trail's own conditions (standard; the trail of the day in the
  day's conditions, for a day either side of its date). Rewinds (**R**, a crash, the stuck rewind)
  only cost time; anything that puts you further down the trail (the stuck rule's carry past a hole,
  the session marker warp) leaves the run off the board, and the card says why. Multiplayer, replays,
  the skills park, random trails and the builder have no board. The time is the simulation's own
  (physics steps from the start gate to the finish), the same time the finish card shows, so a lag
  spike never costs time.
- **Trail cards:** a **World record 1:23.45 · Name** line at the picked level; it opens the board.
  The records are fetched once when the trail list opens, and kept for a minute.
- **The board:** level tabs (LB / RB, Q / E), the top 20 with bike and date, your own row
  highlighted (or added below with your place). **Race** on any entry loads its ghost and starts the
  trail against it, as a ghost link does (the ghost is kept with your rivals on that trail).
- **No connection:** a run that could not be posted (offline, or the server busy or down) waits on
  this device (five at most, the best per board) and posts at the next start, when the connection
  comes back, or after the next finish. **Update the game to post to the world board** means this
  version and the server's differ: reload (a run is kept for an hour in case the server is the one
  catching up).
- **Settings:** **Post my times to the world boards** (on). Your rider name, bike and times are shown
  publicly; nothing else is sent. The player id is a random number made on this device (it is the
  key to your entries), and the server keeps only a hash of it.
- **Where:** the boards are served by the multiplayer server (`relay/lan-host.mjs`, see
  [`relay/README.md`](relay/README.md)). The game finds it from `VITE_RELAY_URL` (`wss://host` →
  `https://host`), or the LAN host's page; with neither, or with `?net=local` / `?net=p2p` (which keep
  the page off the relay), the boards are hidden. Test hook: `localStorage.loamline_lb_base` (a base
  URL, or `off`).
- Code: `src/online/` (API client, pending queue), `src/ui/WorldBoardUI.ts` (finish row, trail cards,
  board panel, setting), `src/verify/` (proofs and the verifier). Tests: `npm run test:online`
  (client and queue, mocked); `node tests/online/e2e.mjs <game url>` (a browser against a fake API:
  post, board, Race, the queue across a reload; `LB_BASE=<url>` runs it against a real server,
  `SHOTS=<dir>` saves screenshots).

## How it works

- **`src/world/Trail.ts`** — trails are written as short scripts (segments with a grade and a turn,
  plus sculpted features). The speed-designed pieces (tabletop, gap, step-down, step-up, hip, drop,
  rhythm, pump rollers, chute, rock roll, rock garden, root lattice, off-camber, berm, flat corner,
  switchback, rocks and roots on the line; maths in `TrailDesign.ts`) are each sized from a speed. The result is an analytic
  height function, so what you see and what the physics rides on are the same surface.
- **`tools/trailcheck/`** — rides a trail in Node with reference riders (`tools/sim/rider.ts`: rolling
  off the brakes, careful, clean, flat out) and reports every jump, corner and technical piece; its
  `--fit` mode sizes a hand-built trail's pieces for the rolling speed it measures. See its README.
- **`src/world/gen/`** — generated trails: `generator2.ts` picks the pieces, `compile2.ts` lays them
  with the trail kit, sizing each from a rolling-speed estimate (`speed2.ts`); the version-1 files
  still build every `gen:1` id exactly as before.
  `split()` opens the trail into two lanes round a planted island: a signed hard line (gap, drop,
  skinny, rock line) beside a safer one. Ride the hard line cleanly for a bonus.
- **`src/world/Terrain.ts`** — the hillside is fitted around the trail, meshed as a jittered triangle
  grid, with a finer ribbon mesh carrying the tread, berms and jumps (and, beside a tight bench, the
  verge, the cut bank and the fall-away).
- **`src/world/TrailDetail.ts`** — rocks and roots on the tread as data: the physics rides on their
  exact shapes (each tyre on a wheel-radius envelope over them) and two merged meshes draw them.
- **`src/physics/BikePhysics.ts`** — speed lives along the surface and comes from the hill: gravity
  along the slope, rolling resistance by surface, air drag set per bike, pedalling that fades out by
  8-9 m/s, brakes and corners limited by tyre grip. The chassis is a sprung mass, so lips, crests
  and drops launch the bike without scripted triggers, and the flight is ballistic. Pitch is an inverted pendulum
  about whichever wheel is on the ground, which makes manuals and stoppies a balance game.
- **`src/bike/`** — the bike is built in code from its spec and a per-bike design (`bikeDesign.ts`:
  angles, tube shapes, suspension layout, tyres), with a four-bar linkage that moves through its
  travel; the rider is an IK puppet. Both come in two detail levels: hero for your own bike,
  standard for other riders and ghosts.
- **`src/world/Zones.ts`**, **`src/world/trails/`** — the trail scripts. **`src/world/Themes.ts`** — palettes, light, scenery.
- **`src/audio/`** — `SoundEngine.ts` plays the effects: the recorded sets (`SfxBank.ts`, soundscapes in
  `Ambience.ts`, see [Sound](#sound)) with a synthesized fallback for each. `Music.ts` drives a
  generated soundtrack (one style per trail theme, seeded by the trail id) that builds with speed,
  opens up in the air, stumbles on a crash and resolves at the finish. Music Volume in Settings;
  0 turns it off entirely. `node tests/music/render.mjs` renders and measures it offline.
  An optional recorded soundtrack (`RecordedMusic.ts`) plays prepared loops from `public/music/`
  with the same adaptation; Settings → Soundtrack picks Auto / Recorded / Generated. To install
  tracks: `node tools/music/prepare.mjs <folder of theme folders of WAVs> --out public/music`
  (MP3 via ffmpeg, `--ffmpeg <path>` if it is not on the PATH; nominal tempos and requested keys in
  `tools/music/nominal.json`; prompts in `tools/music/suno-prompts.md`). Anything missing falls back
  to the generated score.
