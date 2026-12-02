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
