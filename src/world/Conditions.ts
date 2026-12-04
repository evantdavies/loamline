/**
 * Riding conditions: surface wetness, wind, light and fog.
 *
 * A condition is a small record of four settings. It travels as a compact, versioned text form
 * (six characters, see `formatCondition`) in links, multiplayer room state and saved records.
 * "Standard" (`STANDARD_CODE`) is the trail as it always was: dry, calm, the theme's own light and
 * fog. It is the default everywhere and changes nothing at all (no ground wrapper, no wind field).
 *
 * Everything here is pure and deterministic: no DOM, no three.js, no Math.random. Anything that
 * touches physics (the wet ground, the wind) is a function of the condition, the trail, the position
 * and the run clock only, so every rider, ghost and racer meets the same gust at the same place.
 *
 * Trail geometry never depends on the condition: the condition rides beside the zone id.
 */
import type { GroundInfo, SurfaceType, ZoneId } from '../types';
import { THEMES, type ZoneTheme } from './Themes';
import type { Trail } from './Trail';

// ---------------------------------------------------------------------------------------------
// Data and text form
// ---------------------------------------------------------------------------------------------

/** 0 dry, 1 damp, 2 wet. */
export type Wetness = 0 | 1 | 2;
/** 0 calm, 1 breezy, 2 strong. */
export type WindLevel = 0 | 1 | 2;
/** Where the wind comes from, relative to the trail's overall line: 0 ahead, 2 left, 4 behind, 6 right (45° steps). */
export type WindDir = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** 0 the theme's own time of day, 1 dusk, 2 night. */
export type LightLevel = 0 | 1 | 2;
/** 0 clear, 1 hazy, 2 thick. */
export type FogLevel = 0 | 1 | 2;

export interface Condition {
  wet: Wetness;
  wind: WindLevel;
  dir: WindDir;
  light: LightLevel;
  fog: FogLevel;
}

/** Text form version (first character). */
export const CONDITION_VERSION = 1;
/** The trail as it always was. */
export const STANDARD_CODE = '100000';
export const STANDARD: Readonly<Condition> = Object.freeze({ wet: 0, wind: 0, dir: 0, light: 0, fog: 0 });
const CODE_RE = /^1[0-2][0-2][0-7][0-2][0-2]$/;

/** Canonical text form: version digit, then wet, wind, direction, light, fog. Calm wind always has direction 0. */
export function formatCondition(c: Condition): string {
  const dir = c.wind === 0 ? 0 : c.dir;
  return `${CONDITION_VERSION}${c.wet}${c.wind}${dir}${c.light}${c.fog}`;
}

/** Parse untrusted text. Returns null for anything that is not a canonical code of a known version. */
export function parseCondition(raw: unknown): Condition | null {
  if (typeof raw !== 'string' || !CODE_RE.test(raw)) return null;
  const d = (i: number): number => raw.charCodeAt(i) - 48;
  const c: Condition = { wet: d(1) as Wetness, wind: d(2) as WindLevel, dir: d(3) as WindDir, light: d(4) as LightLevel, fog: d(5) as FogLevel };
  if (c.wind === 0 && c.dir !== 0) return null; // one spelling per condition
  return c;
}

/** Normalise any value to a valid code (anything unreadable becomes standard). */
export function cleanConditionCode(raw: unknown): string {
  const c = parseCondition(raw);
  return c ? formatCondition(c) : STANDARD_CODE;
}

export function isConditionCode(raw: unknown): raw is string {
  return parseCondition(raw) !== null;
}

export function conditionOf(code: string): Condition {
  return parseCondition(code) ?? { ...STANDARD };
}

export function isStandardCode(code: string): boolean {
  return code === STANDARD_CODE;
}

// ---------------------------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------------------------

export const WET_LABELS = ['Dry', 'Damp', 'Wet'] as const;
export const WIND_LABELS = ['Calm', 'Breezy', 'Strong wind'] as const;
export const DIR_LABELS = ['Headwind', 'From ahead-left', 'From the left', 'From behind-left', 'Tailwind', 'From behind-right', 'From the right', 'From ahead-right'] as const;
export const LIGHT_LABELS = ["Trail's own light", 'Dusk', 'Night'] as const;
export const FOG_LABELS = ['Clear', 'Hazy', 'Thick fog'] as const;

function windPhrase(c: Condition): string {
  if (c.wind === 0) return '';
  const strong = c.wind === 2;
  switch (c.dir) {
    case 0:
      return strong ? 'strong headwind' : 'light headwind';
    case 4:
      return strong ? 'strong tailwind' : 'light tailwind';
    case 2:
      return strong ? 'strong crosswind from the left' : 'breeze from the left';
    case 6:
      return strong ? 'strong crosswind from the right' : 'breeze from the right';
    default: {
      const where = ['', 'ahead-left', '', 'behind-left', '', 'behind-right', '', 'ahead-right'][c.dir];
      return strong ? `strong wind from ${where}` : `breeze from ${where}`;
    }
  }
}

/** Plain description, e.g. "Wet, strong crosswind from the left". "Standard conditions" for standard. */
export function describeCondition(code: string, snowy = false): string {
  const c = parseCondition(code);
  if (!c || code === STANDARD_CODE) return 'Standard conditions';
  const parts: string[] = [];
  if (c.wet) parts.push(snowy ? (c.wet === 2 ? 'wet snow' : 'soft snow') : c.wet === 2 ? 'wet' : 'damp');
  const w = windPhrase(c);
  if (w) parts.push(w);
  if (c.light === 1) parts.push('at dusk');
  if (c.light === 2) parts.push('at night');
  if (c.fog === 1) parts.push('hazy');
  if (c.fog === 2) parts.push('thick fog');
  if (!parts.length) return 'Standard conditions';
  const s = parts.join(', ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Very short tag for chips and HUD (e.g. "Wet · Wind · Dusk"). */
export function shortCondition(code: string): string {
  const c = parseCondition(code);
  if (!c || code === STANDARD_CODE) return 'Standard';
  const p: string[] = [];
  if (c.wet) p.push(c.wet === 2 ? 'Wet' : 'Damp');
  if (c.wind) p.push(c.wind === 2 ? 'Strong wind' : 'Breezy');
  if (c.light) p.push(c.light === 2 ? 'Night' : 'Dusk');
  if (c.fog) p.push(c.fog === 2 ? 'Fog' : 'Haze');
  return p.join(' · ');
}

/** 0 (standard) .. about 8 (wet, strong wind, night, thick fog). Used for the finish bonus. */
export function conditionSeverity(code: string): number {
  const c = conditionOf(code);
  return c.wet * 1.2 + c.wind * 1.1 + c.light * 0.6 + c.fog * 0.7;
}

// ---------------------------------------------------------------------------------------------
// What each trail can have
// ---------------------------------------------------------------------------------------------

/** How exposed each theme's country is to the wind (open desert, cliffs and ridges high; forest low). */
const THEME_EXPOSURE: Record<string, number> = {
  meadow: 0.8,
  mesa: 1.1,
  forest: 0.3,
  quarry: 0.85,
  autumn: 0.55,
  night: 0.7,
  alpine: 1.15,
  coast: 1.2,
  winter: 0.4,
};

export function themeExposure(themeId: string): number {
  return THEME_EXPOSURE[themeId] ?? 0.75;
}

export interface ConditionLimits {
  /** Strongest wind allowed (strong wind is not offered where it would make a jump a trap). */
  maxWind: WindLevel;
  /** Directions allowed for strong wind (all when absent). */
  strongDirs?: readonly WindDir[];
  maxWet: Wetness;
  /** Night is not offered on a trail that is already a night ride; nor dusk. */
  maxLight: LightLevel;
  maxFog: FogLevel;
}

/**
 * Per-trail caps found by the completability sweep (`tests/conditions/completable.mjs`): every
 * trail must finish in every condition the game can select for it, both lanes of every split.
 * Filled in from that table; anything not listed gets the theme rules only.
 */
const TRAIL_CAPS: Partial<Record<string, Partial<ConditionLimits>>> = {};

/** The skills park never changes. */
const NO_CONDITIONS: ConditionLimits = { maxWind: 0, maxWet: 0, maxLight: 0, maxFog: 0 };

/** What conditions a trail can have. `themeId` is its design theme. */
export function conditionLimits(zoneId: ZoneId | string, themeId: string): ConditionLimits {
  if (zoneId === 'skills_park') return NO_CONDITIONS;
  const night = themeId === 'night';
  const base: ConditionLimits = { maxWind: 2, maxWet: 2, maxLight: night ? 0 : 2, maxFog: 2 };
  const cap = TRAIL_CAPS[zoneId];
  return cap ? { ...base, ...cap } : base;
}

/** Bring a condition inside a trail's limits (wind capped, darkness and fog together kept readable). */
export function limitCondition(code: string, limits: ConditionLimits): string {
  const c = conditionOf(code);
  const out: Condition = {
    wet: Math.min(c.wet, limits.maxWet) as Wetness,
    wind: Math.min(c.wind, limits.maxWind) as WindLevel,
    dir: c.dir,
    light: Math.min(c.light, limits.maxLight) as LightLevel,
    fog: Math.min(c.fog, limits.maxFog) as FogLevel,
  };
  if (out.wind === 2 && limits.strongDirs && !limits.strongDirs.includes(out.dir)) out.wind = 1;
  // Night in thick fog leaves the bar lamp lighting a wall: keep night fog to a haze.
  if (out.light === 2 && out.fog === 2) out.fog = 1;
  if (out.wind === 0) out.dir = 0;
  return formatCondition(out);
}

/** Every condition a trail can have (for the sweep and pickers). */
export function allConditionCodes(limits: ConditionLimits): string[] {
  const out = new Set<string>();
  for (let wet = 0; wet <= 2; wet++)
    for (let wind = 0; wind <= 2; wind++)
      for (let dir = 0; dir < 8; dir++)
        for (let light = 0; light <= 2; light++)
          for (let fog = 0; fog <= 2; fog++) {
            const code = formatCondition({ wet, wind, dir, light, fog } as Condition);
            if (limitCondition(code, limits) === code) out.add(code);
          }
  return [...out];
}

// ---------------------------------------------------------------------------------------------
// Trail of the day
// ---------------------------------------------------------------------------------------------

/** Days before this ran in standard conditions (the trail of the day had no weather yet). */
export const DAILY_CONDITIONS_FROM = 20261205;

function hash32(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

/**
 * The condition for the trail of the day `ymd` (the same for everyone), before trail limits.
 * Mostly mild: about a third standard, a third one gentle change, a quarter two, and now and then
 * a properly nasty day.
 */
export function dailyConditionRaw(ymd: number): string {
  if (!Number.isInteger(ymd) || ymd < DAILY_CONDITIONS_FROM) return STANDARD_CODE;
  const h = hash32(ymd * 7919 + 17);
  const r = (k: number, n: number): number => Math.floor(((h >>> k) & 1023) / 1024 * n);
  const roll = (h & 1023) / 1024;
  const c: Condition = { ...STANDARD };
  const dir = r(10, 8) as WindDir;
  if (roll < 0.3) return STANDARD_CODE;
  if (roll < 0.65) {
    // one gentle change
    switch (r(20, 5)) {
      case 0: c.wet = 1; break;
      case 1: c.wet = 2; break;
      case 2: c.wind = 1; c.dir = dir; break;
      case 3: c.light = 1; break;
      default: c.fog = 1;
    }
  } else if (roll < 0.9) {
    // two changes
    const pairs: Partial<Condition>[] = [
      { wet: 2, fog: 1 },
      { wet: 1, wind: 1 },
      { wind: 2, light: 1 },
      { light: 1, fog: 2 },
      { wet: 2, light: 1 },
      { wind: 1, fog: 1 },
      { light: 2 },
      { wet: 1, light: 2 },
    ];
    Object.assign(c, pairs[r(20, pairs.length)]);
    if (c.wind) c.dir = dir;
  } else {
    // a nasty day
    const nasty: Partial<Condition>[] = [
      { wet: 2, wind: 2 },
      { wet: 2, wind: 2, light: 1 },
      { light: 1, fog: 2, wet: 2 },
      { wet: 2, light: 2, fog: 1 },
    ];
    Object.assign(c, nasty[r(20, nasty.length)]);
    if (c.wind) c.dir = dir;
  }
  return formatCondition(c);
}

// ---------------------------------------------------------------------------------------------
// Wet ground
// ---------------------------------------------------------------------------------------------

/**
 * Grip and rolling-drag multipliers per surface, for [damp, wet]. Wet roots, rock and timber lose
 * far more than wet dirt; mud gets deeper and slower. The physics' slide and skid thresholds scale
 * with grip, so they simply come earlier.
 */
const WET_GRIP: Record<SurfaceType | 'roots', [number, number]> = {
  dirt: [0.95, 0.88],
  mud: [0.9, 0.8],
  wood: [0.9, 0.8],
  rock: [0.86, 0.68],
  metal: [0.84, 0.68],
  grass: [0.9, 0.76],
  concrete: [0.95, 0.88],
  roots: [0.8, 0.6],
};
const WET_DRAG: Record<SurfaceType, [number, number]> = {
  dirt: [1.08, 1.2],
  mud: [1.3, 1.65],
  wood: [1, 1],
  rock: [1, 1.05],
  metal: [1, 1],
  grass: [1.1, 1.25],
  concrete: [1, 1],
};

/** Per-metre flags along the trail: 1 where a root web crosses it. */
function rootMap(trail: Trail): Uint8Array {
  const n = Math.max(1, Math.ceil(trail.length) + 2);
  const m = new Uint8Array(n);
  for (const f of trail.feats) {
    if (f.kind !== 'roots') continue;
    const a = Math.max(0, Math.floor(f.s0));
    const b = Math.min(n - 1, Math.ceil(f.s0 + f.len));
    for (let i = a; i <= b; i++) m[i] = 1;
  }
  return m;
}

type SampleFn = (x: number, z: number, currentY?: number) => GroundInfo;

/** Wrap a ground sampler so grip and drag follow the wetness. The base result object is adjusted in place. */
export function wetSampler(base: SampleFn, trail: Trail, wet: Wetness): SampleFn {
  if (!wet) return base;
  const k = wet - 1;
  const roots = rootMap(trail);
  return (x, z, currentY) => {
    const g = base(x, z, currentY);
    let key: SurfaceType | 'roots' = g.surface;
    if (key === 'dirt' && g.onTrail && g.trailS >= 0) {
      const i = g.trailS | 0;
      if (i < roots.length && roots[i]) key = 'roots';
    }
    g.grip *= WET_GRIP[key][k];
    g.drag *= WET_DRAG[g.surface][k];
    return g;
  };
}

// ---------------------------------------------------------------------------------------------
// Wind
// ---------------------------------------------------------------------------------------------

/** Mean wind speed for breezy / strong, m/s, before exposure and gusts. */
export const WIND_SPEED = [0, 3.2, 6.0] as const;
/** Push of the wind on bike and rider in the air (m/s² per m/s of wind). */
export const AIR_WIND_K = 0.13;
/** Share of the push along the flight line (head- and tailwinds change a jump's length gently). */
export const AIR_WIND_ALONG = 0.4;
/** Ground: share of the aerodynamic drag change that relative wind makes (see BikePhysics). */
export const GROUND_WIND_K = 0.7;

const smoothstep = (t: number): number => t * t * (3 - 2 * t);
function valueNoise(x: number, seed: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash32((i * 374761393 + seed) | 0) / 4294967296;
  const b = hash32(((i + 1) * 374761393 + seed) | 0) / 4294967296;
  return a + (b - a) * smoothstep(f);
}

/**
 * The wind over a trail: a mean direction (from the condition, relative to the trail's overall
 * line), a strength scaled by how exposed each stretch is (theme, plus ridge or hollow from the
 * terrain beside the trail), and gusts that vary along the trail and with the run clock.
 *
 * `sample` writes `wx`, `wz` (the air's velocity, m/s) and allocates nothing. `t` is the run clock
 * (seconds since the start gate), set by whoever steps the physics.
 */
export class WindField {
  public wx = 0;
  public wz = 0;
  /** Run clock, seconds. */
  public t = 0;
  /** Mean strength over the trail's exposure, m/s (for the HUD and the scenery). */
  public readonly mean: number;
  /** Unit vector the wind blows toward (mean direction). */
  public readonly ux: number;
  public readonly uz: number;
  private exposure: Float32Array;
  private step: number;
  private seed: number;
  private base: number;

  constructor(trail: Trail, themeId: string, heightAt: ((x: number, z: number) => number) | null, cond: Condition, seed: number) {
    const start = trail.poseAt(0);
    const end = trail.poseAt(trail.length);
    let hx = end.x - start.x;
    let hz = end.z - start.z;
    const hl = Math.hypot(hx, hz) || 1;
    hx /= hl;
    hz /= hl;
    // Rider's right when facing (hx, hz), as in BikePhysics: (-fwdZ, fwdX).
    const rx = -hz;
    const rz = hx;
    const th = (cond.dir * Math.PI) / 4;
    // From ahead (0) blows back along -fwd; from the left (90°) blows toward the right.
    this.ux = -Math.cos(th) * hx + Math.sin(th) * rx;
    this.uz = -Math.cos(th) * hz + Math.sin(th) * rz;
    this.seed = (seed * 2654435761 + cond.dir * 97 + cond.wind * 13) | 0;

    const theme = themeExposure(themeId);
    this.step = 4;
    const n = Math.max(2, Math.ceil(trail.length / this.step) + 2);
    this.exposure = new Float32Array(n);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const s = Math.min(trail.length, i * this.step);
      let local = 1;
      if (heightAt) {
        const p = trail.poseAt(s);
        const side = 30;
        const hL = heightAt(p.x - p.rx * side, p.z - p.rz * side);
        const hR = heightAt(p.x + p.rx * side, p.z + p.rz * side);
        // Above the ground beside it: a ridge or a ledge, exposed. Below it: a hollow, sheltered.
        const rise = p.y - (hL + hR) * 0.5;
        local = Math.max(0.7, Math.min(1.2, 1 + rise * 0.03));
      }
      this.exposure[i] = theme * local;
      sum += this.exposure[i];
    }
    // Smooth so the wind never switches on and off along a couple of metres.
    const tmp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let a = 0;
      let w = 0;
      for (let k = -3; k <= 3; k++) {
        const j = Math.min(n - 1, Math.max(0, i + k));
        a += this.exposure[j];
        w++;
      }
      tmp[i] = a / w;
    }
    this.exposure = tmp;
    this.mean = (WIND_SPEED[cond.wind] * sum) / n;
    this.base = WIND_SPEED[cond.wind];
  }

  /** Exposure 0..~1.5 at distance s along the trail. */
  public exposureAt(s: number): number {
    const f = Math.max(0, s) / this.step;
    const i = Math.min(this.exposure.length - 2, Math.floor(f));
    const u = Math.min(1, f - i);
    return this.exposure[i] + (this.exposure[i + 1] - this.exposure[i]) * u;
  }

  /** Gust factor 0.6..1.3 at s and the current clock. */
  public gustAt(s: number): number {
    const g1 = valueNoise(s / 42 + this.t * 0.21, this.seed);
    const g2 = valueNoise(s / 13 + this.t * 0.73, this.seed + 101);
    return 0.6 + 0.55 * g1 + 0.15 * g2;
  }

  /** Air velocity at a point (writes wx, wz). Off the trail (s < 0) uses the trail's mean exposure. */
  public sample(_x: number, _z: number, s: number): void {
    const e = s >= 0 ? this.exposureAt(s) : this.mean / Math.max(0.01, this.base);
    const g = this.gustAt(Math.max(0, s));
    // Direction wobbles a little with the gusts.
    const wob = (valueNoise(s / 60 + this.t * 0.11, this.seed + 7) - 0.5) * 0.35;
    const c = Math.cos(wob);
    const sn = Math.sin(wob);
    const v = this.base * e * g;
    this.wx = (this.ux * c - this.uz * sn) * v;
    this.wz = (this.ux * sn + this.uz * c) * v;
  }
}

// ---------------------------------------------------------------------------------------------
// Applying a condition to a built world (physics side)
// ---------------------------------------------------------------------------------------------

/** The parts of a built world a condition changes (WorldData satisfies it). */
export interface ConditionWorld {
  zoneId: string;
  theme: ZoneTheme;
  trail: Trail;
  terrain: { heightAt: (x: number, z: number) => number };
  sampleGround: SampleFn;
  wind?: WindField;
}

const baseSamplers = new WeakMap<object, SampleFn>();
const applied = new WeakMap<object, string>();

/** Theme key of a built world ('meadow', 'forest', ...). */
export function themeIdOf(theme: ZoneTheme): string {
  for (const k of Object.keys(THEMES)) if (THEMES[k] === theme) return k;
  return '';
}

function strHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/**
 * Make a built world ride in `code`: wrap its ground sampler for wetness and give it a wind field.
 * Standard puts back the untouched sampler and removes the wind, so standard is the original world.
 * Calling it again with the same code does nothing.
 */
export function applyConditionPhysics(world: ConditionWorld, code: string): void {
  const clean = cleanConditionCode(code);
  if (applied.get(world) === clean) return;
  let base = baseSamplers.get(world);
  if (!base) {
    base = world.sampleGround;
    baseSamplers.set(world, base);
  }
  const c = conditionOf(clean);
  world.sampleGround = c.wet ? wetSampler(base, world.trail, c.wet) : base;
  if (c.wind) {
    world.wind = new WindField(world.trail, themeIdOf(world.theme), world.terrain.heightAt, c, strHash(world.zoneId));
  } else {
    delete world.wind;
  }
  applied.set(world, clean);
}

// ---------------------------------------------------------------------------------------------
// Look: a theme adjusted for light and fog
// ---------------------------------------------------------------------------------------------

function mixHex(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}
function scaleHex(a: number, k: number): number {
  const c = (v: number): number => Math.max(0, Math.min(255, Math.round(v * k)));
  return (c((a >> 16) & 255) << 16) | (c((a >> 8) & 255) << 8) | c(a & 255);
}

/**
 * The theme as it looks in a condition: dusk and night re-light the sky; rain brings an overcast;
 * fog pulls the view in (never so close that a jump cannot be read at speed: thick fog still shows
 * about 150 m, five seconds at 30 km/h... and more than three at full speed).
 * Standard returns the theme object itself.
 */
export function conditionTheme(theme: ZoneTheme, code: string): ZoneTheme {
  const c = conditionOf(code);
  if (code === STANDARD_CODE || (!c.wet && !c.light && !c.fog && !c.wind)) return theme;
  const t: ZoneTheme = { ...theme, sunDir: [...theme.sunDir] as [number, number, number], peaks: { ...theme.peaks }, ambience: { ...theme.ambience } };
  if (c.light === 1) {
    // Dusk: sun just above the horizon, warm and weak; sky deep blue over an orange band.
    const sd = t.sunDir;
    const l = Math.hypot(sd[0], sd[2]) || 1;
    t.sunDir = [(sd[0] / l) * 0.96, 0.09, (sd[2] / l) * 0.96];
    t.skyTop = mixHex(theme.skyTop, 0x1c2550, 0.65);
    t.skyMid = mixHex(theme.skyMid, 0x6b5a8a, 0.6);
    t.skyHorizon = mixHex(theme.skyHorizon, 0xf08a4b, 0.7);
    t.sunColor = 0xff9a5a;
    t.sunDisc = 0xffc27a;
    t.sunIntensity = theme.sunIntensity * 0.55;
    t.hemiSky = mixHex(theme.hemiSky, 0x6a6a9a, 0.6);
    t.hemiGround = scaleHex(theme.hemiGround, 0.6);
    t.hemiIntensity = theme.hemiIntensity * 0.7;
    t.fogColor = mixHex(theme.fogColor, 0xb7816a, 0.6);
    t.cloudColor = mixHex(theme.cloudColor, 0xffb08a, 0.6);
    t.cloudShade = mixHex(theme.cloudShade, 0x5a4a6a, 0.6);
    t.exposure = theme.exposure * 1.05;
    t.peaks.color = mixHex(theme.peaks.color, 0x4a4060, 0.5);
  } else if (c.light === 2) {
    // Night: moonlight, stars and the bar lamp.
    t.sunDir = [0.35, 0.55, -0.5];
    t.skyTop = 0x050914;
    t.skyMid = 0x0c1630;
    t.skyHorizon = 0x1d2b4a;
    t.sunColor = 0x9fb4e0;
    t.sunDisc = 0xe8eefc;
    t.sunIntensity = 0.55;
    t.hemiSky = 0x34466e;
    t.hemiGround = 0x1a1a22;
    t.hemiIntensity = 0.75;
    t.fogColor = 0x0e1628;
    t.fogNear = 30;
    t.fogFar = Math.min(theme.fogFar, 520);
    t.cloudColor = 0x2a3550;
    t.cloudShade = 0x121a2c;
    t.exposure = 1.0;
    t.peaks.color = 0x1a2236;
    t.peaks.snow = theme.peaks.snow !== null ? 0x6a7a9a : null;
    t.night = { stars: 1, lantern: 0xffc070, lamp: 0xfff0d2 };
    t.ambience.birdsong = 0;
  }
  if (c.wet) {
    // Overcast: flatter, greyer light, more and darker cloud.
    const k = c.wet === 2 ? 1 : 0.55;
    const grey = c.light === 2 ? 0x141a26 : c.light === 1 ? 0x6a6470 : 0x9aa3ad;
    t.skyTop = mixHex(t.skyTop, scaleHex(grey, 0.75), 0.85 * k);
    t.skyMid = mixHex(t.skyMid, grey, 0.8 * k);
    t.skyHorizon = mixHex(t.skyHorizon, grey, 0.7 * k);
    t.sunIntensity *= 1 - 0.5 * k;
    t.sunDisc = mixHex(t.sunDisc, grey, 0.7 * k);
    t.hemiIntensity *= 1 + 0.1 * k;
    t.hemiSky = mixHex(t.hemiSky, grey, 0.5 * k);
    t.fogColor = mixHex(t.fogColor, grey, 0.6 * k);
    t.cloudColor = mixHex(t.cloudColor, scaleHex(grey, 1.05), 0.75 * k);
    t.cloudShade = mixHex(t.cloudShade, scaleHex(grey, 0.6), 0.75 * k);
    t.cloudCount = Math.round(theme.cloudCount + 16 * k);
    t.fogFar = Math.min(t.fogFar, c.wet === 2 ? 620 : 800);
    t.peaks.haze = Math.min(1, t.peaks.haze + 0.3 * k);
    t.ambience.birdsong *= 1 - 0.8 * k;
    t.motes = { ...t.motes, count: 0 };
  }
  if (c.fog) {
    // Fog: the view pulls in. Thick fog still shows the next ~150 m (>4 s at 35 km/h).
    const far = c.fog === 2 ? 155 : 330;
    const near = c.fog === 2 ? 8 : 25;
    t.fogFar = Math.min(t.fogFar, far);
    t.fogNear = Math.min(t.fogNear, near);
    const fogGrey = c.light === 2 ? 0x1a2234 : c.light === 1 ? 0x9a8a92 : 0xc4c8cc;
    t.fogColor = mixHex(t.fogColor, fogGrey, c.fog === 2 ? 0.55 : 0.35);
    t.skyHorizon = mixHex(t.skyHorizon, t.fogColor, 0.85);
    t.skyMid = mixHex(t.skyMid, t.fogColor, c.fog === 2 ? 0.7 : 0.4);
    t.peaks.haze = Math.min(1, t.peaks.haze + (c.fog === 2 ? 0.6 : 0.3));
    // The far ranges sink into the fog (the sky's backdrop is drawn without scene fog).
    t.peaks.color = mixHex(t.peaks.color, t.fogColor, c.fog === 2 ? 0.92 : 0.5);
    if (c.fog === 2) t.peaks.snow = null;
    t.sunIntensity *= c.fog === 2 ? 0.7 : 0.88;
  }
  if (c.wind) {
    t.ambience.wind = Math.min(1, theme.ambience.wind + (c.wind === 2 ? 0.55 : 0.25));
  }
  if (c.wet) t.ambience.wind = Math.min(1, t.ambience.wind + 0.15 * c.wet);
  return t;
}
