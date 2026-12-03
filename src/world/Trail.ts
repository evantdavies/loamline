import { SurfaceType } from '../types';
import { clamp, lerp, smoothstep, valueNoise } from './noise';

/**
 * Trails are authored with a small "turtle" builder: straight / curving segments with an explicit
 * grade, plus sculpted dirt features (rollers, tabletops, gap jumps, drops, rock gardens) that are
 * part of the analytic ground height function — so the rendered trail and the physics agree exactly.
 *
 * SPLIT LINES (`TrailBuilder.split`)
 * ----------------------------------
 * A split is a stretch where the trail widens into two lanes either side of a planted island. There
 * is still ONE centreline and one distance `s`, so checkpoints, respawn, the ghost, multiplayer
 * progress and the autopilot keep working: the lanes are lateral bands of a wider corridor.
 *
 *   t.split(36, {
 *     hard: 'left',                       // which lane is the skilled one (required)
 *     left:  (l) => l.seg(6).double(2.2, 7.2).seg(4),   // lane scripts: any feature kind
 *     right: (l) => l.seg(4).rollers(3, 0.45, 9),
 *     names: { left: 'GAP LINE', right: 'ROLLERS' },     // sign text (optional)
 *     laneSurface: { right: 'grass' },    // per-lane tread surface (optional; default = trail's)
 *     island: 2.6,                        // island width in metres (default 2.6)
 *     laneWidth: 3.4,                     // width of each lane (default max(3, trail width * 0.8))
 *     islandStyle: 'rocks',               // 'rocks' | 'logs' | 'trees' | 'tape' planting
 *     entry: 18, exit: 12,                // corridor opening / closing lengths (defaults 18 / 12)
 *     bonus: 300,                         // score for riding the hard lane cleanly (default 300)
 *     grade: -0.08, turn: 30,             // SegOpts for the whole split (turn is spread over it)
 *   });
 *
 * `len` is the length of the core, where the lanes are fully apart; a lane script longer than `len`
 * stretches the core. Lane scripts take a `LaneBuilder` (a subset of TrailBuilder) and lay features
 * from the start of the core: rollers, table, double, ledge, rocks, roots, mud, log (spans the whole
 * lane: the other lane is the way round), mound, bridge (a timber skinny in the lane: set `deck`),
 * woodKicker, seg (plain lane), mark('token', { lat }) (lat relative to the lane centre). Turn /
 * grade / width options inside a lane are ignored: the lanes share the split's base profile.
 * Checkpoints must not go inside a split. Splits should not start within 40 m of the trail start.
 *
 * Queries on the built Trail: `trail.splits`, `trail.splitAt(s)`, `trail.laneAt(s, lat)` (which
 * lane a position is in and which lane is the hard one), `trail.laneLat(s, pref)` (lateral offset of
 * a lane's centre, 0 outside splits — for autopilots / AI), `trail.splitSafeS(s)` (respawn helper).
 */

export interface TrailPoint {
  s: number;
  x: number;
  y: number;
  z: number;
  hx: number; // forward (unit, XZ)
  hz: number;
  rx: number; // rider's right (unit, XZ)
  rz: number;
  grade: number;
  curv: number; // 1/m, positive = turning left
  halfW: number;
  berm: number; // signed height of the banked wall: >0 raises the right edge (left-hand turn)
  sideSlope: number; // hillside tilt across the trail: rise per metre toward the rider's right
  surface: SurfaceType;
  feats: number[];
}

export type FeatureKind = 'rollers' | 'table' | 'double' | 'ledge' | 'rocks' | 'roots' | 'mud' | 'log' | 'mound';

export interface TrailFeature {
  kind: FeatureKind;
  s0: number;
  len: number;
  /** Added height at local distance d (0..len) and lateral offset. */
  height: (d: number, lat: number, x: number, z: number) => number;
  /** Local distances where the profile has a corner — the trail mesh puts vertex rows exactly here. */
  breaks: number[];
  surface?: SurfaceType;
  /** Local distance of the launch lip, if this feature is a jump. */
  lipAt?: number;
  peak: number;
  label: string;
  /** Lane features only: -1 = the left lane of a split, +1 = the right lane. */
  lane?: -1 | 1;
  /** Lane features only: index into `Trail.splits`. */
  split?: number;
  /** Lane features only: lateral offset of the lane centre through the split core. */
  lat?: number;
}

export type LaneSide = 'left' | 'right';
/** Lane preference for autopilots: a side, or whichever side is the hard / safe one. */
export type LanePref = LaneSide | 'hard' | 'safe';

/** A split section: two lanes either side of a planted island, on the one shared centreline. */
export interface TrailSplit {
  index: number;
  /** Where the corridor starts to open. */
  s0: number;
  /** Lanes fully apart from here … */
  coreStart: number;
  /** … to here. */
  coreEnd: number;
  /** Corridor back to the normal trail. */
  end: number;
  island: number;
  laneW: number;
  islandH: number;
  hard: LaneSide;
  names: { left: string; right: string };
  surface: { left?: SurfaceType; right?: SurfaceType };
  islandStyle: 'rocks' | 'logs' | 'trees' | 'tape';
  bonus: number;
}

export interface LaneInfo {
  split: TrailSplit;
  /** 'island' while on the planted strip between the lanes. */
  lane: LaneSide | 'island';
  hard: LaneSide;
  /** True between coreStart and coreEnd. */
  inCore: boolean;
}

export interface SplitOpts extends SegOpts {
  hard: LaneSide;
  left: (lane: LaneBuilder) => void;
  right: (lane: LaneBuilder) => void;
  names?: { left?: string; right?: string };
  laneSurface?: { left?: SurfaceType; right?: SurfaceType };
  island?: number;
  laneWidth?: number;
  islandHeight?: number;
  islandStyle?: TrailSplit['islandStyle'];
  entry?: number;
  exit?: number;
  bonus?: number;
}

/** What a split's lane script can call. Positions are relative to the start of the split core. */
export type LaneBuilder = Pick<
  TrailBuilder,
  's' | 'seg' | 'rollers' | 'table' | 'double' | 'ledge' | 'rocks' | 'roots' | 'mud' | 'log' | 'mound' | 'bridge' | 'woodKicker' | 'mark'
>;

export interface TrailMarker {
  kind: 'checkpoint' | 'finish' | 'log' | 'bridge' | 'token' | 'sign' | 'gate' | 'kicker';
  s: number;
  lat: number;
  up: number;
  label: string;
  data: Record<string, number>;
}

export interface TrailLocation {
  i: number; // segment start index
  t: number; // 0..1 along segment i -> i+1
  s: number;
  lat: number; // signed, + = right of centreline
  dist: number; // distance to centreline
}

interface RawSeg {
  len: number;
  turn: number; // radians over the whole segment, + = left
  grade: number;
  width: number;
  berm: number | 'auto';
  sideSlope: number;
  surface: SurfaceType;
}

export interface SegOpts {
  turn?: number; // degrees, + = left
  grade?: number;
  width?: number;
  berm?: number | 'auto';
  sideSlope?: number;
  surface?: SurfaceType;
}

const DEG = Math.PI / 180;
/** Sagitta compensation for `Trail.laneAim`. */
const LANE_AIM_K = 0.3;

// ---------------------------------------------------------------------------------------------
// Jump profile maths
// ---------------------------------------------------------------------------------------------

/** Concave circular take-off: rises from 0 to h, leaving the lip at `lipDeg` with a smooth park radius. */
function takeoff(h: number, lipDeg: number): { len: number; f: (d: number) => number } {
  const a = lipDeg * DEG;
  const R = Math.max(9.2, h / (1 - Math.cos(a)));
  const effH = Math.min(h, R * (1 - Math.cos(a)));
  const len = Math.sqrt(Math.max(0.01, 2 * R * effH - effH * effH));
  const scale = effH > 1e-4 ? h / effH : 1;
  return {
    len,
    f: (d) => {
      const u = clamp(d, 0, len);
      return (R - Math.sqrt(Math.max(0, R * R - u * u))) * scale;
    },
  };
}

/** Landing: rounded knuckle, long steep transition at `landDeg`, then a plush concave run-out to zero. */
function landing(h: number, landDeg: number): { len: number; f: (d: number) => number; breaks: number[] } {
  const b = landDeg * DEG;
  let Rk = 3.1;
  let Rr = 11.5;
  const arcDrop = (Rk + Rr) * (1 - Math.cos(b));
  let straight = 0;
  if (arcDrop > h) {
    const k = h / arcDrop;
    Rk *= k;
    Rr *= k;
  } else {
    straight = (h - arcDrop) / Math.tan(b);
  }
  const Lk = Rk * Math.sin(b);
  const Lr = Rr * Math.sin(b);
  const len = Lk + straight + Lr;
  const yKnuckleEnd = h - Rk * (1 - Math.cos(b));
  const yStraightEnd = yKnuckleEnd - straight * Math.tan(b);
  return {
    len,
    breaks: [Lk, Lk + straight],
    f: (d) => {
      if (d <= 0) return h;
      if (d < Lk) return h - (Rk - Math.sqrt(Math.max(0, Rk * Rk - d * d)));
      if (d < Lk + straight) return yKnuckleEnd - (d - Lk) * Math.tan(b);
      if (d < len) {
        const u = len - d;
        return Math.min(yStraightEnd, Rr - Math.sqrt(Math.max(0, Rr * Rr - u * u)));
      }
      return 0;
    },
  };
}

/** 0 outside a split, rising to 1 across the opening, 1 through the core, back to 0 at the end. */
export function splitRamp(sp: TrailSplit, s: number): number {
  if (s <= sp.s0 || s >= sp.end) return 0;
  if (s < sp.coreStart) return smoothstep(sp.s0, sp.coreStart, s);
  if (s <= sp.coreEnd) return 1;
  return 1 - smoothstep(sp.coreEnd, sp.end, s);
}

function subdivide(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.ceil((to - from) / step));
  for (let i = 0; i <= n; i++) out.push(from + ((to - from) * i) / n);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------------------------

export class TrailBuilder {
  private segs: RawSeg[] = [];
  private feats: TrailFeature[] = [];
  private markers: TrailMarker[] = [];
  private splits: TrailSplit[] = [];
  private cursor = 0;
  private cur: Required<Omit<SegOpts, 'turn' | 'berm'>> & { berm: number | 'auto' };
  private start: { x: number; y: number; z: number; heading: number };

  constructor(opts: { x?: number; z?: number; y: number; heading?: number; width?: number }) {
    this.start = { x: opts.x ?? 0, z: opts.z ?? 0, y: opts.y, heading: (opts.heading ?? 0) * DEG };
    this.cur = { grade: -0.06, width: opts.width ?? 4.6, berm: 'auto', sideSlope: 0, surface: 'dirt' };
  }

  /** Distance along the trail where the next segment will start. */
  public get s(): number {
    return this.cursor;
  }

  /** Add a segment. Grade / width / sideSlope / surface persist until changed. */
  public seg(len: number, o: SegOpts = {}): this {
    if (o.grade !== undefined) this.cur.grade = o.grade;
    if (o.width !== undefined) this.cur.width = o.width;
    if (o.sideSlope !== undefined) this.cur.sideSlope = o.sideSlope;
    if (o.surface !== undefined) this.cur.surface = o.surface;
    this.segs.push({
      len,
      turn: (o.turn ?? 0) * DEG,
      grade: this.cur.grade,
      width: this.cur.width,
      berm: o.berm ?? 'auto',
      sideSlope: this.cur.sideSlope,
      surface: this.cur.surface,
    });
    this.cursor += len;
    return this;
  }

  private addFeature(f: Omit<TrailFeature, 's0'>, o: SegOpts): this {
    const s0 = this.cursor;
    this.feats.push({ ...f, s0 });
    return this.seg(f.len, { ...o, turn: o.turn ?? 0, berm: o.berm ?? 0 });
  }

  /** Pump rollers. */
  public rollers(count: number, amp: number, wavelength: number, o: SegOpts = {}): this {
    const len = count * wavelength;
    return this.addFeature(
      {
        kind: 'rollers',
        len,
        height: (d) => amp * 0.5 * (1 - Math.cos((2 * Math.PI * d) / wavelength)),
        breaks: subdivide(0, len, wavelength / 10),
        peak: amp,
        label: 'Rollers',
      },
      o
    );
  }

  /**
   * Sculpted bike-park tabletop jump: poppy takeoff lip, dipped saddle deck (safe to roll at slow
   * speed, generous visual air when sent), and a long speed-matched landing transition.
   */
  public table(h: number, o: SegOpts & { lip?: number; land?: number; deck?: number } = {}): this {
    const lipDeg = o.lip ?? 30;
    const up = takeoff(h, lipDeg);
    const deck = o.deck ?? 6.2;
    const landH = h * 0.9;
    const down = landing(landH, o.land ?? 29);
    const len = up.len + deck + down.len;
    const jumpGrade = o.grade !== undefined ? Math.min(o.grade, -0.065) : Math.min(this.cur.grade, -0.07);
    return this.addFeature(
      {
        kind: 'table',
        len,
        height: (d) => {
          if (d < up.len) return up.f(d);
          if (d < up.len + deck) {
            const u = (d - up.len) / deck;
            // Smooth bike-park saddle dip across the table deck: easy to roll, big air clearance!
            const arch = Math.sin(Math.PI * u);
            const base = h + (landH - h) * u;
            return base - h * 0.36 * arch;
          }
          return down.f(d - up.len - deck);
        },
        breaks: [
          ...subdivide(0, up.len, 0.45),
          ...subdivide(up.len, up.len + deck, 0.9),
          ...down.breaks.map((b) => up.len + deck + b),
          ...subdivide(up.len + deck, len, 0.75),
        ],
        lipAt: up.len,
        peak: h,
        label: 'Tabletop',
      },
      { ...o, grade: jumpGrade }
    );
  }

  /**
   * Gap jump: take-off lip, open gap, speed-matched landing mound. `landH` 0 makes it a pure kicker
   * onto the natural trail (use on a downhill grade for step-downs).
   */
  public double(
    h: number,
    gap: number,
    o: SegOpts & { lip?: number; land?: number; landH?: number } = {}
  ): this {
    const up = takeoff(h, o.lip ?? 31);
    const landH = o.landH ?? h * 0.94;
    const backLen = h / Math.tan(66 * DEG);
    const frontLen = landH > 0 ? landH / Math.tan(56 * DEG) : 0;
    const down = landH > 0 ? landing(landH, o.land ?? 30) : { len: 0, f: () => 0, breaks: [] as number[] };
    const g = Math.max(gap, backLen + frontLen + 0.6);
    const knuckle = up.len + g;
    const len = knuckle + down.len + 0.5;
    const jumpGrade = o.grade !== undefined ? Math.min(o.grade, -0.07) : Math.min(this.cur.grade, -0.075);
    return this.addFeature(
      {
        kind: 'double',
        len,
        height: (d) => {
          if (d < up.len) return up.f(d);
          if (d < up.len + backLen) return h * (1 - (d - up.len) / backLen);
          if (d < knuckle - frontLen) return 0;
          if (d < knuckle) return landH * (1 - (knuckle - d) / Math.max(0.001, frontLen));
          return down.f(d - knuckle);
        },
        breaks: [
          ...subdivide(0, up.len, 0.45),
          up.len + 0.02,
          up.len + backLen,
          knuckle - frontLen,
          knuckle,
          ...down.breaks.map((b) => knuckle + b),
          ...subdivide(knuckle, knuckle + down.len, 0.75),
        ],
        lipAt: up.len,
        peak: Math.max(h, landH),
        label: landH > 0 ? 'Gap Jump' : 'Kicker',
      },
      { ...o, grade: jumpGrade }
    );
  }

  /** Step-down drop: the trail builds up into a ledge, then falls away vertically. */
  public ledge(h: number, o: SegOpts & { buildLen?: number; flat?: number } = {}): this {
    const buildLen = o.buildLen ?? 9;
    const flat = o.flat ?? 2.5;
    const edge = buildLen + flat;
    const len = edge + 0.3;
    return this.addFeature(
      {
        kind: 'ledge',
        len,
        height: (d) => {
          if (d < buildLen) {
            const t = d / buildLen;
            return h * t * t * (3 - 2 * t);
          }
          if (d < edge) return h;
          return h * Math.max(0, 1 - (d - edge) / 0.18);
        },
        breaks: [...subdivide(0, buildLen, 1.0), edge, edge + 0.18],
        lipAt: edge,
        peak: h,
        label: 'Drop',
      },
      o
    );
  }

  /** Rock garden: embedded slabs and baby-heads. Fast and loose. */
  public rocks(len: number, amp = 0.16, o: SegOpts = {}): this {
    return this.addFeature(
      {
        kind: 'rocks',
        len,
        surface: 'rock',
        height: (d, _lat, x, z) => {
          const fade = Math.min(1, d / 2, (len - d) / 2);
          const n = valueNoise(x * 0.85, z * 0.85) * 0.65 + valueNoise(x * 2.1 + 9, z * 2.1) * 0.35;
          return Math.max(0, fade) * amp * (n * 2 - 0.55);
        },
        breaks: subdivide(0, len, 0.55),
        peak: amp,
        label: 'Rock Garden',
      },
      o
    );
  }

  /** Root web across the trail. */
  public roots(len: number, amp = 0.09, o: SegOpts = {}): this {
    return this.addFeature(
      {
        kind: 'roots',
        len,
        height: (d, lat) => {
          const fade = Math.min(1, d / 1.5, (len - d) / 1.5);
          const r = Math.max(0, Math.sin(d * 2.4 + lat * 0.55 + Math.sin(lat * 0.9) * 0.8));
          return Math.max(0, fade) * amp * r * r * r * r;
        },
        breaks: subdivide(0, len, 0.33),
        peak: amp,
        label: 'Roots',
      },
      o
    );
  }

  /** Mud bog: slow, slippery, sprays everywhere. */
  public mud(len: number, o: SegOpts = {}): this {
    return this.addFeature(
      {
        kind: 'mud',
        len,
        surface: 'mud',
        height: (d, lat) => {
          const fade = Math.min(1, d / 2.5, (len - d) / 2.5);
          return -0.1 * Math.max(0, fade) * Math.max(0, 1 - (lat * lat) / 9);
        },
        breaks: subdivide(0, len, 1.2),
        peak: 0,
        label: 'Mud',
      },
      o
    );
  }

  /**
   * A log across most of the trail: hop it, or take the go-around on the open side.
   * `height` in metres; `side` is which side is left clear (+1 = rider's right).
   */
  public log(height: number, o: SegOpts & { side?: number } = {}): this {
    const r = height / 2;
    const side = o.side ?? 1;
    const hw = this.cur.width / 2;
    const edge = hw - 1.45; // the log ends here; beyond it is the chicken line
    this.mark('log', { at: r, height, side, edge, label: `${Math.round(height * 100)} cm log` });
    return this.addFeature(
      {
        kind: 'log',
        len: height,
        surface: 'wood',
        height: (d, lat) => {
          const over = lat * side - edge;
          if (over > 0.12) return 0;
          const h = r + Math.sqrt(Math.max(0, r * r - (d - r) * (d - r)));
          return over > -0.12 ? h * (0.5 - over / 0.24) : h;
        },
        breaks: subdivide(0, height, height / 6),
        peak: height,
        label: `${Math.round(height * 100)} cm log`,
      },
      o
    );
  }

  /** Stand-alone dirt landing mound (pair it with a wooden kicker or a natural lip). */
  public mound(h: number, o: SegOpts & { land?: number } = {}): this {
    const frontLen = h / Math.tan(58 * DEG);
    const down = landing(h, o.land ?? 28);
    const len = frontLen + down.len + 0.4;
    return this.addFeature(
      {
        kind: 'mound',
        len,
        height: (d) => (d < frontLen ? (h * d) / frontLen : down.f(d - frontLen)),
        breaks: [frontLen, ...down.breaks.map((b) => frontLen + b), ...subdivide(frontLen, frontLen + down.len, 0.9)],
        peak: h,
        label: 'Landing',
      },
      o
    );
  }

  /** Timber ladder bridge raised `h` above the trail. rampOut 0 = ride off the end. */
  public bridge(len: number, h: number, o: SegOpts & { deck?: number; rampIn?: number; rampOut?: number } = {}): this {
    this.mark('bridge', { at: len / 2, len, h, deckW: o.deck ?? 2.6, rampIn: o.rampIn ?? Math.max(5, h * 5), rampOut: o.rampOut ?? Math.max(5, h * 5) });
    return this.seg(len, { ...o, berm: 0 });
  }

  /** Curved wooden kicker ending at `lip` degrees. */
  public woodKicker(len: number, lip: number, o: SegOpts & { deck?: number } = {}): this {
    this.mark('kicker', { at: len / 2, len, lip, deckW: o.deck ?? 3.4 });
    return this.seg(len, { ...o, berm: 0 });
  }

  /**
   * Split line: the trail opens into two lanes around a planted island for `len` metres (plus the
   * opening and closing). See the notes at the top of this file.
   */
  public split(len: number, o: SplitOpts): this {
    const entry = Math.max(8, o.entry ?? 18);
    const exit = Math.max(6, o.exit ?? 12);
    const island = clamp(o.island ?? 2.6, 1.2, 8);
    const laneW = Math.max(2.4, o.laneWidth ?? Math.max(3, this.cur.width * 0.8), this.cur.width / 2 - island / 2);
    const ih = island / 2;
    const c = ih + laneW / 2;
    const index = this.splits.length;

    // Each lane is scripted on its own throw-away builder, then lifted into the corridor.
    const lanes: { side: -1 | 1; b: TrailBuilder }[] = [];
    for (const side of [-1, 1] as const) {
      const b = new TrailBuilder({ y: 0, width: laneW });
      b.cur.grade = this.cur.grade;
      (side < 0 ? o.left : o.right)(b);
      lanes.push({ side, b });
    }
    const core = Math.max(len, lanes[0].b.cursor, lanes[1].b.cursor);
    const s0 = this.cursor;
    const coreStart = s0 + entry;
    let jumpy = false;
    for (const { side, b } of lanes) {
      for (const f of b.feats) {
        if (f.kind === 'table' || f.kind === 'double') jumpy = true;
        let inner = f.height;
        if (f.kind === 'log') {
          // A lane log spans the whole lane: the other lane is the way round.
          const r = f.peak / 2;
          inner = (d) => r + Math.sqrt(Math.max(0, r * r - (d - r) * (d - r)));
        }
        const fn = inner;
        this.feats.push({
          ...f,
          s0: coreStart + f.s0,
          lane: side,
          split: index,
          lat: side * c,
          height: (d, lat, x, z) => {
            const u = side * lat;
            if (u < ih - 0.5) return 0;
            const m = u >= ih + 0.35 ? 1 : smoothstep(ih - 0.5, ih + 0.35, u);
            return m * fn(d, lat - side * c, x, z);
          },
        });
      }
      for (const m of b.markers) {
        if (m.kind === 'checkpoint' || m.kind === 'finish') continue;
        const mm: TrailMarker = { ...m, data: { ...m.data }, s: coreStart + m.s, lat: m.lat + side * c };
        if (m.kind === 'log') {
          mm.lat = 0;
          mm.data.side = -side;
          mm.data.edge = -ih;
          mm.data.split = index;
        }
        if (m.kind === 'bridge' || m.kind === 'kicker') mm.data.split = index;
        this.markers.push(mm);
      }
    }

    this.splits.push({
      index,
      s0,
      coreStart,
      coreEnd: coreStart + core,
      end: coreStart + core + exit,
      island,
      laneW,
      islandH: o.islandHeight ?? 0.42,
      hard: o.hard,
      names: { left: o.names?.left ?? (o.hard === 'left' ? 'A-LINE' : 'B-LINE'), right: o.names?.right ?? (o.hard === 'right' ? 'A-LINE' : 'B-LINE') },
      surface: { ...(o.laneSurface ?? {}) },
      islandStyle: o.islandStyle ?? 'rocks',
      bonus: o.bonus ?? 300,
    });

    // The shared base profile: opening, core, closing. A turn is spread over the whole split.
    const total = entry + core + exit;
    const turn = o.turn ?? 0;
    const g = o.grade ?? this.cur.grade;
    this.seg(entry, { width: o.width, sideSlope: o.sideSlope, surface: o.surface, grade: g, turn: (turn * entry) / total, berm: o.berm });
    this.seg(core, { grade: jumpy ? Math.min(g, -0.075) : g, turn: (turn * core) / total, berm: o.berm });
    this.seg(exit, { grade: g, turn: (turn * exit) / total, berm: o.berm });
    return this;
  }

  /** Drop a marker at the current distance (checkpoints, hop logs, bridges, collectibles...). */
  public mark(
    kind: TrailMarker['kind'],
    o: { lat?: number; up?: number; label?: string; at?: number } & Record<string, number | string | undefined> = {}
  ): this {
    const data: Record<string, number> = {};
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'number' && k !== 'lat' && k !== 'up' && k !== 'at') data[k] = v;
    }
    this.markers.push({
      kind,
      s: this.cursor + (o.at ?? 0),
      lat: o.lat ?? 0,
      up: o.up ?? 0,
      label: o.label ?? '',
      data,
    });
    return this;
  }

  public checkpoint(label = ''): this {
    return this.mark('checkpoint', { label });
  }

  public finish(): this {
    return this.mark('finish', { label: 'FINISH' });
  }

  public build(): Trail {
    const ds = 1.0;
    const total = this.cursor;
    const n = Math.max(8, Math.round(total / ds));

    const curv = new Float32Array(n + 1);
    const grade = new Float32Array(n + 1);
    const width = new Float32Array(n + 1);
    const bermReq = new Float32Array(n + 1);
    const bermAuto = new Uint8Array(n + 1);
    const side = new Float32Array(n + 1);
    const surf: SurfaceType[] = [];

    let si = 0;
    let segStart = 0;
    for (let i = 0; i <= n; i++) {
      const s = i * ds;
      while (si < this.segs.length - 1 && s >= segStart + this.segs[si].len) {
        segStart += this.segs[si].len;
        si++;
      }
      const sg = this.segs[si];
      curv[i] = sg.turn / sg.len;
      grade[i] = sg.grade;
      width[i] = sg.width;
      side[i] = sg.sideSlope;
      if (sg.berm === 'auto') {
        bermAuto[i] = 1;
      } else {
        bermReq[i] = sg.berm;
      }
      surf.push(sg.surface);
    }

    const smooth = (src: Float32Array, radius: number): Float32Array => {
      const out = new Float32Array(src.length);
      for (let i = 0; i < src.length; i++) {
        let sum = 0;
        let w = 0;
        for (let k = -radius; k <= radius; k++) {
          const j = clamp(i + k, 0, src.length - 1);
          const ww = radius + 1 - Math.abs(k);
          sum += src[j] * ww;
          w += ww;
        }
        out[i] = sum / w;
      }
      return out;
    };

    const curvS = smooth(curv, 3);
    const gradeS = smooth(grade, 5);
    const widthS = smooth(width, 6);
    const sideS = smooth(side, 12);

    // Auto berms: tighter radius -> taller wall on the outside of the turn.
    const bermRaw = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) {
      if (bermAuto[i]) {
        const k = Math.abs(curvS[i]);
        const h = k < 1 / 60 ? 0 : clamp(20 * k - 0.28, 0, 2.1);
        bermRaw[i] = Math.sign(curvS[i]) * h;
      } else {
        bermRaw[i] = bermReq[i];
      }
    }
    const bermS = smooth(bermRaw, 5);

    const pts: TrailPoint[] = [];
    let x = this.start.x;
    let y = this.start.y;
    let z = this.start.z;
    let heading = this.start.heading;
    for (let i = 0; i <= n; i++) {
      const hx = Math.sin(heading);
      const hz = Math.cos(heading);
      pts.push({
        s: i * ds,
        x,
        y,
        z,
        hx,
        hz,
        rx: -hz,
        rz: hx,
        grade: gradeS[i],
        curv: curvS[i],
        halfW: widthS[i] * 0.5,
        berm: bermS[i],
        sideSlope: sideS[i],
        surface: surf[i],
        feats: [],
      });
      // Midpoint integration keeps arcs accurate.
      const hMid = heading + curvS[i] * ds * 0.5;
      x += Math.sin(hMid) * ds;
      z += Math.cos(hMid) * ds;
      y += gradeS[i] * ds;
      heading += curvS[i] * ds;
    }

    this.feats.forEach((f, fi) => {
      const i0 = Math.max(0, Math.floor(f.s0 / ds) - 1);
      const i1 = Math.min(n, Math.ceil((f.s0 + f.len) / ds) + 1);
      for (let i = i0; i <= i1; i++) pts[i].feats.push(fi);
    });

    // Split corridors: widen the tread to two lanes plus the island.
    for (const sp of this.splits) {
      const full = sp.island / 2 + sp.laneW;
      const i0 = Math.max(0, Math.floor(sp.s0 / ds));
      const i1 = Math.min(n, Math.ceil(sp.end / ds));
      for (let i = i0; i <= i1; i++) {
        const r = splitRamp(sp, pts[i].s);
        const base = pts[i].halfW;
        pts[i].halfW = lerp(base, Math.max(base, full), r);
      }
    }

    return new Trail(pts, this.feats, this.markers, ds, this.splits);
  }
}

// ---------------------------------------------------------------------------------------------
// Built trail + spatial queries
// ---------------------------------------------------------------------------------------------

export class Trail {
  public readonly length: number;
  private cell = 10;
  private buckets = new Map<number, number[]>();
  /** Per sample: index of the split whose corridor covers it, or -1. */
  private splitIdx: Int16Array;

  constructor(
    public readonly pts: TrailPoint[],
    public readonly feats: TrailFeature[],
    public readonly markers: TrailMarker[],
    public readonly ds: number,
    public readonly splits: TrailSplit[] = []
  ) {
    this.length = pts[pts.length - 1].s;
    this.splitIdx = new Int16Array(pts.length).fill(-1);
    for (const sp of splits) {
      for (let i = 0; i < pts.length; i++) if (pts[i].s >= sp.s0 - ds && pts[i].s <= sp.end) this.splitIdx[i] = sp.index;
    }
    for (let i = 0; i < pts.length; i++) {
      const key = this.key(Math.floor(pts[i].x / this.cell), Math.floor(pts[i].z / this.cell));
      let arr = this.buckets.get(key);
      if (!arr) {
        arr = [];
        this.buckets.set(key, arr);
      }
      arr.push(i);
    }
  }

  private key(cx: number, cz: number): number {
    return (cx + 4096) * 8192 + (cz + 4096);
  }

  /** Visit every sample index within `radius` cells-worth of (x, z). */
  public forEachNear(x: number, z: number, radius: number, cb: (index: number) => void): void {
    const r = Math.ceil(radius / this.cell);
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        const arr = this.buckets.get(this.key(cx + ox, cz + oz));
        if (!arr) continue;
        for (let k = 0; k < arr.length; k++) cb(arr[k]);
      }
    }
  }

  /** Nearest point on the trail centreline, or null when farther than ~`reach` metres. */
  public locate(x: number, z: number, reach = 20): TrailLocation | null {
    const r = Math.ceil(reach / this.cell);
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    let best = -1;
    let bestD = Infinity;
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        const arr = this.buckets.get(this.key(cx + ox, cz + oz));
        if (!arr) continue;
        for (let k = 0; k < arr.length; k++) {
          const p = this.pts[arr[k]];
          const dx = x - p.x;
          const dz = z - p.z;
          const d = dx * dx + dz * dz;
          if (d < bestD) {
            bestD = d;
            best = arr[k];
          }
        }
      }
    }
    if (best < 0) return null;

    let out: TrailLocation | null = null;
    for (const i of [best - 1, best]) {
      if (i < 0 || i >= this.pts.length - 1) continue;
      const a = this.pts[i];
      const b = this.pts[i + 1];
      const ex = b.x - a.x;
      const ez = b.z - a.z;
      const t = clamp(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez), 0, 1);
      const px = a.x + ex * t;
      const pz = a.z + ez * t;
      const dx = x - px;
      const dz = z - pz;
      const dist = Math.hypot(dx, dz);
      if (!out || dist < out.dist) {
        const rx = lerp(a.rx, b.rx, t);
        const rz = lerp(a.rz, b.rz, t);
        out = { i, t, s: lerp(a.s, b.s, t), lat: dx * rx + dz * rz, dist };
      }
    }
    return out;
  }

  public halfWidthAt(loc: TrailLocation): number {
    return lerp(this.pts[loc.i].halfW, this.pts[loc.i + 1].halfW, loc.t);
  }

  /** Sculpted trail surface height (centreline profile + berm + dirt features). */
  public heightAt(loc: TrailLocation, x: number, z: number): number {
    const a = this.pts[loc.i];
    const b = this.pts[loc.i + 1];
    let h = lerp(a.y, b.y, loc.t);
    const berm = lerp(a.berm, b.berm, loc.t);
    if (Math.abs(berm) > 0.02) {
      const halfW = lerp(a.halfW, b.halfW, loc.t);
      const u = clamp(((loc.lat * Math.sign(berm)) / halfW + 0.35) / 1.35, 0, 1.12);
      h += Math.abs(berm) * u * u;
    }
    const feats = a.feats;
    for (let k = 0; k < feats.length; k++) {
      const f = this.feats[feats[k]];
      const d = loc.s - f.s0;
      if (d < 0 || d > f.len) continue;
      h += f.height(d, loc.lat, x, z);
    }
    const si = this.splitIdx[loc.i];
    if (si >= 0) h += this.islandHeight(this.splits[si], loc.s, loc.lat);
    return h;
  }

  public surfaceAt(loc: TrailLocation): SurfaceType {
    const a = this.pts[loc.i];
    const si = this.splitIdx[loc.i];
    const sp = si >= 0 ? this.splits[si] : null;
    let ih = 0;
    if (sp) {
      ih = (splitRamp(sp, loc.s) * sp.island) / 2;
      if (ih > 0.45 && Math.abs(loc.lat) < ih - 0.2) return 'grass';
    }
    for (let k = 0; k < a.feats.length; k++) {
      const f = this.feats[a.feats[k]];
      if (!f.surface) continue;
      if (f.lane !== undefined && f.lane * loc.lat < ih - 0.1) continue;
      const d = loc.s - f.s0;
      if (d >= 0 && d <= f.len) return f.surface;
    }
    if (sp && splitRamp(sp, loc.s) > 0.3) {
      const ls = sp.surface[loc.lat < 0 ? 'left' : 'right'];
      if (ls) return ls;
    }
    return a.surface;
  }

  // ---- split lines ------------------------------------------------------------------------------

  /** Raised, planted strip between the lanes (0 outside the island). */
  public islandHeight(sp: TrailSplit, s: number, lat: number): number {
    const ih = (splitRamp(sp, s) * sp.island) / 2;
    if (ih < 0.05) return 0;
    const a = Math.abs(lat);
    if (a >= ih + 0.15) return 0;
    return sp.islandH * Math.min(1, ih / 0.9) * (1 - smoothstep(ih - 0.8, ih + 0.15, a));
  }

  /** The split whose corridor covers distance s, if any. */
  public splitAt(s: number): TrailSplit | null {
    for (const sp of this.splits) if (s >= sp.s0 && s <= sp.end) return sp;
    return null;
  }

  /** Corridor shape at s: island half-width, tread half-width and lane-centre offset. */
  public splitGeom(sp: TrailSplit, s: number): { r: number; ih: number; hw: number; c: number } {
    const r = splitRamp(sp, s);
    const ih = (r * sp.island) / 2;
    const hw = this.poseAt(s).halfW;
    return { r, ih, hw, c: (ih + hw) / 2 };
  }

  /** Which lane a position (distance s, lateral offset lat) is in. Null outside splits. */
  public laneAt(s: number, lat: number): LaneInfo | null {
    const sp = this.splitAt(s);
    if (!sp) return null;
    const { ih } = this.splitGeom(sp, s);
    const lane: LaneInfo['lane'] = ih > 0.3 && Math.abs(lat) < ih - 0.1 ? 'island' : lat < 0 ? 'left' : 'right';
    return { split: sp, lane, hard: sp.hard, inCore: s >= sp.coreStart && s <= sp.coreEnd };
  }

  /** Lateral offset of the preferred lane's centre at s (0 outside splits). */
  public laneLat(s: number, pref: LanePref): number {
    const sp = this.splitAt(s);
    if (!sp) return 0;
    const side: LaneSide = pref === 'hard' ? sp.hard : pref === 'safe' ? (sp.hard === 'left' ? 'right' : 'left') : pref;
    return (side === 'left' ? -1 : 1) * this.splitGeom(sp, s).c;
  }

  /**
   * Where an autopilot looking `look` metres ahead should aim, laterally, to hold a lane at `sAhead`.
   * A heading-following autopilot cuts the inside of a bend, so in the outside lane of a curved split
   * the aim point is pushed out by about the chord's sagitta. Equals `laneLat` everywhere else.
   */
  public laneAim(sAhead: number, pref: LanePref, look: number): number {
    const sp = this.splitAt(sAhead);
    if (!sp) return 0;
    const curv = this.pts[clamp(Math.round(sAhead / this.ds), 0, this.pts.length - 1)].curv;
    const lat = this.laneLat(sAhead, pref);
    // Only the outside lane needs it: cutting the inside lane's bend runs onto the verge, not the island.
    if (lat * curv <= 0) return lat;
    return lat + clamp(curv * look * look * LANE_AIM_K, -1.5, 1.5) * splitRamp(sp, sAhead);
  }

  /**
   * Short fingerprint of the trail's layout (length, a sample of the centreline, the splits). Saved
   * ghosts / records made on a different layout of the same trail id can be told apart with it.
   */
  public signature(): string {
    let h = 2166136261;
    const mix = (v: number): void => {
      h = Math.imul(h ^ Math.round(v * 10), 16777619);
    };
    mix(this.length);
    for (let i = 0; i < this.pts.length; i += 25) {
      mix(this.pts[i].x);
      mix(this.pts[i].y);
      mix(this.pts[i].z);
    }
    for (const sp of this.splits) {
      mix(sp.s0);
      mix(sp.end);
    }
    return (h >>> 0).toString(36);
  }

  /** A respawn distance that is not inside (or just before) a split: lat 0 there is the island. */
  public splitSafeS(s: number): number {
    for (const sp of this.splits) if (s > sp.s0 - 10 && s < sp.end + 4) s = Math.max(3, sp.s0 - 12);
    return s;
  }

  /** World pose on the centreline at distance s (optionally offset sideways). */
  public poseAt(s: number, lat = 0): { x: number; y: number; z: number; yaw: number; rx: number; rz: number; halfW: number; i: number } {
    const f = clamp(s / this.ds, 0, this.pts.length - 1.0001);
    const i = Math.floor(f);
    const t = f - i;
    const a = this.pts[i];
    const b = this.pts[i + 1];
    const rx = lerp(a.rx, b.rx, t);
    const rz = lerp(a.rz, b.rz, t);
    return {
      x: lerp(a.x, b.x, t) + rx * lat,
      y: lerp(a.y, b.y, t),
      z: lerp(a.z, b.z, t) + rz * lat,
      yaw: Math.atan2(lerp(a.hx, b.hx, t), lerp(a.hz, b.hz, t)),
      rx,
      rz,
      halfW: lerp(a.halfW, b.halfW, t),
      i,
    };
  }
}
