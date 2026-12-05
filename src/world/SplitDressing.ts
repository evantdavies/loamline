import * as THREE from 'three';
import { makeRng } from './noise';
import { merge, part } from './Scenery';
import { ZoneTheme } from './Themes';
import { Trail, TrailSplit } from './Trail';
import type { SolidObstacle } from './ZoneStructures';

/**
 * Furniture for split lines: the planted island between the lanes (solid rocks, logs or trees you
 * can hit like any other obstacle), a fork sign at the island nose and a lane board for each lane,
 * plus the rock / root / mud dressing and hazard boards for features that live in one lane.
 */

const mat4 = (px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(px, py, pz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
    new THREE.Vector3(sx, sy, sz)
  );

/** Trail-grade colours: the hard lane gets a black diamond, the safe lane a blue square. */
const HARD_BOARD = 0x16181c;
const SAFE_BOARD = 0x2f6fd6;
/**
 * How much wider (half-width, m) than the fork sign's posts stand from its middle the island must be
 * where they go: the boards reach 0.63 m out past a post at head height, a rider swinging out into a
 * lane through the opening can still be half a metre inside the island's edge, and their shoulders
 * (0.2) want half a metre of air beyond the end of the board. (The posts themselves then pass a bike
 * with 0.8 m to spare.)
 */
const SIGN_ROOM = 1.8;

function labelTexture(text: string, hard: boolean): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const g = c.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#f4f1ea';
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = hard ? '#16181c' : '#2f6fd6';
    g.fillRect(0, 0, 256, 10);
    g.fillRect(0, 86, 256, 10);
    g.font = 'bold 40px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#16181c';
    g.fillText(text.slice(0, 12), 128, 50, 240);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  } catch {
    return null;
  }
}

export function buildSplitDressing(
  group: THREE.Group,
  trail: Trail,
  theme: ZoneTheme,
  groundAt: (x: number, z: number) => number,
  obstacles: SolidObstacle[],
  seed: number
): void {
  if (!trail.splits.length) return;
  const rng = makeRng(seed * 131 + 71);
  const solid: THREE.BufferGeometry[] = [];
  const soft: THREE.BufferGeometry[] = [];
  const night = !!theme.night;
  const rockCol = new THREE.Color(theme.palette.trailRock);
  const rockTint = new THREE.Color();
  const labels: THREE.Mesh[] = [];

  const rock = (x: number, z: number, r: number, label: string, collide = true): void => {
    const y = groundAt(x, z);
    rockTint.copy(rockCol).multiplyScalar(0.75 + rng() * 0.4);
    const geo = rng() < 0.5 ? new THREE.DodecahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0);
    solid.push(part(geo, rockTint, mat4(x, y + r * 0.25, z, rng() * 0.6, rng() * 6.3, rng() * 0.6, r * (1 + rng() * 0.4), r * 0.75, r)));
    if (collide) obstacles.push({ x, z, radius: r * 0.9, minY: y - 0.5, maxY: y + r * 1.1, label });
  };

  /** A board on a post facing up the trail: grade symbol and the lane's name. */
  const laneBoard = (x: number, z: number, yaw: number, name: string, hard: boolean, arrow: number, scale = 1): void => {
    const y = groundAt(x, z);
    const face = yaw + Math.PI; // boards face the rider coming down
    const fx = Math.sin(face);
    const fz = Math.cos(face);
    const rx = Math.cos(face);
    const rz = -Math.sin(face);
    const h = 1.9 * scale;
    solid.push(part(new THREE.CylinderGeometry(0.05, 0.06, h + 0.3, 8), 0x4a3524, mat4(x, y + h / 2 - 0.15, z)));
    // Backing board, white panel, grade symbol.
    solid.push(part(new THREE.BoxGeometry(1.2 * scale, 0.86 * scale, 0.05), 0x3a2a1c, mat4(x, y + h, z, 0, face, 0)));
    solid.push(part(new THREE.BoxGeometry(1.1 * scale, 0.76 * scale, 0.02), 0xf4f1ea, mat4(x + fx * 0.03, y + h, z + fz * 0.03, 0, face, 0)));
    const symY = y + h + 0.12 * scale;
    const sx = -0.3 * scale * arrow;
    if (hard) {
      // Black diamond (two for the gnarliest).
      solid.push(part(new THREE.BoxGeometry(0.3 * scale, 0.3 * scale, 0.02), HARD_BOARD, mat4(x + fx * 0.05 + rx * sx, symY, z + fz * 0.05 + rz * sx, 0, face, Math.PI / 4)));
    } else {
      solid.push(part(new THREE.BoxGeometry(0.32 * scale, 0.32 * scale, 0.02), SAFE_BOARD, mat4(x + fx * 0.05 + rx * sx, symY, z + fz * 0.05 + rz * sx, 0, face, 0)));
    }
    // Arrow toward the lane: a chevron beside the symbol.
    const ax = 0.25 * scale * arrow;
    for (const k of [-1, 1]) {
      solid.push(
        part(
          new THREE.BoxGeometry(0.26 * scale, 0.06 * scale, 0.02),
          0xd9472b,
          mat4(x + fx * 0.05 + rx * ax, symY + k * 0.07 * scale, z + fz * 0.05 + rz * ax, 0, face, -k * arrow * 0.7)
        )
      );
    }
    const tex = labelTexture(name, hard);
    if (tex) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.0 * scale, 0.3 * scale),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: night ? 0xffffff : 0x000000, emissiveMap: night ? tex : null, emissiveIntensity: night ? 0.45 : 0 })
      );
      m.position.set(x + fx * 0.045, y + h - 0.2 * scale, z + fz * 0.045);
      m.rotation.y = face;
      labels.push(m);
    }
    obstacles.push({ x, z, radius: 0.12, minY: y - 0.5, maxY: y + h + 0.5, label: 'a signpost' });
  };

  for (const sp of trail.splits) dressSplit(sp);

  function dressSplit(sp: TrailSplit): void {
    const hardSide = sp.hard === 'left' ? -1 : 1;
    // ---- signs: a fork sign on the island nose, a lane board at each outer edge -------------------
    // The island's nose: where it is wide enough to read as a thing to go round (the nose stones and
    // the planting start from here).
    const ihFull = sp.island / 2;
    const want = Math.min(ihFull, 1.45);
    let noseS = sp.coreStart;
    for (let s = sp.s0; s <= sp.coreStart; s += 0.25) {
      if (trail.splitGeom(sp, s).ih >= want) {
        noseS = s;
        break;
      }
    }
    // The fork sign stands a little way back from the nose. Through the opening a rider swinging out
    // into a lane is still running along the island's edge, or just inside it, so the posts wait until
    // the island has grown SIGN_ROOM wider than they stand from its middle (or is full width).
    let signS = sp.coreStart;
    for (let s = noseS; s <= sp.coreStart; s += 0.25) {
      const ih = trail.splitGeom(sp, s).ih;
      if (ih >= Math.min(ihFull, Math.max(0.55, Math.min(0.72, ih - 0.62)) + SIGN_ROOM)) {
        signS = s;
        break;
      }
    }
    const postLat = Math.max(0.55, Math.min(0.72, trail.splitGeom(sp, signS).ih - 0.62));
    /**
     * The island's stones, logs and trees keep off the fork sign: one that would stand on a post (within
     * `reach` of it, in trail metres) is set down just past the sign instead. Nothing is left out, so the
     * planting is the same set of things as without the sign.
     */
    const pastSign = (s: number, lat: number, reach: number): number => {
      for (const side of [-1, 1]) {
        if (Math.abs(s - signS) < reach + 0.3 && Math.abs(lat - side * postLat) < reach + 0.3) return signS + reach + 0.3;
      }
      return s;
    };
    {
      const pose = trail.poseAt(signS);
      // Two boards side by side, each angled a little toward its own lane.
      for (const side of [-1, 1]) {
        const p = trail.poseAt(signS, side * postLat);
        const name = side < 0 ? sp.names.left : sp.names.right;
        laneBoard(p.x, p.z, pose.yaw - side * 0.18, name, side === hardSide, side, 1.05);
      }
      // Nose stones so the island reads as a thing you go round, not through.
      for (let k = 0; k < 3; k++) {
        const sk = noseS + 1.2 + k * 0.9;
        const ih = trail.splitGeom(sp, sk).ih;
        const off = (rng() - 0.5) * Math.max(0.2, ih - 0.8);
        const r = Math.min(0.32 + rng() * 0.12, Math.max(0.18, ih - 0.45 - Math.abs(off)));
        const p = trail.poseAt(pastSign(sk, off, r * 1.4), off);
        rock(p.x, p.z, r, 'the island');
      }
    }
    // Early warning, on the verges before the corridor opens: a little further back where the forest
    // beside a narrow tread has already put a trunk or a rock on that spot.
    for (const side of [-1, 1]) {
      let boardS = sp.s0 - 8;
      for (let k = 0; k < 12; k++) {
        const q = trail.poseAt(boardS, side * (trail.poseAt(boardS).halfW + 1.2));
        if (!obstacles.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < o.radius + 0.4)) break;
        boardS -= 0.5;
      }
      const pose = trail.poseAt(boardS);
      const p = trail.poseAt(boardS, side * (pose.halfW + 1.2));
      laneBoard(p.x, p.z, pose.yaw, side < 0 ? sp.names.left : sp.names.right, side === hardSide, side, 1.1);
    }

    // ---- island planting -----------------------------------------------------------------------
    const s1 = noseS + 3.8;
    // Solid planting stops short of the closing taper, where the lanes swing back together.
    const s2 = sp.coreEnd - 1.5;
    for (let s = s1; s < s2; ) {
      // Narrowest island over the next couple of metres, so nothing overhangs a lane where it tapers.
      const g = { ...trail.splitGeom(sp, s), ih: Math.min(trail.splitGeom(sp, s - 1.5).ih, trail.splitGeom(sp, s).ih, trail.splitGeom(sp, s + 2).ih) };
      if (g.ih < 0.6) {
        s += 1.5;
        continue;
      }
      const room = Math.max(0.1, g.ih - 0.7);
      const style = sp.islandStyle;
      if (style === 'logs' && s + 5 < s2 && rng() < 0.6) {
        // A felled log lying along the island, pinned by a stone.
        const len = 3.4 + rng() * 1.6;
        const lat = (rng() - 0.5) * room;
        const a = trail.poseAt(pastSign(s + len / 2, lat, len / 2 + 0.1), lat);
        const y = groundAt(a.x, a.z);
        const r = 0.2 + rng() * 0.08;
        const yaw = a.yaw + (rng() - 0.5) * 0.15;
        solid.push(part(new THREE.CylinderGeometry(r, r * 1.08, len, 9), 0x6a4526, mat4(a.x, y + r * 0.8, a.z, Math.PI / 2, yaw, 0)));
        for (let k = -2; k <= 2; k++) {
          const t = (k * len) / 5;
          obstacles.push({ x: a.x + Math.sin(yaw) * t, z: a.z + Math.cos(yaw) * t, radius: r + 0.1, minY: y - 0.5, maxY: y + r * 2, label: 'a log' });
        }
        s += len + 1.4;
        continue;
      }
      if (style === 'trees' && rng() < 0.3) {
        const lat = (rng() - 0.5) * room;
        const p = trail.poseAt(pastSign(s, lat, 1.2), lat);
        const y = groundAt(p.x, p.z);
        const h = 3.2 + rng() * 2.2;
        solid.push(part(new THREE.CylinderGeometry(0.1, 0.16, h * 0.45, 7), 0x5a3d24, mat4(p.x, y + h * 0.22, p.z)));
        const leaf = new THREE.Color(theme.palette.ground[0] ?? 0x3d6b2a).multiplyScalar(0.7);
        for (let k = 0; k < 3; k++) {
          solid.push(part(new THREE.ConeGeometry(1.1 - k * 0.28, h * 0.42, 8), leaf, mat4(p.x, y + h * (0.42 + k * 0.2), p.z, 0, rng() * 6, 0)));
        }
        obstacles.push({ x: p.x, z: p.z, radius: 0.28, minY: y - 0.5, maxY: y + h, label: 'a tree' });
        s += 4 + rng() * 2;
        continue;
      }
      if (style === 'tape') {
        // Tape posts down both island edges, with a few stones on the crown.
        for (const side of [-1, 1]) {
          const p = trail.poseAt(s, side * Math.max(0.2, g.ih - 0.35));
          const y = groundAt(p.x, p.z);
          soft.push(part(new THREE.CylinderGeometry(0.03, 0.035, 1.1, 6), 0x2b2e33, mat4(p.x, y + 0.5, p.z)));
          const q = trail.poseAt(s + 3, side * Math.max(0.2, trail.splitGeom(sp, s + 3).ih - 0.35));
          const qy = groundAt(q.x, q.z);
          const len = Math.hypot(q.x - p.x, q.z - p.z, qy - y);
          const mid = new THREE.Vector3((p.x + q.x) / 2, (y + qy) / 2 + 0.92, (p.z + q.z) / 2);
          soft.push(
            part(
              new THREE.BoxGeometry(0.02, 0.09, len),
              (Math.round(s / 3) + (side > 0 ? 1 : 0)) % 2 ? theme.accent : 0xf4f1ea,
              mat4(mid.x, mid.y, mid.z, 0, Math.atan2(q.x - p.x, q.z - p.z), 0)
            )
          );
        }
        if (rng() < 0.5) {
          const lat = (rng() - 0.5) * room;
          const r = 0.28 + rng() * 0.2;
          const p = trail.poseAt(pastSign(s + 1.5, lat, r * 1.4), lat);
          rock(p.x, p.z, r, 'the island');
        }
        s += 3;
        continue;
      }
      // Rocks (and the filler for the other styles): boulders and a scatter of stones. A boulder
      // stays inside the island's crown so it never pokes into a lane.
      const off = (rng() - 0.5) * room * 1.6;
      const r = Math.min(0.3 + rng() * 0.32, Math.max(0.18, g.ih - 0.45 - Math.abs(off)));
      const p = trail.poseAt(pastSign(s, off, r * 1.4), off);
      rock(p.x, p.z, r, 'the island rocks');
      if (rng() < 0.5) {
        const lat = (rng() - 0.5) * room * 1.8;
        const r2 = 0.12 + rng() * 0.1;
        const q = trail.poseAt(pastSign(s + 0.8, lat, r2 * 1.4), lat);
        rock(q.x, q.z, r2, 'the island rocks', false);
      }
      s += 2.4 + rng() * 2.2;
    }
    // Tufts on the island crown (visual only).
    const grassCol = new THREE.Color(theme.palette.ground[theme.palette.ground.length - 1] ?? 0x6a8a3a).multiplyScalar(0.85);
    for (let s = s1 - 2; s < s2; s += 0.9) {
      const g = trail.splitGeom(sp, s);
      if (g.ih < 0.5) continue;
      for (let k = 0; k < 2; k++) {
        const p = trail.poseAt(s + rng() * 0.8, (rng() - 0.5) * 2 * (g.ih - 0.35));
        const y = groundAt(p.x, p.z);
        const h = 0.25 + rng() * 0.3;
        soft.push(part(new THREE.ConeGeometry(0.13, h, 4), grassCol, mat4(p.x, y + h / 2 - 0.03, p.z, (rng() - 0.5) * 0.4, rng() * 6, 0)));
      }
    }

    // ---- lane feature dressing (the shared trail dressing skips lane features) -------------------
    for (const f of trail.feats) {
      if (f.split !== sp.index || f.lane === undefined) continue;
      const side = f.lane;
      const g = trail.splitGeom(sp, f.s0 + f.len / 2);
      const half = (g.hw - g.ih) / 2;
      // (A rough piece's rocks are real ones, drawn with the trail: nothing scattered over them.)
      if (f.kind === 'rocks' && f.rough === undefined) {
        const count = Math.round(f.len * 1.6);
        for (let i = 0; i < count; i++) {
          const s = f.s0 + 0.8 + rng() * (f.len - 1.6);
          const p = trail.poseAt(s, side * g.c + (rng() * 2 - 1) * half);
          const y = groundAt(p.x, p.z);
          const sc = 0.14 + rng() * rng() * 0.3;
          rockTint.copy(rockCol).multiplyScalar(0.75 + rng() * 0.5);
          soft.push(part(new THREE.DodecahedronGeometry(1, 0), rockTint, mat4(p.x, y - sc * 0.3, p.z, rng() * 0.5, rng() * 6.3, rng() * 0.5, sc * 1.4, sc * 0.42, sc)));
        }
      } else if (f.kind === 'mud') {
        for (let s = f.s0 + 2.5; s < f.s0 + f.len - 2.5; s += 3.2) {
          const p = trail.poseAt(s, side * g.c + (rng() - 0.5) * half);
          const c = new THREE.CircleGeometry(0.7 + rng() * 0.6, 12);
          c.rotateX(-Math.PI / 2);
          soft.push(part(c, 0x3a2c22, mat4(p.x, groundAt(p.x, p.z) + 0.035, p.z, 0, rng() * 6.3, 0, 1, 1, 0.6)));
        }
      }
      if ((f.kind === 'ledge' || f.kind === 'double') && f.s0 - 14 > sp.s0) {
        // Hazard board on the lane's outer verge.
        const s = f.s0 - 12;
        const pose = trail.poseAt(s);
        const p = trail.poseAt(s, side * (pose.halfW + 1.2));
        const y = groundAt(p.x, p.z);
        const face = p.yaw + Math.PI;
        soft.push(part(new THREE.CylinderGeometry(0.035, 0.045, 1.5, 8), 0x4a3524, mat4(p.x, y + 0.7, p.z)));
        soft.push(part(new THREE.BoxGeometry(0.62, 0.62, 0.04), 0xf2c21c, mat4(p.x, y + 1.6, p.z, 0, face, Math.PI / 4)));
      }
    }
  }

  const material = (): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
  if (solid.length) {
    const m = new THREE.Mesh(merge(solid), material());
    m.castShadow = true;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
  }
  if (soft.length) {
    const m = new THREE.Mesh(merge(soft), material());
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
  }
  for (const l of labels) group.add(l);
}
