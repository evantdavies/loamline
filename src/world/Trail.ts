import { SurfaceType } from '../types';
import { clamp, lerp, makeRng, smoothstep, valueNoise } from './noise';
import { bermHeightFor, bermSlopeAtLine, designJump, designSteep, JumpGeom, JumpOpts, JumpShape, rollerWavelength } from './TrailDesign';
import { DetailRootSeg, makeRock, RockSpec, RootSpec, TrailDetail } from './TrailDetail';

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
 *
 * SINGLETRACK
 * -----------
 *   t.seg(30, { width: 1.6, bench: 0.3, sideSlope: -0.4 });   // narrow tread benched into the hill
 *   t.techRocks(24, { v: 5, size: [0.18, 0.3], width: 2.2 }); // solid rocks, a clean line through them
 *   t.techRoots(18, { v: 5, from: 'left', width: 1.8 });      // roots from trees on the left
 *   t.seg(12, { grade: -0.07, bumps: 0.05 });                  // braking bumps into ...
 *   t.switchback(-140, { radius: 6.5, v: 4.5, rut: 0.04 });    // ... a rutted hairpin
 *
 * Rocks and roots are data (`trail.detail`, src/world/TrailDetail.ts) that the physics rides on and the
 * meshes are built from. Every rough piece is in `trail.roughs` with its clean line:
 * `trail.cleanLineAt(s, lane)` (lateral offset, null away from rough pieces) for riders and autopilots,
 * `trail.lineGuide(s, lane)` to steer along it. Bumps and ruts are ground in `heightAt`. See
 * tools/trailcheck/README.md for the piece table and notes for building technical trails.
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
  /** 0..1: how far the ground here is cut as a tight bench (SegOpts.bench); 0 = the classic wide cut. */
  bench: number;
  /** Level verge left beside the tread before the cut bank or the fall-away, metres (where `bench` > 0). */
  verge: number;
  /** Braking bumps on the worn line: crest height, metres (0 = none). */
  bumps: number;
  /** Rut worn into the line: depth, metres (0 = none). */
  rut: number;
}

export type FeatureKind =
  | 'rollers'
  | 'table'
  | 'double'
  | 'ledge'
  | 'rocks'
  | 'roots'
  | 'mud'
  | 'log'
  | 'mound'
  /** Steep dirt pitch (40-70 %), ridden on the brakes. */
  | 'chute'
  /** Rock roll: a steep slab with a rolled-over top and a tight compression at the bottom. */
  | 'slab'
  /** Off-camber traverse: the tread tilts toward the downhill side. */
  | 'camber';

/** Finer description of a piece than its kind, for hints and the trailcheck report. */
export type FeatureStyle =
  | 'tabletop'
  | 'gap'
  | 'stepdown'
  | 'stepup'
  | 'hip'
  | 'drop'
  | 'rhythm'
  | 'pump'
  | 'chute'
  | 'slab'
  | 'garden'
  | 'lattice'
  | 'camber'
  /** `techRocks`: solid rocks on the tread, a clean line through them and a straight rough one. */
  | 'rockline'
  /** `techRoots`: roots across the tread, a clean line crossing them square and thin. */
  | 'rootline';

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
  /** Set by the speed-designed pieces (tabletop, gap, stepDown, chute, ...). */
  style?: FeatureStyle;
  /**
   * Speed the piece is built for, m/s. Jumps: speed AT THE LIP, the middle of the sweet spot.
   * Technical pieces (chute, slab, rock garden, off-camber): the speed to enter at.
   */
  designSpeed?: number;
  /**
   * [min, max] m/s around `designSpeed`. Jumps: slower than min comes up short of the knuckle, faster
   * than max lands beyond the end of the landing. Technical pieces: the comfortable range.
   */
  speedWindow?: [number, number];
  /** Jumps: local distance of the knuckle (start of the landing slope). */
  knuckleAt?: number;
  /** Jumps: local distance where the straight landing slope ends and the run-out begins. */
  landEndAt?: number;
  /** Jumps: the solved geometry (lip angle and height, gap, landing angle and length, ...). */
  geom?: JumpGeom;
  /**
   * Speed-designed pieces describe their surface as a height relative to the START of the piece
   * (d = 0), not relative to the graded base line. `TrailBuilder.build` turns it into `height`.
   */
  profile?: (d: number, lat: number) => number;
  /** Lane pieces with a profile: 0..1 fade toward the island (internal). */
  mask?: (lat: number) => number;
  /** Name under which the trailcheck fit stores this piece's rolling speed (see src/world/trailFit.ts). */
  fitKey?: string;
  /** `techRocks` / `techRoots`: index into `Trail.roughs` (the piece's rocks or roots and its lines). */
  rough?: number;
}

/**
 * A rough piece (`techRocks`, `techRoots`): where it is and the lines through it. Its rocks and roots
 * are in `Trail.detail`.
 */
export interface RoughPiece {
  kind: 'rocks' | 'roots';
  s0: number;
  len: number;
  /** Split lanes only: which lane, and the split's index. */
  lane?: -1 | 1;
  split?: number;
  /** The clean line: lateral offset from the lane centre (the centreline outside splits) at local distance d. */
  clean: (d: number) => number;
  /** The straight, rough line (lateral offset, usually 0): what a rider blasting through takes. */
  straight: number;
  /** Index of the piece in `Trail.feats`. */
  feature: number;
}

/** A clean line seen from where a rider is (`Trail.lineGuide`). */
export interface LineGuide {
  near: number;
  lat: (s: number) => number;
  heading: (s: number) => number;
  curv: (s: number) => number;
}

/** Options for `techRocks`. */
export interface TechRockOpts {
  /** Speed to enter at (m/s, default 5): the clean line's weave is drawn for it. */
  v?: number;
  /** Proud height of the big rocks on the straight line, [min, max] metres (default [0.16, 0.28]). */
  size?: [number, number];
  /** How rocky: 1 (default) about one rock per metre besides the big ones; 0.5 sparse, 2 a boulder field. */
  density?: number;
  /** Where the clean line runs: weaving from side to side between the big rocks (default), or down one side. */
  clean?: LaneSide | 'weave';
  /** Vary the layout without moving the piece. */
  seed?: number;
  /**
   * Lay exactly these rocks instead of the generated layout: local distance `d` and lateral offset `lat`
   * of the centre, proud height `h`; footprint radius `r` (default from h), `square` 0..1 (default 0.8).
   */
  place?: { d: number; lat: number; h: number; r?: number; square?: number; yaw?: number }[];
}

/** Options for `techRoots`. */
export interface TechRootOpts {
  /** Speed to enter at (m/s, default 5). */
  v?: number;
  /** The side the trees stand on (default 'left'): their roots are thickest there and run along the trail; the clean line is on the other side. */
  from?: LaneSide;
  /** Proud height of the roots at their thickest, [min, max] metres (default [0.07, 0.11]). */
  thick?: [number, number];
  /** Roots per metre (default 0.75). */
  density?: number;
  /** A few small stones among the roots (stones per metre, default 0). */
  stones?: number;
  seed?: number;
  /**
   * Lay exactly these roots instead of the generated ones: a straight root through local distance `d`
   * and lateral offset `lat` at its middle, `angle` degrees to the trail (90 = straight across), `len`
   * metres long, standing `thick` metres proud in the middle and buried at both ends.
   */
  place?: { d: number; lat: number; angle: number; len: number; thick: number }[];
}

/** A corner of the built trail: found from the centreline, so every trail has them. */
export interface TrailCorner {
  s0: number;
  s1: number;
  /** Degrees turned, + = left. */
  turn: number;
  /** Radius of the tight middle of the corner, metres. */
  radius: number;
  /** Bank angle on the riding line, degrees (0 for a flat corner; negative if banked the wrong way). */
  bank: number;
  kind: 'berm' | 'flat' | 'switchback';
  /** Speed the corner was built for, if it was laid with `berm` / `flatCorner` / `switchback`. */
  designSpeed?: number;
  /** Name under which the trailcheck fit stores this corner's rolling speed. */
  fitKey?: string;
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
  | 's'
  | 'last'
  | 'seg'
  | 'rollers'
  | 'table'
  | 'double'
  | 'ledge'
  | 'rocks'
  | 'roots'
  | 'mud'
  | 'log'
  | 'mound'
  | 'bridge'
  | 'woodKicker'
  | 'mark'
  | 'tabletop'
  | 'gap'
  | 'stepDown'
  | 'stepUp'
  | 'drop'
  | 'rhythm'
  | 'pumpRollers'
  | 'chute'
  | 'slab'
  | 'rockGarden'
  | 'rootLattice'
  | 'offCamber'
  | 'techRocks'
  | 'techRoots'
>;

/** Options shared by the speed-designed jumps: the design (`JumpOpts`) plus the usual segment options. */
export type JumpPieceOpts = JumpOpts & Omit<SegOpts, 'grade'> & Fit;

/**
 * `fit: 'name'` sizes the piece for the rolling speed the trailcheck fit measured under that name
 * (the builder's `fit` table); the piece's own `v` is only used until the trail has been fitted.
 */
export interface Fit {
  fit?: string;
}

/** Options for `chute` and `slab`. The trail's own grade is the one in force before the piece. */
export interface SteepOpts extends Omit<SegOpts, 'grade'> {
  /** Grade of the face (default -0.5 for a chute, -0.62 for a slab). */
  face?: number;
  /** Speed to enter at, m/s (default 5). Sets the roll-over radius so the wheels stay down. */
  v?: number;
  /** Grade the piece hands back to, if different from the grade before it. */
  gradeOut?: number;
  entryR?: number;
  exitR?: number;
}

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
  /** Corners laid with `berm` / `flatCorner` / `switchback`: the speed they were built for. */
  cornerV?: number;
  cornerKind?: TrailCorner['kind'];
  cornerFit?: string;
  bench: number | false;
  bumps: number;
  rut: number;
}

export interface SegOpts {
  turn?: number; // degrees, + = left
  grade?: number;
  width?: number;
  berm?: number | 'auto';
  sideSlope?: number;
  surface?: SurfaceType;
  /**
   * Bench the trail tightly into the hillside: the number is the level verge (metres) left beside the
   * tread, beyond which a cut bank rises on the uphill side and the ground falls away on the downhill
   * side. For narrow singletrack (`width` 1.4-2.6): `t.seg(30, { width: 1.6, bench: 0.3 })`. Persists
   * like `width` until changed; `false` goes back to the classic wide cut (a level band of half-width
   * + 1.2 m). Off by default, so older trails are unchanged.
   */
  bench?: number | false;
  /**
   * Braking bumps on the worn line through this segment: crest height in metres (0.03-0.06), about a
   * metre apart, growing toward the end of the segment. Lay them on the run-in to a tight corner. Does
   * not persist.
   */
  bumps?: number;
  /** A rut worn into the line through this segment: depth in metres (0.03-0.08). Does not persist. */
  rut?: number;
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

/**
 * Braking bumps: 0..1 at trail distance s and lateral offset lat. Ripples about a metre apart (the
 * spacing wanders between 0.8 and 1.25 m, as real ones do), across the worn line, fading out toward
 * the tread edge.
 */
export function brakeBump(s: number, lat: number, halfW: number): number {
  const phase = s / 0.97 + 0.22 * Math.sin(s * 0.41) + 0.07 * Math.sin(s * 1.9 + 1.3);
  const across = 1 - smoothstep(0.35 * halfW + 0.15, halfW + 0.05, Math.abs(lat));
  return across * (0.5 - 0.5 * Math.cos(2 * Math.PI * phase));
}

/** A rut on the worn line: 1 at the bottom of the trough, with low lips of thrown-out dirt beside it. */
export function rutShape(s: number, lat: number): number {
  const u = Math.abs(lat - 0.08 * Math.sin(s * 0.23));
  if (u < 0.14) return 0.5 + 0.5 * Math.cos((Math.PI * u) / 0.14);
  if (u < 0.32) return -0.22 * Math.sin((Math.PI * (u - 0.14)) / 0.18);
  return 0;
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
  private cur: Required<Omit<SegOpts, 'turn' | 'berm' | 'bumps' | 'rut'>> & { berm: number | 'auto' };
  private start: { x: number; y: number; z: number; heading: number };
  private fit: Record<string, number>;
  /** Rocks and roots of the rough pieces, in trail coordinates until `build`. */
  private rockSpecs: RockSpec[] = [];
  private rootSpecs: RootSpec[] = [];
  private roughs: RoughPiece[] = [];

  /** `fit`: measured rolling speeds by piece name, from src/world/trailFit.ts (see `Fit`). */
  constructor(opts: { x?: number; z?: number; y: number; heading?: number; width?: number; fit?: Record<string, number> }) {
    this.fit = opts.fit ?? {};
    this.start = { x: opts.x ?? 0, z: opts.z ?? 0, y: opts.y, heading: (opts.heading ?? 0) * DEG };
    this.cur = { grade: -0.06, width: opts.width ?? 4.6, berm: 'auto', sideSlope: 0, surface: 'dirt', bench: false };
  }

  /** Distance along the trail where the next segment will start. */
  public get s(): number {
    return this.cursor;
  }

  /** The piece laid most recently (its `geom` has the solved sizes of a jump): for placing things on it. */
  public get last(): TrailFeature | undefined {
    return this.feats[this.feats.length - 1];
  }

  /** Add a segment. Grade / width / sideSlope / surface persist until changed. */
  public seg(len: number, o: SegOpts = {}): this {
    if (o.grade !== undefined) this.cur.grade = o.grade;
    if (o.width !== undefined) this.cur.width = o.width;
    if (o.sideSlope !== undefined) this.cur.sideSlope = o.sideSlope;
    if (o.surface !== undefined) this.cur.surface = o.surface;
    if (o.bench !== undefined) this.cur.bench = o.bench;
    this.segs.push({
      len,
      turn: (o.turn ?? 0) * DEG,
      grade: this.cur.grade,
      width: this.cur.width,
      berm: o.berm ?? 'auto',
      sideSlope: this.cur.sideSlope,
      surface: this.cur.surface,
      bench: this.cur.bench,
      bumps: Math.max(0, o.bumps ?? 0),
      rut: Math.max(0, o.rut ?? 0),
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


  // -------------------------------------------------------------------------------------------
  // Speed-designed pieces. Every one of these is sized from a speed (never by hand): jumps from the
  // speed at the lip, technical pieces from the speed they should be entered at. Get the speed from
  // `node tools/trailcheck/run.mjs <trail>` and feed it back in; see tools/trailcheck/README.md.
  // Their ground falls with them: a jump's landing runs below the line of the incoming grade, so
  // the piece loses more height than a plain segment of the same length (`geom.fall`).
  // -------------------------------------------------------------------------------------------

  /** The speed to size a piece for: the fitted rolling speed if the piece is named and fitted, else `v`. */
  private speedFor(o: { v?: number; fit?: string }, fallback: number): number {
    const f = o.fit !== undefined ? this.fit[o.fit] : undefined;
    return f !== undefined && f > 0 ? f : (o.v ?? fallback);
  }

  /** Lay a piece whose surface is a profile measured from its own start (see `TrailFeature.profile`). */
  private addProfile(
    f: Omit<TrailFeature, 's0' | 'height'> & { profile: (d: number, lat: number) => number },
    fall: number,
    gradeOut: number,
    o: SegOpts & { turnFrom?: number } = {}
  ): this {
    this.feats.push({ ...f, s0: this.cursor, height: () => 0 });
    const turn = o.turn ?? 0;
    const from = turn !== 0 ? clamp(o.turnFrom ?? 0, 0, f.len - 1) : 0;
    // The ground under the piece is one even slope from its start to its end.
    const base: SegOpts = { width: o.width, sideSlope: o.sideSlope, surface: o.surface, bench: o.bench, grade: fall / f.len };
    if (from > 0) this.seg(from, { ...base, turn: 0, berm: 0 });
    this.seg(f.len - from, { ...base, turn, berm: o.berm ?? 0 });
    // Back to the grade of the trail, not the average grade of the piece.
    this.cur.grade = gradeOut;
    return this;
  }

  private jump(
    shape: JumpShape,
    kind: FeatureKind,
    style: FeatureStyle,
    label: string,
    o: JumpPieceOpts & { chicken?: LaneSide }
  ): this {
    const geom = designJump(shape, { ...o, v: this.speedFor(o, o.v), grade: o.grade ?? this.cur.grade });
    const hw = (o.width ?? this.cur.width) / 2;
    const chicken = o.chicken;
    const side = chicken === 'left' ? -1 : 1;
    // Chicken line: the outer 1.7 m of the tread on that side is filled in, so it rolls like a table.
    const profile = chicken
      ? (d: number, lat: number): number => geom.profile(d, smoothstep(0, 0.7, side * lat - (hw - 1.7)))
      : (d: number): number => geom.profile(d);
    return this.addProfile(
      {
        kind,
        style,
        len: geom.len,
        profile,
        breaks: geom.breaks,
        lipAt: geom.lipAt,
        peak: geom.lipH,
        label,
        designSpeed: geom.v,
        speedWindow: [geom.vMin, geom.vMax],
        knuckleAt: geom.knuckleAt,
        landEndAt: geom.landEndAt,
        geom,
        fitKey: o.fit,
      },
      geom.fall,
      geom.gradeOut,
      { turn: o.turn, turnFrom: geom.lipAt, berm: o.berm, width: o.width, sideSlope: o.sideSlope, surface: o.surface, bench: o.bench }
    );
  }

  /**
   * Tabletop sized for a lip speed: `t.tabletop({ v: 9.5, lip: 22, window: 4 })`. The deck is as long
   * as the slowest rider in the window flies, the landing is matched to the flight path and runs
   * past where the fastest one comes down. Rolls at any speed.
   */
  public tabletop(o: JumpPieceOpts): this {
    return this.jump('table', 'table', 'tabletop', 'Tabletop', o);
  }

  /**
   * Gap jump (double) with a real knuckle: `t.gap({ v: 11, lip: 28, window: 2 })`. Cannot be rolled:
   * give it `chicken: 'left' | 'right'` (a filled strip down that edge) or put it in the hard lane.
   */
  public gap(o: JumpPieceOpts & { chicken?: LaneSide }): this {
    return this.jump('gap', 'double', 'gap', 'Gap Jump', o);
  }

  /**
   * Step-down: the landing sits `step` metres below the line of the trail through the lip.
   * `t.stepDown({ v: 9, step: 1.4, lip: 12 })` rolls like a table; `open: true` leaves a gap.
   */
  public stepDown(o: JumpPieceOpts & { step: number; open?: boolean; chicken?: LaneSide }): this {
    const step = Math.abs(o.step);
    return o.open
      ? this.jump('gap', 'double', 'stepdown', 'Step-down', { ...o, step })
      : this.jump('table', 'table', 'stepdown', 'Step-down', { ...o, step });
  }

  /** Step-up: the landing sits `step` metres above the line of the trail through the lip. Bleeds speed. */
  public stepUp(o: JumpPieceOpts & { step: number }): this {
    return this.jump('table', 'table', 'stepup', 'Step-up', { ...o, step: -Math.abs(o.step) });
  }

  /**
   * Hip: a table whose deck and landing swing `turn` degrees away from the take-off (+ = left), with
   * a catch berm on the outside of the landing. `t.hip({ v: 9, turn: -35, width: 6 })`.
   */
  public hip(o: JumpPieceOpts & { turn: number }): this {
    return this.jump('table', 'table', 'hip', 'Hip', { ...o, berm: o.berm ?? Math.sign(o.turn) * 1.1 });
  }

  /**
   * Drop with a matched landing: a level run-up, a face `h` metres high, and a landing slope set to
   * the flight path that starts at the foot of the face, so any speed up to the top of the window
   * comes down on it. `t.drop({ v: 7, h: 1.5 })`.
   */
  public drop(o: JumpPieceOpts & { h: number }): this {
    return this.jump('drop', 'ledge', 'drop', 'Drop', o);
  }

  /** Rhythm section: `count` tabletops back to back, `spacing` metres of trail between them. */
  public rhythm(count: number, o: JumpPieceOpts & { spacing?: number }): this {
    for (let i = 0; i < count; i++) {
      this.jump('table', 'table', 'rhythm', 'Rhythm', o);
      if (i < count - 1 && (o.spacing ?? 0) > 0) this.seg(o.spacing ?? 0);
    }
    return this;
  }

  /** Pump rollers spaced for a speed: at `v` the wheels just stay down over each crest. */
  public pumpRollers(count: number, o: SegOpts & Fit & { v: number; amp?: number }): this {
    const amp = o.amp ?? 0.5;
    const v = this.speedFor(o, o.v);
    const at = this.feats.length;
    this.rollers(count, amp, rollerWavelength(v, amp), o);
    const f = this.feats[at];
    f.style = 'pump';
    f.designSpeed = v;
    f.speedWindow = [v * 0.6, v * 1.15];
    f.fitKey = o.fit;
    return this;
  }

  private steep(kind: 'chute' | 'slab', drop: number, o: SteepOpts): this {
    const gIn = this.cur.grade;
    const gOut = o.gradeOut ?? gIn;
    const v = o.v ?? 5;
    const slab = kind === 'slab';
    const g = designSteep(drop, {
      gradeIn: gIn,
      gradeOut: gOut,
      face: o.face ?? (slab ? -0.62 : -0.5),
      v,
      // A rock roll is a dome with a hard compression at its foot; a chute eases in and out.
      entryR: o.entryR ?? (slab ? Math.max(6, v * v * 0.22) : undefined),
      exitR: o.exitR,
      exitLoad: slab ? 2.2 : 1.4,
    });
    const len = g.len;
    return this.addProfile(
      {
        kind,
        style: kind,
        len,
        // A chute is worn into a shallow trough; a slab is a plain tilted face.
        profile: slab ? (d) => g.profile(d) : (d, lat) => g.profile(d) + 0.035 * lat * lat * clamp(Math.min(d / 3, (len - d) / 3), 0, 1),
        breaks: g.breaks,
        surface: slab ? 'rock' : undefined,
        peak: 0,
        label: slab ? 'Rock Roll' : 'Chute',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 2],
      },
      g.fall,
      gOut,
      { turn: o.turn, width: o.width, sideSlope: o.sideSlope, surface: o.surface, berm: o.berm, bench: o.bench }
    );
  }

  /**
   * Steep chute losing `drop` metres: rolled-over entry, straight face (`face`, default -0.5 = 50 %),
   * compression at the bottom. `v` is the speed to enter at. `t.chute(6, { face: -0.55, v: 5 })`.
   */
  public chute(drop: number, o: SteepOpts = {}): this {
    return this.steep('chute', drop, o);
  }

  /** Rock roll / slab losing `drop` metres on bare rock: a domed top and a sharp compression. */
  public slab(drop: number, o: SteepOpts = {}): this {
    return this.steep('slab', drop, o);
  }

  /**
   * Rock garden with real chunk: boulders up to `amp` metres proud. The straight line is the fast
   * one; a smoother line weaves down the `safe` side. `t.rockGarden(24, { amp: 0.28, safe: 'left', v: 6 })`.
   */
  public rockGarden(len: number, o: SegOpts & { amp?: number; safe?: LaneSide; v?: number } = {}): this {
    const amp = o.amp ?? 0.26;
    const side = o.safe === 'left' ? -1 : 1;
    const hw = (o.width ?? this.cur.width) / 2;
    const v = o.v ?? 6;
    return this.addFeature(
      {
        kind: 'rocks',
        style: 'garden',
        len,
        surface: 'rock',
        height: (d, lat, x, z) => {
          const fade = clamp(Math.min(d / 2.5, (len - d) / 2.5), 0, 1);
          // Boulders: rounded humps standing out of packed soil, with rubble between them.
          const hump = smoothstep(0.42, 0.78, valueNoise(x * 0.62 + 3.1, z * 0.62 - 7.7));
          const rubble = valueNoise(x * 1.9 + 9, z * 1.9);
          // The safe line: smaller rock, but it weaves, so it is the slow way through.
          const line = side * hw * 0.5 + 0.55 * Math.sin(d * 0.42);
          const rough = 0.3 + 0.7 * smoothstep(0.5, 1.5, Math.abs(lat - line));
          return fade * rough * amp * (hump * 0.85 + rubble * 0.3 - 0.1);
        },
        breaks: subdivide(0, len, 0.42),
        peak: amp,
        label: 'Rock Garden',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 2.5],
      },
      o
    );
  }

  /** Root lattice: two sets of roots crossing the trail on opposite diagonals. Treacherous when wet. */
  public rootLattice(len: number, o: SegOpts & { amp?: number; v?: number } = {}): this {
    const amp = o.amp ?? 0.12;
    const v = o.v ?? 6;
    return this.addFeature(
      {
        kind: 'roots',
        style: 'lattice',
        len,
        height: (d, lat) => {
          const fade = clamp(Math.min(d / 1.5, (len - d) / 1.5), 0, 1);
          const a = Math.max(0, Math.sin(d * 2.1 + lat * 1.15));
          const b = Math.max(0, Math.sin(d * 1.6 - lat * 1.35 + 1.3));
          const a3 = a * a * a;
          const b3 = b * b * b;
          return fade * amp * Math.max(a3 * a3, 0.8 * b3 * b3);
        },
        breaks: subdivide(0, len, 0.3),
        peak: amp,
        label: 'Root Lattice',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 2.5],
      },
      o
    );
  }

  /**
   * Off-camber traverse: the tread tilts `tilt` degrees toward the `low` side for `len` metres.
   * Nothing holds the bike up but the tyres. `t.offCamber(26, { tilt: 9, low: 'right', v: 6 })`.
   */
  public offCamber(len: number, o: SegOpts & { tilt?: number; low?: LaneSide; v?: number } = {}): this {
    const tan = Math.tan((o.tilt ?? 9) * DEG);
    const sign = o.low === 'left' ? 1 : -1;
    const v = o.v ?? 6;
    const ease = Math.min(5, len / 3);
    return this.addFeature(
      {
        kind: 'camber',
        style: 'camber',
        len,
        height: (d, lat) => sign * lat * tan * smoothstep(0, ease, d) * (1 - smoothstep(len - ease, len, d)),
        breaks: subdivide(0, len, 1.0),
        peak: 0,
        label: 'Off-camber',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 2],
      },
      o
    );
  }

  // -------------------------------------------------------------------------------------------
  // Technical singletrack: solid rocks and roots on the tread (src/world/TrailDetail.ts). Every rough
  // piece has a clean line (`Trail.cleanLineAt`) and a straighter rough one, so line choice matters.
  // -------------------------------------------------------------------------------------------

  /**
   * Solid rocks on the tread, 4-35 cm proud, with two lines through them: a clean line that wanders
   * round the big rocks (only pebbles on it) and a straight line down the middle that runs into them.
   * Hit a big square rock straight with the front wheel loaded and it bites: it costs a lot of speed,
   * and on Expert it can stop the front wheel dead; with the front light (a manual, a hop) it rolls
   * over. `t.techRocks(22, { v: 5, size: [0.18, 0.3], width: 2 })`.
   */
  public techRocks(len: number, o: SegOpts & Fit & TechRockOpts = {}): this {
    const hw = (o.width ?? this.cur.width) / 2;
    const v = this.speedFor(o, o.v ?? 5);
    const s0 = this.cursor;
    const rng = makeRng(Math.round(s0 * 1009 + (o.seed ?? 0) * 7919 + 17));
    const [hMin, hMax] = o.size ?? [0.16, 0.28];
    const density = o.density ?? 1;
    // The clean line weaves on a wavelength that asks about a third of a g of side grip at `v`.
    const lam = Math.max(9, 2.5 * v);
    const k = (2 * Math.PI) / lam;
    const amp = clamp(hw - 0.25, 0.28, 0.75);
    const phase = rng() * Math.PI * 2;
    const sideMode = o.clean === 'left' || o.clean === 'right';
    const sideSign = o.clean === 'left' ? -1 : 1;
    const clean = sideMode
      ? (d: number): number => sideSign * (amp - 0.08) + 0.12 * Math.sin(k * d + phase)
      : (d: number): number => amp * Math.sin(k * d + phase);
    // A tyre on the clean line (give or take a rider's wobble) clears every rock bigger than a pebble.
    const CLEAR = 0.3;
    const rocks: RockSpec[] = [];
    const lineGap = (d: number, lat: number): number => {
      let m = Infinity;
      for (let t = d - 1.2; t <= d + 1.2; t += 0.1) m = Math.min(m, Math.hypot(t - d, clean(clamp(t, 0, len)) - lat));
      return m;
    };
    const free = (d: number, lat: number, r: number): boolean => rocks.every((q) => Math.hypot(q.s - s0 - d, q.lat - lat) >= 0.72 * (q.r + r));
    const add = (d: number, lat: number, h: number, r: number, square: number): void => {
      rocks.push({ s: s0 + d, lat, h, r, yaw: rng() * Math.PI * 2, square, seed: Math.floor(rng() * 1e9) });
    };
    // Big rocks on the straight line, where the clean line has swung away from it.
    const bigAt: number[] = [];
    if (sideMode) {
      for (let d = 1.2 + rng() * 1.5; d < len - 1; d += lam * (0.32 + 0.22 * rng())) bigAt.push(d);
    } else {
      for (let n = -1; n < len / (lam / 2) + 1; n++) {
        const d = (Math.PI / 2 + n * Math.PI - phase) / k;
        if (d > 1 && d < len - 1) bigAt.push(d);
      }
    }
    for (const d0 of bigAt) {
      const tries = 1 + Math.round(density * (1 + rng()));
      for (let i = 0; i <= tries; i++) {
        const d = d0 + (rng() - 0.5) * 1.4;
        if (d < 0.8 || d > len - 0.8) continue;
        const away = Math.sign(clean(d)) || sideSign;
        const lat = -away * (0.02 + 0.14 * rng()) + (i > 0 ? -away * 0.18 * rng() : 0);
        const h = hMin + (hMax - hMin) * rng();
        const r = Math.min(0.08 + h * (0.85 + 0.45 * rng()), lineGap(d, lat) - CLEAR);
        if (r < 0.14 || !free(d, lat, r)) continue;
        add(d, lat, h, r, 0.45 + 0.55 * rng());
        // Smaller blocks broken off it lie round its foot.
        for (let k = 0; k < 3; k++) {
          const a = rng() * Math.PI * 2;
          const dd = d + Math.cos(a) * (r + 0.15 + 0.25 * rng());
          const dl = lat + Math.sin(a) * (r + 0.15 + 0.25 * rng());
          const sh = 0.06 + 0.08 * rng();
          const sr = 0.07 + sh * 1.2;
          if (dd < 0.4 || dd > len - 0.4 || Math.abs(dl) > hw - 0.05 || lineGap(dd, dl) < sr + CLEAR || !free(dd, dl, sr)) continue;
          add(dd, dl, sh, sr, 0.3 + 0.5 * rng());
        }
      }
    }
    // Medium rocks anywhere off the clean line; pebbles anywhere at all (they chatter).
    const scatter = (count: number, hLo: number, hHi: number, clear: number): void => {
      for (let i = 0; i < count; i++) {
        const d = 0.5 + rng() * (len - 1);
        const lat = (rng() * 2 - 1) * (hw - 0.08);
        const h = hLo + (hHi - hLo) * rng();
        const r = 0.07 + h * (0.9 + 0.6 * rng());
        if (clear > 0 && lineGap(d, lat) < r + clear) continue;
        if (!free(d, lat, r)) continue;
        add(d, lat, h, r, 0.2 + 0.6 * rng());
      }
    };
    if (o.place) {
      rocks.length = 0;
      for (const q of o.place) rocks.push({ s: s0 + q.d, lat: q.lat, h: q.h, r: q.r ?? 0.08 + q.h * 1.05, yaw: q.yaw ?? 0, square: q.square ?? 0.8, seed: Math.floor(rng() * 1e9) });
    } else {
      scatter(Math.round(len * 1.3 * density), 0.07, Math.max(0.09, hMin * 0.85), CLEAR);
      scatter(Math.round(len * 1.1 * density), 0.035, 0.06, 0);
      // Bedrock showing through the tread: wide, low, flat-topped slabs, ridden over anywhere.
      for (let i = 0; i < Math.round(len * 0.4 * density); i++) {
        const d = 0.6 + rng() * (len - 1.2);
        const lat = (rng() * 2 - 1) * (hw - 0.15);
        const r = 0.24 + 0.24 * rng();
        if (!free(d, lat, r * 0.8)) continue;
        add(d, lat, 0.035 + 0.035 * rng(), r, 0.95);
      }
    }
    this.rockSpecs.push(...rocks);
    this.roughs.push({ kind: 'rocks', s0, len, clean, straight: 0, feature: this.feats.length });
    return this.addFeature(
      {
        kind: 'rocks',
        style: 'rockline',
        len,
        height: () => 0,
        breaks: [],
        peak: hMax,
        label: 'Rocks',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 1.5],
        fitKey: o.fit,
        rough: this.roughs.length - 1,
      },
      o
    );
  }

  /**
   * Roots across the tread, 4-12 cm proud, from trees standing on the `from` side. Near the trees they
   * are thick and run along the trail at a shallow angle (a tyre crossing them gets pushed along them,
   * far worse when wet); toward the other side they thin out and cross square. The clean line runs
   * down that side. `t.techRoots(18, { v: 5, from: 'left', width: 1.8 })`.
   */
  public techRoots(len: number, o: SegOpts & Fit & TechRootOpts = {}): this {
    const hw = (o.width ?? this.cur.width) / 2;
    const v = this.speedFor(o, o.v ?? 5);
    const s0 = this.cursor;
    const rng = makeRng(Math.round(s0 * 1013 + (o.seed ?? 0) * 7907 + 29));
    const side = o.from === 'right' ? 1 : -1;
    const [tMin, tMax] = o.thick ?? [0.07, 0.11];
    const lam = Math.max(9, 2.5 * v);
    const k = (2 * Math.PI) / lam;
    const phase = rng() * Math.PI * 2;
    const lineLat = -side * clamp(hw * 0.55, 0.28, Math.max(0.28, hw - 0.3));
    const clean = (d: number): number => lineLat + 0.1 * Math.sin(k * d + phase);
    for (const q of o.place ?? []) {
      // A straight root, proudest in the middle and running into the ground at both ends.
      const N = 7;
      const pts: RootSpec['pts'] = [];
      const a = q.angle * DEG;
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1) - 0.5;
        const proud = i === 0 || i === N - 1 ? -0.02 : q.thick * (1 - 1.6 * f * f);
        pts.push({ s: s0 + q.d + f * q.len * Math.cos(a), lat: q.lat + f * q.len * Math.sin(a), r: 0.6 * Math.max(0.03, q.thick) + 0.02, proud });
      }
      this.rootSpecs.push({ pts });
    }
    const count = o.place ? 0 : Math.max(2, Math.round(len * (o.density ?? 0.75)));
    for (let i = 0; i < count; i++) {
      const d0 = ((i + 0.5 + (rng() - 0.5) * 0.6) * len) / count;
      const along = rng() < 0.5 ? 1 : -1;
      const thick = tMin + (tMax - tMin) * rng();
      const latA = side * (hw + 0.35 + 0.45 * rng());
      const latB = -side * hw * (0.55 + 0.75 * rng());
      const a1 = (22 + 14 * rng()) * DEG;
      const a2 = (50 + 20 * rng()) * DEG;
      const N = 6;
      const pts: RootSpec['pts'] = [];
      let d = d0;
      let prevLat = latA;
      for (let q = 0; q < N; q++) {
        const f = q / (N - 1);
        const lat = lerp(latA, latB, f) + (q > 0 && q < N - 1 ? (rng() - 0.5) * 0.12 : 0);
        if (q > 0) d += (along * Math.abs(lat - prevLat)) / Math.tan(lerp(a1, a2, f));
        prevLat = lat;
        // Buried in the bank at the tree's end, proudest at the near edge of the tread, thinning to nothing.
        const proud = q === 0 ? -0.03 : q === N - 1 ? -0.01 : thick * (1 - 0.45 * ((q - 1) / (N - 3)));
        const r = 0.6 * Math.max(0.03, q === 0 ? thick : proud) + 0.02;
        pts.push({ s: s0 + d, lat, r, proud });
      }
      this.rootSpecs.push({ pts });
    }
    // A few loose stones among the roots, off the clean line.
    const stones = Math.round(len * (o.stones ?? 0));
    for (let i = 0; i < stones; i++) {
      const d = 0.5 + rng() * (len - 1);
      const lat = (rng() * 2 - 1) * (hw - 0.1);
      const h = 0.04 + 0.06 * rng();
      const r = 0.08 + h * 1.2;
      if (Math.abs(clean(d) - lat) < r + 0.3) continue;
      this.rockSpecs.push({ s: s0 + d, lat, h, r, yaw: rng() * Math.PI * 2, square: 0.3 * rng(), seed: Math.floor(rng() * 1e9) });
    }
    this.roughs.push({ kind: 'roots', s0, len, clean, straight: 0, feature: this.feats.length });
    return this.addFeature(
      {
        kind: 'roots',
        style: 'rootline',
        len,
        height: () => 0,
        breaks: [],
        peak: tMax,
        label: 'Roots',
        designSpeed: v,
        speedWindow: [Math.max(2, v - 2.5), v + 1.5],
        fitKey: o.fit,
        rough: this.roughs.length - 1,
      },
      o
    );
  }

  private corner(kind: TrailCorner['kind'], turnDeg: number, radius: number, wall: number, v: number | undefined, o: SegOpts & Fit): this {
    this.seg(Math.abs(turnDeg) * DEG * radius, { ...o, turn: turnDeg, berm: Math.sign(turnDeg) * wall });
    const sg = this.segs[this.segs.length - 1];
    sg.cornerV = v;
    sg.cornerKind = kind;
    sg.cornerFit = o.fit;
    return this;
  }

  /**
   * Berm: a corner of `radius` metres whose banking is set for speed `v` (the riding line is banked
   * to 80 % of the angle that needs no grip at all, capped at 40 degrees).
   * `t.berm(140, 11, { v: 9.5 })` turns 140 degrees left.
   */
  public berm(turnDeg: number, radius: number, o: SegOpts & Fit & { v: number }): this {
    const hw = (o.width ?? this.cur.width) / 2;
    const v = this.speedFor(o, o.v);
    return this.corner('berm', turnDeg, radius, Math.min(2.7, bermHeightFor(v, radius, hw)), v, o);
  }

  /** Flat corner, not banked on purpose: brake first. `v` records the speed it is meant to be taken at. */
  public flatCorner(turnDeg: number, radius: number, o: SegOpts & { v?: number } = {}): this {
    return this.corner('flat', turnDeg, radius, 0, o.v, o);
  }

  /** Tight switchback (default radius 5.5 m), flat: a walking-pace corner on a steep hillside. */
  public switchback(turnDeg: number, o: SegOpts & { radius?: number; v?: number } = {}): this {
    return this.corner('switchback', turnDeg, o.radius ?? 5.5, 0, o.v, o);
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
      const b = new TrailBuilder({ y: 0, width: laneW, fit: this.fit });
      b.cur.grade = o.grade ?? this.cur.grade;
      (side < 0 ? o.left : o.right)(b);
      lanes.push({ side, b });
    }
    const core = Math.max(len, lanes[0].b.cursor, lanes[1].b.cursor);
    const s0 = this.cursor;
    const coreStart = s0 + entry;
    let jumpy = false;
    for (const { side, b } of lanes) {
      // Rough pieces in a lane: their rocks, roots and lines move with the lane.
      const roughBase = this.roughs.length;
      for (const rp of b.roughs) this.roughs.push({ ...rp, s0: coreStart + rp.s0, lane: side, split: index });
      for (const r of b.rockSpecs) this.rockSpecs.push({ ...r, s: coreStart + r.s, lat: r.lat + side * c });
      for (const r of b.rootSpecs) this.rootSpecs.push({ pts: r.pts.map((p) => ({ ...p, s: coreStart + p.s, lat: p.lat + side * c })) });
      for (const f of b.feats) {
        if (f.rough !== undefined) this.roughs[roughBase + f.rough].feature = this.feats.length;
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
          ...(f.rough !== undefined ? { rough: roughBase + f.rough } : {}),
          mask: f.profile ? (lat) => (side * lat < ih - 0.5 ? 0 : smoothstep(ih - 0.5, ih + 0.35, side * lat)) : undefined,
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
    // A lane built from speed-designed pieces brings its own ground (a landing falls away below the
    // trail's grade): the shared base follows that lane, the hard one if both have them.
    const hasProfile = (l: { b: TrailBuilder }): boolean => l.b.feats.some((f) => f.profile);
    const lead = lanes.find((l) => (l.side < 0 ? 'left' : 'right') === o.hard && hasProfile(l)) ?? lanes.find(hasProfile);
    if (lead) {
      let used = 0;
      for (const sg of lead.b.segs) {
        this.seg(sg.len, { grade: sg.grade, turn: (turn * sg.len) / total, berm: o.berm });
        used += sg.len;
      }
      if (core - used > 0.01) this.seg(core - used, { grade: g, turn: (turn * (core - used)) / total, berm: o.berm });
    } else {
      this.seg(core, { grade: jumpy ? Math.min(g, -0.075) : g, turn: (turn * core) / total, berm: o.berm });
    }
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
    const benchW = new Float32Array(n + 1);
    const verge = new Float32Array(n + 1);
    const bumps = new Float32Array(n + 1);
    const rut = new Float32Array(n + 1);
    let anyBench = false;
    let anyBumps = false;
    let anyRut = false;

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
      // Tight bench: a classic cut counts as a 1.2 m verge, so the two blend where they meet.
      benchW[i] = sg.bench === false ? 0 : 1;
      verge[i] = sg.bench === false ? 1.2 : Math.max(0.05, sg.bench);
      if (sg.bench !== false) anyBench = true;
      // Braking bumps grow toward the corner at the end of the segment.
      if (sg.bumps > 0) {
        bumps[i] = sg.bumps * smoothstep(0, 0.55, (s - segStart) / sg.len);
        anyBumps = true;
      }
      if (sg.rut > 0) {
        rut[i] = sg.rut;
        anyRut = true;
      }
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
    const benchS = anyBench ? smooth(benchW, 4) : benchW;
    const vergeS = anyBench ? smooth(verge, 4) : verge;
    const bumpsS = anyBumps ? smooth(bumps, 2) : bumps;
    const rutS = anyRut ? smooth(rut, 3) : rut;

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
        bench: benchS[i],
        verge: vergeS[i],
        bumps: bumpsS[i],
        rut: rutS[i],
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

    // Speed-designed pieces: turn each profile (height from the piece's own start) into a height
    // above the built centreline. Grade smoothing at the ends of the piece leaves the centreline a
    // few centimetres off the design; that is taken up as an even tilt along the piece.
    const yAt = (s: number): number => {
      const u = clamp(s / ds, 0, n);
      const i = Math.min(n - 1, Math.floor(u));
      return lerp(pts[i].y, pts[i + 1].y, u - i);
    };
    for (const f of this.feats) {
      const prof = f.profile;
      if (!prof) continue;
      const s0 = f.s0;
      const len = f.len;
      const y0 = yAt(s0);
      const tilt = (yAt(s0 + len) - y0 - prof(len, 0)) / len;
      const latC = f.lat ?? 0;
      const mask = f.mask;
      f.height = (d, lat) => {
        const m = mask ? mask(lat) : 1;
        return m <= 0 ? 0 : m * (prof(d, lat - latC) + tilt * d - (yAt(s0 + d) - y0));
      };
    }

    // Corners laid with berm / flatCorner / switchback carry the speed they were built for.
    const designed: Designed[] = [];
    let at = 0;
    for (const sg of this.segs) {
      if (sg.cornerKind) designed.push({ s0: at, s1: at + sg.len, v: sg.cornerV, kind: sg.cornerKind, fit: sg.cornerFit });
      at += sg.len;
    }

    const trail = new Trail(pts, this.feats, this.markers, ds, this.splits, findCorners(pts, ds, designed));
    if (this.rockSpecs.length || this.rootSpecs.length) {
      // Rocks and roots, from trail coordinates to the world, indexed for the physics and the meshes.
      const rocks = this.rockSpecs.map((r) => {
        const p = trail.poseAt(r.s, r.lat);
        return makeRock(r, p.x, p.z, -p.yaw + r.yaw);
      });
      const roots: DetailRootSeg[] = [];
      this.rootSpecs.forEach((r, root) => {
        for (let q = 0; q + 1 < r.pts.length; q++) {
          const a = r.pts[q];
          const b = r.pts[q + 1];
          const pa = trail.poseAt(a.s, a.lat);
          const pb = trail.poseAt(b.s, b.lat);
          const rad = Math.max(a.r, b.r);
          roots.push({
            kind: 'root',
            root,
            ax: pa.x,
            az: pa.z,
            bx: pb.x,
            bz: pb.z,
            ra: a.r,
            rb: b.r,
            ca: a.proud - a.r,
            cb: b.proud - b.r,
            cx: (pa.x + pb.x) / 2,
            cz: (pa.z + pb.z) / 2,
            bound: Math.hypot(pb.x - pa.x, pb.z - pa.z) / 2 + rad,
          });
        }
      });
      trail.detail = new TrailDetail(rocks, roots);
    }
    trail.roughs = this.roughs;
    return trail;
  }
}

/** Corners of a built centreline: runs tighter than a 45 m radius that turn at least 15 degrees. */
interface Designed {
  s0: number;
  s1: number;
  v?: number;
  kind: TrailCorner['kind'];
  fit?: string;
}

function findCorners(pts: TrailPoint[], ds: number, designed: Designed[]): TrailCorner[] {
  const out: TrailCorner[] = [];
  const K = 1 / 45;
  let i = 0;
  while (i < pts.length) {
    if (Math.abs(pts[i].curv) < K) {
      i++;
      continue;
    }
    const sign = Math.sign(pts[i].curv);
    let j = i;
    let turn = 0;
    let kMax = 0;
    while (j < pts.length && Math.abs(pts[j].curv) >= K && Math.sign(pts[j].curv) === sign) {
      turn += pts[j].curv * ds;
      kMax = Math.max(kMax, Math.abs(pts[j].curv));
      j++;
    }
    if (Math.abs(turn) >= 15 * DEG) {
      // The tight middle of the corner sets its radius and its banking.
      let kSum = 0;
      let slope = 0;
      let cnt = 0;
      for (let k = i; k < j; k++) {
        const p = pts[k];
        if (Math.abs(p.curv) < kMax * 0.7) continue;
        kSum += Math.abs(p.curv);
        slope += bermSlopeAtLine(p.berm, p.halfW) * (Math.sign(p.berm) === sign ? 1 : -1);
        cnt++;
      }
      const radius = cnt / kSum;
      const bank = Math.atan(slope / cnt) / DEG;
      const s0 = pts[i].s;
      const s1 = pts[j - 1].s;
      const mid = (s0 + s1) / 2;
      const d = designed.find((c) => mid >= c.s0 - 2 && mid <= c.s1 + 2);
      const kind: TrailCorner['kind'] = d ? d.kind : bank >= 8 ? 'berm' : radius < 9 && Math.abs(turn) > 110 * DEG ? 'switchback' : 'flat';
      out.push({ s0, s1, turn: turn / DEG, radius, bank, kind, designSpeed: d?.v, fitKey: d?.fit });
    }
    i = j;
  }
  return out;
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
  /** Solid rocks and roots on the tread (`techRocks`, `techRoots`); null on a trail without them. */
  public detail: TrailDetail | null = null;
  /** The rough pieces and the lines through them, in trail order. */
  public roughs: RoughPiece[] = [];
  /** True when any of the trail is cut as a tight bench (SegOpts.bench). */
  public readonly hasBench: boolean;
  /** True when the trail has braking bumps anywhere (SegOpts.bumps). */
  public readonly hasBumps: boolean;

  constructor(
    public readonly pts: TrailPoint[],
    public readonly feats: TrailFeature[],
    public readonly markers: TrailMarker[],
    public readonly ds: number,
    public readonly splits: TrailSplit[] = [],
    /** Every corner of the trail, in order (see `TrailCorner`). */
    public readonly corners: TrailCorner[] = []
  ) {
    this.length = pts[pts.length - 1].s;
    this.hasBench = pts.some((p) => p.bench > 0);
    this.hasBumps = pts.some((p) => p.bumps > 0);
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
    // Wear: braking bumps across the worn line, a rut in it.
    const bump = a.bumps + (b.bumps - a.bumps) * loc.t;
    if (bump > 1e-4) h += bump * brakeBump(loc.s, loc.lat, lerp(a.halfW, b.halfW, loc.t));
    const rut = a.rut + (b.rut - a.rut) * loc.t;
    if (rut > 1e-4) h -= rut * rutShape(loc.s, loc.lat);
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

  /** Surface of the tread. With the world position, a point on one of the trail's rocks is rock. */
  public surfaceAt(loc: TrailLocation, x?: number, z?: number): SurfaceType {
    const a = this.pts[loc.i];
    const si = this.splitIdx[loc.i];
    const sp = si >= 0 ? this.splits[si] : null;
    let ih = 0;
    if (sp) {
      ih = (splitRamp(sp, loc.s) * sp.island) / 2;
      if (ih > 0.45 && Math.abs(loc.lat) < ih - 0.2) return 'grass';
    }
    if (this.detail && x !== undefined && z !== undefined && this.detail.kindAt(x, z) === 'rock') return 'rock';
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

  // ---- technical singletrack -------------------------------------------------------------------

  /**
   * The clean line through a rough piece (`techRocks`, `techRoots`): lateral offset (m, + = rider's
   * right) from the lane centre at s, or null where no rough piece is near. It eases in over the 8 m
   * before the piece, so a rider is lined up for the first rock, and back out over 4 m after it.
   * Pieces inside a split lane count only for a rider in that lane (`lane`, as for `laneLat`).
   * The straight rough line is the piece's `straight` (the middle of the tread).
   */
  public cleanLineAt(s: number, lane: LanePref = 'safe'): number | null {
    const LEAD = 8;
    const TAIL = 4;
    for (const p of this.roughs) {
      if (s < p.s0 - LEAD || s > p.s0 + p.len + TAIL) continue;
      if (!this.inLane(p, lane)) continue;
      let lat = p.clean(clamp(s - p.s0, 0, p.len));
      if (s < p.s0) lat *= smoothstep(p.s0 - LEAD, p.s0 - 1.5, s);
      else if (s > p.s0 + p.len) lat *= 1 - smoothstep(p.s0 + p.len, p.s0 + p.len + TAIL, s);
      return lat;
    }
    return null;
  }

  /**
   * For autopilots threading the clean line (tools/sim/rider.ts, src/engine/Autopilot.ts): null with
   * no rough piece within 8 m of s; otherwise how close it is (`near`, 0..1, easing in over those 8 m)
   * and the line's lateral offset, heading (radians, + = left) and curvature (1/m, + = left) at any s.
   * A wiggly line needs a closer look-ahead and its own bends fed forward.
   */
  public lineGuide(s: number, lane: LanePref = 'safe'): LineGuide | null {
    let gap = Infinity;
    for (const p of this.roughs) gap = Math.min(gap, Math.max(0, p.s0 - 8 - s, s - (p.s0 + p.len + 4)));
    if (!(gap < 8)) return null;
    const lat = (q: number): number => this.cleanLineAt(q, lane) ?? 0;
    // Moving right as the line runs on is turning right (negative yaw).
    const heading = (q: number): number => -Math.atan(lat(q + 0.5) - lat(q - 0.5));
    return { near: 1 - smoothstep(0, 8, gap), lat, heading, curv: (q) => (heading(q + 0.75) - heading(q - 0.75)) / 1.5 };
  }

  /** Does a lane feature (or rough piece) lie in the lane a rider with this preference takes? Main-line ones always do. */
  public inLane(f: { lane?: -1 | 1; split?: number }, lane: LanePref): boolean {
    if (f.lane === undefined) return true;
    const sp = this.splits[f.split ?? 0];
    if (!sp) return true;
    const want = lane === 'hard' ? sp.hard : lane === 'safe' ? (sp.hard === 'left' ? 'right' : 'left') : lane;
    return (want === 'left' ? -1 : 1) === f.lane;
  }

  /** Crest height of the braking bumps at s (0 where there are none). */
  public bumpsAt(s: number): number {
    const f = clamp(s / this.ds, 0, this.pts.length - 1.0001);
    const i = Math.floor(f);
    return lerp(this.pts[i].bumps, this.pts[i + 1].bumps, f - i);
  }

  /** The rough piece covering s (from its start to its end), if any. */
  public roughAt(s: number): RoughPiece | null {
    for (const p of this.roughs) if (s >= p.s0 && s <= p.s0 + p.len) return p;
    return null;
  }

  /** How far the ground at a location is cut as a tight bench (0..1), and the verge left beside the tread there. */
  public benchAt(loc: TrailLocation): { bench: number; verge: number } {
    const a = this.pts[loc.i];
    const b = this.pts[loc.i + 1];
    return { bench: lerp(a.bench, b.bench, loc.t), verge: lerp(a.verge, b.verge, loc.t) };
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
