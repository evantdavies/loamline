import type { FeatureKind, FeatureStyle, LaneSide, Trail, TrailFeature, TrailSplit } from './Trail';
import { cornerHoldSpeed } from './TrailDesign';

/**
 * Coaching lines for split lines. `GameEngine.computeHint` asks this first: before a split it names
 * both lanes and which is the hard one; inside a split it describes what is coming in the lane the
 * rider is in (or steering for). Returns null when no split is near, so the engine's own hints run.
 * Lane features are never described by the engine's generic loop.
 */

/** Same wording as the engine's hints for the shared feature kinds. */
const FEATURE_HINT: Record<FeatureKind, string> = {
  log: 'Hold <kbd>SPACE</kbd> to crouch, release just before the log to hop it',
  rollers: 'Hold <kbd>SHIFT</kbd> down the back of each roller to pump for free speed',
  table: 'Tabletop — stay off the brakes and land on the far slope',
  double: 'Gap jump — commit. Too slow and you will come up short',
  ledge: 'Drop — keep your speed, stay level, land both wheels together',
  mud: 'Mud — slow and slippery, keep it straight',
  rocks: 'Rock garden — stay loose and off the brakes',
  roots: 'Roots — light on the bars, no sudden steering',
  mound: '',
  chute: 'Chute — brake before it, hips back, then let it run. No grabbing brakes on the face',
  slab: 'Rock roll — slow in, hips back, off the brakes for the compression at the bottom',
  camber: 'Off-camber — stay high, look ahead, no braking or hard steering',
};

/** Wording for the speed-designed pieces, which say more than their kind does. */
const STYLE_HINT: Partial<Record<FeatureStyle, string>> = {
  tabletop: 'Tabletop — roll in off the brakes and land on the far slope. Too slow just rolls over the deck',
  rhythm: 'Rhythm section — one speed all the way through: off the brakes, land each back side',
  stepdown: 'Step-down — the landing is below you. Stay level, keep your speed, no brakes',
  stepup: 'Step-up — carry speed in, it lands high and soft',
  hip: 'Hip — the landing swings away. Look where it goes and lean the bike that way in the air',
  gap: 'Gap jump — commit. Too slow and you will come up short',
  drop: 'Drop — roll off level at a steady speed, the landing is matched to it',
  pump: 'Rollers — hold <kbd>SHIFT</kbd> down the back of each one to pump for free speed',
  garden: 'Rock garden — the straight line is fast and rough, the smooth line weaves. Stay loose',
  lattice: 'Root lattice — light on the bars, cross them square, no brakes on the roots',
  rockline: 'Rocks — pick the clean line between the blocks. Hit one square with the brakes on and it stops the front wheel',
  rootline: 'Roots — cross them square and light; a root at a shallow angle pushes the wheel along it, worse when wet',
};

/**
 * Coaching line for one feature. Empty for the older pieces (the engine words those itself); for a
 * speed-designed piece it adds whether the rider is under or over the speed it was built for.
 */
export function featureHint(f: TrailFeature, speed: number, distance: number): string {
  if (!f.style) return '';
  const text = STYLE_HINT[f.style] ?? FEATURE_HINT[f.kind];
  if (!text || !f.speedWindow || distance < 0) return text ?? '';
  const [lo, hi] = f.speedWindow;
  const jump = f.lipAt !== undefined;
  if (speed > hi + 0.5) return jump ? `${text} · <b>too fast</b>: brake now or you will fly past the landing` : `${text} · <b>too fast</b>: brake now`;
  if (jump && f.style !== 'drop' && speed < lo - 1.5 && distance < 25) return `${text} · slow: roll it, do not try to clear it`;
  return text;
}

const HARD_MARK = '<b>◆</b>';
const SAFE_MARK = '<b>■</b>';

interface Rider {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  trailS: number;
}

function laneName(sp: TrailSplit, side: LaneSide): string {
  const name = side === 'left' ? sp.names.left : sp.names.right;
  return `<b>${name}</b> ${side === sp.hard ? HARD_MARK : SAFE_MARK}`;
}

/** Which lane the rider is in, or heading for (looking about a second ahead along the bike's heading). */
function riderLane(trail: Trail, sp: TrailSplit, r: Rider): LaneSide | null {
  const look = Math.max(4, Math.min(14, Math.abs(r.speed) * 0.9));
  const loc = trail.locate(r.x + Math.sin(r.yaw) * look, r.z + Math.cos(r.yaw) * look, 16);
  if (!loc) return null;
  const { hw } = trail.splitGeom(sp, Math.min(sp.coreStart, Math.max(sp.s0, loc.s)));
  // Committed once clearly to one side of the middle (a third of the way to the lane centre).
  const lat = loc.lat;
  const need = Math.min(1.2, hw * 0.3);
  if (lat < -need) return 'left';
  if (lat > need) return 'right';
  return null;
}

export function laneHint(trail: Trail, r: Rider, ahead: number): string | null {
  if (!trail.splits.length || r.trailS < 0) return null;
  for (const sp of trail.splits) {
    if (r.trailS > sp.coreEnd + 2 || sp.s0 - r.trailS > ahead + 14) continue;
    const lane = r.trailS >= sp.s0 - 4 ? riderLane(trail, sp, r) : null;
    if (!lane) {
      if (r.trailS > sp.coreStart) continue; // on the island mid-split: let the engine's own hints run
      const left = laneName(sp, 'left');
      const right = laneName(sp, 'right');
      return `Lines split: <kbd>A</kbd> ${left} &nbsp;·&nbsp; <kbd>D</kbd> ${right} &nbsp;— ${HARD_MARK} hard line`;
    }
    const side = lane === 'left' ? -1 : 1;
    // The first thing in this lane still ahead of (or under) the rider.
    for (const f of trail.feats) {
      if (f.split !== sp.index || f.lane !== side) continue;
      const d = f.s0 - r.trailS;
      if (d < -f.len || d > ahead) continue;
      if (d < -2 && f.kind !== 'rollers' && f.kind !== 'mud' && f.kind !== 'rocks' && f.kind !== 'roots') continue;
      const text = featureHint(f, r.speed, d) || FEATURE_HINT[f.kind];
      if (text) return `${laneName(sp, lane)} · ${text}`;
    }
    for (const m of trail.markers) {
      if (m.data.split !== sp.index || (m.kind !== 'bridge' && m.kind !== 'kicker') || Math.sign(m.lat) !== side) continue;
      const d = m.s - m.data.len / 2 - r.trailS;
      if (d > ahead || d < -m.data.len) continue;
      return m.kind === 'kicker'
        ? `${laneName(sp, lane)} · Wooden kicker — hit it straight`
        : `${laneName(sp, lane)} · Skinny — eyes on the far end, steady speed, no sudden steering`;
    }
    if (r.trailS < sp.coreEnd) {
      return lane === sp.hard
        ? `${laneName(sp, lane)} · Hard line — stay in it to the end for the bonus`
        : `${laneName(sp, lane)} · The safe way round — keep your speed up`;
    }
    return null;
  }
  return null;
}

/**
 * Coaching line for the main line (outside splits): the next speed-designed piece ahead (with a
 * too-fast warning when the rider is over its window), or a flat corner / switchback that needs
 * braking first. Null when neither is near, so the engine's own hints run (older pieces, berms).
 */
export function trailHint(trail: Trail, r: Rider, ahead: number): string | null {
  if (r.trailS < 0) return null;
  for (const f of trail.feats) {
    if (f.lane !== undefined || !f.style) continue;
    const d = f.s0 - r.trailS;
    if (d < -f.len || d > ahead) continue;
    // Once on a jump or a rhythm section, let it go: the air hints take over.
    if (d < -2 && f.lipAt !== undefined) continue;
    const text = featureHint(f, r.speed, d);
    if (text) return text;
  }
  for (const c of trail.corners) {
    if (c.kind === 'berm') continue;
    const d = c.s0 - r.trailS;
    if (d < -4 || d > ahead) continue;
    // Corners nobody laid on purpose (a sweeper on an older trail) only when they really are a limit.
    if (c.designSpeed === undefined && r.speed < cornerHoldSpeed(c.radius, (c.bank * Math.PI) / 180, 0.5) - 0.5) continue;
    const tight = c.kind === 'switchback' ? 'Switchback' : 'Flat corner';
    const over = c.designSpeed !== undefined && r.speed > c.designSpeed + 1.5;
    return `${tight} — no banking: brake before it, not in it, then look through the turn${over ? ' · <b>too fast</b>' : ''}`;
  }
  return null;
}
