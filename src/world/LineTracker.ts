import type { EngineEvent } from '../engine/EngineEvents';
import type { BikePhysicsState, RunStats } from '../types';
import type { LaneSide, Trail } from './Trail';

/** What the engine does when a split has been ridden: add points, show a popup, emit the event. */
export interface LineResult {
  points: number;
  /** Popup text; empty for the safe lane (no popup). */
  text: string;
  color: string;
  event: Extract<EngineEvent, { type: 'line' }>;
}

interface Pass {
  idx: number;
  frames: number;
  left: number;
  right: number;
  crashed: boolean;
  /** Entered mid-core (rewind / warp): counts as ridden, never as clean. */
  partial: boolean;
}

/**
 * Watches the bike through split lines. A lane counts as ridden cleanly when the rider enters the
 * core at its start, stays in that lane (brief touches of the island allowed, none of the other lane),
 * does not crash, and leaves at the far end. The hard lane pays its bonus once per split per run.
 */
export class LineTracker {
  private cur: Pass | null = null;
  private scored = new Set<number>();
  private trail: Trail | null = null;
  private stats: RunStats | null = null;

  public reset(): void {
    this.cur = null;
    this.scored.clear();
  }

  public update(trail: Trail, s: BikePhysicsState, rs: RunStats): LineResult | null {
    if (trail !== this.trail || rs !== this.stats) {
      this.trail = trail;
      this.stats = rs;
      this.reset();
    }
    if (!trail.splits.length || s.trailS < 0 || rs.finished) return null;
    if (s.crashed) {
      if (this.cur) this.cur.crashed = true;
      return null;
    }
    const cur = this.cur;
    if (cur) {
      const sp = trail.splits[cur.idx];
      if (s.trailS < sp.coreStart - 1) {
        // Rewound back up the trail: this pass never happened.
        this.cur = null;
      } else if (s.trailS > sp.coreEnd) {
        this.cur = null;
        return this.finishPass(trail, cur, rs);
      } else {
        this.count(trail, s, cur);
      }
      return null;
    }
    const sp = trail.splitAt(s.trailS);
    if (sp && s.trailS >= sp.coreStart && s.trailS <= sp.coreEnd) {
      this.cur = { idx: sp.index, frames: 0, left: 0, right: 0, crashed: false, partial: s.trailS > sp.coreStart + 4 };
      this.count(trail, s, this.cur);
    }
    return null;
  }

  private count(trail: Trail, s: BikePhysicsState, p: Pass): void {
    const loc = trail.locate(s.x, s.z, 14);
    if (!loc) return;
    const info = trail.laneAt(loc.s, loc.lat);
    if (!info) return;
    p.frames++;
    if (info.lane === 'left') p.left++;
    else if (info.lane === 'right') p.right++;
  }

  private finishPass(trail: Trail, p: Pass, rs: RunStats): LineResult | null {
    if (p.frames < 3) return null;
    const sp = trail.splits[p.idx];
    const lane: LaneSide = p.left >= p.right ? 'left' : 'right';
    const mine = lane === 'left' ? p.left : p.right;
    const other = lane === 'left' ? p.right : p.left;
    const hard = lane === sp.hard;
    const clean = !p.crashed && !p.partial && other === 0 && mine >= p.frames * 0.85;
    const name = lane === 'left' ? sp.names.left : sp.names.right;
    rs.linesRidden = (rs.linesRidden ?? 0) + 1;
    let points = 0;
    let text = '';
    if (hard && clean) {
      rs.hardLines = (rs.hardLines ?? 0) + 1;
      if (!this.scored.has(p.idx)) {
        this.scored.add(p.idx);
        points = sp.bonus;
        text = `${name} CLEAN`;
      }
    }
    return { points, text, color: '#f472b6', event: { type: 'line', split: p.idx, lane, hard, clean, name, points } };
  }
}
