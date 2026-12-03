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

## Multiplayer

Race up to eight friends live, on desktop or phone.

- **Host:** Multiplayer → enter your rider name → **Create room**. You get a five-character room
  code (no 0, O, 1 or I). **Copy link** (or **Share link** on a phone) sends an invite.
- **Join:** type the code in Multiplayer → **Join**, or open an invite link (`…/?room=K7MQX`).
  A link drops you at a one-tap Join screen.
- **Lobby:** the host picks the trail and starts the race; everyone else taps **Ready**. The host can
  start before everyone is ready, or alone to try a trail. The Garage is open between races.
- **Race:** everyone lines up together, counts down from 3 and rides their own bike. Riders pass
  straight through each other. Live standings and the other riders' positions on the progress bar
  are shown while you ride. When the first rider finishes, the race closes after a short countdown.
- **Pause** doesn't stop the race clock. From it you can **Retire to lobby** or **Leave room**.
- **Results** show place, time, gap to the winner and score. Riders who didn't finish are marked
  DNF, and riders who left or retired are flagged. The host chooses **Race again** or
  **Back to lobby**.
- If you join while a race is running, you see the live standings and ride the next race.
- **Same network, public site:** everyone opens the normal link and shares a room code. Browsers
  connect directly to each other; the internet is only used to find each other.
- **Same network, no internet:** run `npm run build && npm run lan` on one computer and open the
  address it prints on every device. See [`relay/README.md`](relay/README.md). Phones should use
  this route.
- `npm run test:net` runs the room-logic tests; `tests/e2e/multiplayer.mjs` races two real pages.

## How it works

- **`src/world/Trail.ts`** — trails are written as short scripts (segments with a grade and a turn,
  plus sculpted features: rollers, tabletops, gaps, drops, rock gardens). The result is an analytic
  height function, so what you see and what the physics rides on are the same surface.
- **`src/world/Terrain.ts`** — the hillside is fitted around the trail, meshed as a jittered triangle
  grid, with a finer ribbon mesh carrying the tread, berms and jumps.
- **`src/physics/BikePhysics.ts`** — speed lives along the surface; the chassis is a sprung mass, so
  lips, crests and drops launch the bike without scripted triggers. Pitch is an inverted pendulum
  about whichever wheel is on the ground, which makes manuals and stoppies a balance game.
- **`src/bike/`** — the bike is built from its spec; the rider is an IK puppet.
- **`src/world/Zones.ts`**, **`ZonesExtra.ts`** — the trail scripts. **`src/world/Themes.ts`** — palettes, light, scenery.
