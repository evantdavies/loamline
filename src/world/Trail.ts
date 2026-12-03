import { SurfaceType } from '../types';
import { clamp, lerp, valueNoise } from './noise';

/**
 * Trails are authored with a small "turtle" builder: straight / curving segments with an explicit
 * grade, plus sculpted dirt features (rollers, tabletops, gap jumps, drops, rock gardens) that are
 * part of the analytic ground height function — so the rendered trail and the physics agree exactly.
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

    return new Trail(pts, this.feats, this.markers, ds);
  }
}

// ---------------------------------------------------------------------------------------------
// Built trail + spatial queries
// ---------------------------------------------------------------------------------------------

export class Trail {
  public readonly length: number;
  private cell = 10;
  private buckets = new Map<number, number[]>();

  constructor(
    public readonly pts: TrailPoint[],
    public readonly feats: TrailFeature[],
    public readonly markers: TrailMarker[],
    public readonly ds: number
  ) {
    this.length = pts[pts.length - 1].s;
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
    return h;
  }

  public surfaceAt(loc: TrailLocation): SurfaceType {
    const a = this.pts[loc.i];
    for (let k = 0; k < a.feats.length; k++) {
      const f = this.feats[a.feats[k]];
      if (!f.surface) continue;
      const d = loc.s - f.s0;
      if (d >= 0 && d <= f.len) return f.surface;
    }
    return a.surface;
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
