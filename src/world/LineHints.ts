import type { FeatureKind, LaneSide, Trail, TrailSplit } from './Trail';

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
};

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
      const text = FEATURE_HINT[f.kind];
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
