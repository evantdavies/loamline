# Loamline

A first-person, physics-driven mountain bike game for the browser. Nine trails, five bikes, low-poly
flat-shaded worlds. TypeScript + Vite + Three.js, no assets — every mesh, sound and trail is generated
in code.

**Play:** https://evantdavies.github.io/loamline/

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

## Trails

| Trail | What it is |
| --- | --- |
| **Honey Run** | Golden-hour meadow flow trail. Logs to hop, rollers to pump, small tabletops, one drop. |
| **Red Mesa** | Desert jump line at sunset: tabletops, gap jumps, a step-down. |
| **Mossback** | Tight forest singletrack: roots, rock gardens, mud, timber ladder bridges. |
| **Tinderbox** | Fast autumn flow: rhythm rollers, linked berms, a river bridge. |
| **Headland** | Cliff-top coastal trail above the sea. |
| **Slate Works** | Quarry freeride: big drops, a scaffold kicker, 13 hidden cowbells. |
| **Night Shift** | A lantern-lit jump park under a full moon, with a lamp on the bars. |
| **Whiteout** | A snowbound forest descent. |
| **First Light** | A kilometre of alpine ridge at dawn. Everything at once, faster. |

Each trail has bronze / silver / gold times, split times against your personal best, and a task list.

**Line choice.** Every trail opens into two lanes at least once: a signed hard line (a gap, a drop, a
timber skinny, the inside line through the rocks) beside a safe way round. The hard line is faster or
scores more, and riding it cleanly pays a bonus.

**More trails.** The trail select screen also has a **Trail of the day** (the same trail for everyone,
new at 00:00 UTC, with a day streak), **Random trail** (pick length, difficulty, style and scenery;
every trail has a short code to share) and a **Trail builder** (stack pieces, test-ride, copy a link).
A trail link is `…/?trail=<id>`: the id carries the whole trail, so nothing is stored on a server.

**Skills Park** (main menu, and offered on the first-ride briefing) is a wide practice trail that teaches
one move per station: pedal and brake, berm, bunny hop, pump, manual, stoppie, a jump, whip, tabletop,
barspin, no-hander, 360, an optional backflip, then rewind. Miss a move and you are put back to try
again; after three tries you can skip. Learned moves are saved and any station can be replayed from the
list. It keeps no times, ghosts or medals. Tests: `node tests/tutorial/run.mjs`.

## Controls

| | Keyboard | Gamepad |
| --- | --- | --- |
| Pedal / brake | `W` / `S` | RT / LT |
| Steer | `A` `D` | Left stick |
| Lean (carve, whip) | `←` `→` | Right stick ←→ |
| Manual · backflip | `↓` | Right stick ↓ |
| Stoppie (with brake) · frontflip | `↑` | Right stick ↑ |
| Bunny hop (hold, release) | `Space` | A |
| Pump | `Shift` | LB |
| Barspin · tabletop | `F` · `G` | X · B |
| No-hander | `H` | Click a stick |
| 360 spin | `A` + `←` or `D` + `→` in the air | Both sticks the same way |
| Camera | `C` | Y |
| Rewind · restart | `R` · `Backspace` | RB |

Touch controls and tilt steering are available on phones.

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
- **Same network, public site:** everyone opens the normal link and shares a room code. Browsers
  connect directly to each other; the internet is only used to find each other.
- **Same network, no internet:** run `npm run build && npm run lan` on one computer and open the
  address it prints on every device. See [`relay/README.md`](relay/README.md). Phones should use
  this route.
- `npm run test:net` runs the room-logic tests (modes, elimination series, load wait, reactions,
  host changes, hostile peers); `tests/e2e/multiplayer.mjs` races two real pages, including a Trick
  Jam round and a rider joining mid-race to watch.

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
  and best split times are dropped (the best time stays), and an older rival link says so.
- **Times in links are not verified.** Anyone can edit a link, so this is for racing friends, not a
  leaderboard.
- The run sits in the `#g=` part of the address, which browsers never send to a web server. If a
  page address has several things, a `?room=` invite wins, then a ghost, then a `?trail=`.
- `npm run test:ghost` runs the link codec, fuzz and storage tests.

## How it works

- **`src/world/Trail.ts`** — trails are written as short scripts (segments with a grade and a turn,
  plus sculpted features: rollers, tabletops, gaps, drops, rock gardens). The result is an analytic
  height function, so what you see and what the physics rides on are the same surface.
  `split()` opens the trail into two lanes round a planted island: a signed hard line (gap, drop,
  skinny, rock line) beside a safer one. Ride the hard line cleanly for a bonus.
- **`src/world/Terrain.ts`** — the hillside is fitted around the trail, meshed as a jittered triangle
  grid, with a finer ribbon mesh carrying the tread, berms and jumps.
- **`src/physics/BikePhysics.ts`** — speed lives along the surface; the chassis is a sprung mass, so
  lips, crests and drops launch the bike without scripted triggers. Pitch is an inverted pendulum
  about whichever wheel is on the ground, which makes manuals and stoppies a balance game.
- **`src/bike/`** — the bike is built from its spec; the rider is an IK puppet.
- **`src/world/Zones.ts`**, **`ZonesExtra.ts`** — the trail scripts. **`src/world/Themes.ts`** — palettes, light, scenery.
- **`src/audio/`** — all sound is synthesised. `SoundEngine.ts` plays the effects; `Music.ts` drives a
  generated soundtrack (one style per trail theme, seeded by the trail id) that builds with speed,
  opens up in the air, stumbles on a crash and resolves at the finish. Music Volume in Settings;
  0 turns it off entirely. `node tests/music/render.mjs` renders and measures it offline.
