/**
 * Watching a race you're not riding in: a chase camera on another rider's interpolated pose, and
 * the choice of who to watch. The engine drives it from its frame loop (menu mode, while a race
 * runs and the local player isn't lined up in it); nothing here sends anything, so a spectator
 * costs the racers nothing.
 */
import * as THREE from 'three';
import { PeerId, RoomPlayer } from './types';

export interface FollowPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  crashed: boolean;
}

/** Behind and above the rider; looks a little ahead of them. */
const BACK = 5.4;
const UP = 2.2;
const LOOK_AHEAD = 2.4;
const LOOK_UP = 1.0;
/** Camera clearance above the ground. */
const CLEAR = 1.1;
/** A switch to someone this far away cuts instead of flying across the hill. */
const CUT_DIST = 18;

const _fwd = new THREE.Vector3();
const _want = new THREE.Vector3();
const _look = new THREE.Vector3();

export class SpectatorCam {
  private pos = new THREE.Vector3();
  private look = new THREE.Vector3();
  private yaw = 0;
  private ready = false;

  public reset(): void {
    this.ready = false;
  }

  /**
   * Place `camera` for this frame. `target` is the rider being watched (null: nobody to watch yet,
   * so look at `fallback`, the start). Returns the point the camera is focused on.
   */
  public update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    target: FollowPose | null,
    fallback: { x: number; y: number; z: number; yaw: number },
    groundAt: (x: number, z: number) => number,
  ): THREE.Vector3 {
    const t = target ?? { ...fallback, speed: 0, crashed: false };
    // Follow the direction of travel, eased, so a wobble or a crash doesn't whip the camera round.
    let dy = t.yaw - this.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const turn = 1 - Math.exp(-dt * (t.crashed ? 0.6 : 2.6));
    this.yaw = this.ready ? this.yaw + dy * turn : t.yaw;
    _fwd.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const back = target ? BACK : BACK * 2.2;
    _want.set(t.x - _fwd.x * back, t.y + (target ? UP : UP * 1.8), t.z - _fwd.z * back);
    const g = groundAt(_want.x, _want.z);
    if (Number.isFinite(g)) _want.y = Math.max(_want.y, g + CLEAR);
    _look.set(t.x + _fwd.x * LOOK_AHEAD, t.y + LOOK_UP, t.z + _fwd.z * LOOK_AHEAD);
    if (!this.ready || this.pos.distanceTo(_want) > CUT_DIST) {
      this.pos.copy(_want);
      this.look.copy(_look);
      this.ready = true;
    } else {
      // Stiffer the further behind it falls (a slow device, a rider teleported by a rewind).
      const k = 1 - Math.exp(-dt * (5 + this.pos.distanceTo(_want) * 0.6));
      this.pos.lerp(_want, k);
      this.look.lerp(_look, 1 - Math.exp(-dt * 9));
    }
    camera.up.set(0, 1, 0);
    camera.position.copy(this.pos);
    camera.lookAt(this.look);
    return this.look;
  }
}

/** Riders worth watching, best first: still riding (by place), then finished, never retired or gone. */
export function watchable(players: readonly RoomPlayer[]): RoomPlayer[] {
  return players
    .filter((p) => p.inRace && !p.self && !p.left && !p.retired)
    .sort((a, b) => Number(a.finished) - Number(b.finished) || (a.place || 99) - (b.place || 99));
}

/**
 * Who to watch next. Keeps `current` while it is still watchable (and, unless the viewer picked them,
 * still riding); otherwise the leader of those still riding.
 */
export function chooseTarget(players: readonly RoomPlayer[], current: PeerId | null, picked: boolean): PeerId | null {
  const list = watchable(players);
  const cur = list.find((p) => p.id === current);
  if (cur && (picked || !cur.finished || list.every((p) => p.finished))) return cur.id;
  return list[0]?.id ?? null;
}

/** The rider `step` places after (or before) `current`, wrapping around. */
export function cycleTarget(players: readonly RoomPlayer[], current: PeerId | null, step: number): PeerId | null {
  const list = watchable(players);
  if (!list.length) return null;
  const i = list.findIndex((p) => p.id === current);
  const n = list.length;
  return list[(((i < 0 ? 0 : i + step) % n) + n) % n].id;
}
