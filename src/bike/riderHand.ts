import * as THREE from 'three';
import { GeoBuilder, blankUvs, v3 } from './geo';
import { RiderKit } from './riderKit';
import { Ring, Sec, domeRings, faces, plate, ringY, secRings, skin } from './riderGeo';

/**
 * A gloved hand whose fingers really close.
 *
 * The hand is one mesh (one draw call). The palm is static; every finger segment is a small
 * rigid piece whose vertices are kept in the segment's own frame and re-posed on the CPU whenever
 * the finger angles change (a few hundred vertices, no allocation, and only when something
 * moved). Normals are not touched: the materials are flat-shaded, which derives the facet normal
 * in the shader.
 *
 * Hand frame (Rider's): origin on the wrist, +Y toward the fingers, +Z out of the back of the
 * hand, +X to the rider's right. The bar runs along X through (y, z) = GRIP_Y, GRIP_Z.
 */

/** Grip centre in the hand frame: must match BODY.wristBack / wristUp in Rider.ts. */
export const GRIP_Y = 0.068;
export const GRIP_Z = -0.03;

/** Knuckle (first finger joint) position: on the circle the finger bones follow round the grip. */
const KNUCKLE_DEG = 50;
const FINGER_HALF_T = 0.009;
const BONE_R = 0.0165 + FINGER_HALF_T;
const MCP_Y = GRIP_Y + BONE_R * Math.cos((KNUCKLE_DEG * Math.PI) / 180);
const MCP_Z = GRIP_Z + BONE_R * Math.sin((KNUCKLE_DEG * Math.PI) / 180);

export const CHAIN = { index: 0, middle: 1, ring: 2, pinky: 3, thumb: 4 } as const;
export const CHAINS = 5;

interface ChainDef {
  /** Lateral position as a multiple of the inner-side sign. */
  x: number;
  halfW: number;
  len: [number, number, number];
}

const FINGERS: ChainDef[] = [
  { x: 0.0345, halfW: 0.0104, len: [0.04, 0.025, 0.021] },
  { x: 0.0115, halfW: 0.0104, len: [0.044, 0.028, 0.022] },
  { x: -0.0115, halfW: 0.0102, len: [0.041, 0.026, 0.021] },
  { x: -0.0345, halfW: 0.0094, len: [0.033, 0.02, 0.019] },
];

interface Segment {
  chain: number;
  seg: number;
  /** Stands in for this bone and the next one (standard build). */
  merged: boolean;
  start: number; // first vertex in the mesh
  count: number;
  local: Float32Array; // lx, ly, lz per vertex
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

export class RiderHand {
  public geometry: THREE.BufferGeometry;
  public triangles: number;
  /** Segment lengths per chain (metres), 3 per chain. */
  public readonly len = new Float32Array(CHAINS * 3);
  /** Thumb angles when wrapped under the grip. */
  public readonly thumbGrip = new Float32Array(3);
  public readonly thumbCurl: number;

  private segments: Segment[] = [];
  private origin = new Float32Array(CHAINS * 3);
  private basis = new Float32Array(CHAINS * 9);
  private position: THREE.BufferAttribute;
  private last = new Float32Array(CHAINS * 3).fill(1e9);

  /** `inner` = +1 for the left hand (thumb toward +X), -1 for the right. */
  constructor(kit: RiderKit, inner: number, hero: boolean) {
    const palm = new GeoBuilder();
    const s = inner;

    // ---- Palm: wrist to knuckles, cupped over the top of the grip, heel pad behind it -------
    {
      // [y, halfWidth, top z, bottom z]
      const rows: number[][] = [
        [0.0, 0.034, 0.0256, -0.0266],
        [0.028, 0.043, 0.0246, -0.034],
        [0.045, 0.0465, 0.023, -0.031],
        [0.055, 0.047, 0.021, -0.0188],
        [0.068, 0.047, 0.017, -0.0132],
        [0.08, 0.047, 0.0105, -0.0155],
        [0.091, 0.0465, 0.003, -0.0145],
      ];
      const n = 8;
      const toSec = (r: number[]): Sec => [r[0], r[1], (r[2] - r[3]) / 2, (r[2] - r[3]) / 2, (r[2] + r[3]) / 2];
      const rings: Ring[] = [
        ...domeRings(toSec(rows[0]), n, -0.02, 1, 2.2).reverse(),
        ...rows.map((r) => {
          const sec = toSec(r);
          return ringY(sec[0], sec[1], sec[2], sec[3], n, { z: sec[4], p: r[0] === 0 ? 2.2 : 3.4 });
        }),
      ];
      skin(
        palm,
        rings,
        (_i, k) => (faces(k, n, 270, 50) ? kit.glovePalm : kit.glove),
        { capStart: kit.glove, capEnd: kit.glove }
      );
      if (hero) {
        // Back-of-hand plate and a guard block over each knuckle.
        plate(palm, v3(-s * 0.003, 0.036, 0.0252), v3(0, 0.07, 1).normalize(), v3(0, 1, 0), 0.052, 0.036, 0.004, kit.knuckle, 0.88);
        plate(palm, v3(-s * 0.003, 0.036, 0.0272), v3(0, 0.07, 1).normalize(), v3(0, 1, 0), 0.026, 0.008, 0.003, kit.gloveBack);
        for (const f of FINGERS) {
          plate(palm, v3(s * f.x, 0.0805, 0.0105), v3(0, 0.55, 0.84).normalize(), v3(0, 1, 0), f.halfW * 1.7, 0.019, 0.005, kit.gloveBack, 0.82);
        }
      } else {
        plate(palm, v3(0, 0.079, 0.0105), v3(0, 0.55, 0.84).normalize(), v3(0, 1, 0), 0.086, 0.018, 0.004, kit.gloveBack);
      }
    }

    // ---- Thumb: base on the inner heel of the palm, two bones wrapping under the grip -------
    const t0 = v3(s * 0.052, 0.043, -0.0435);
    const t1 = v3(s * 0.044, GRIP_Y + 0.0023, GRIP_Z - 0.0264);
    const t2 = v3(s * 0.036, GRIP_Y + 0.024, GRIP_Z - 0.0112);
    palm.tube(v3(s * 0.024, 0.014, -0.02), t0, 0.0165, 0.0128, 6, kit.glovePalm);

    const chains: { o: THREE.Vector3; ex: THREE.Vector3; ey: THREE.Vector3; ez: THREE.Vector3; def: ChainDef }[] = [];
    FINGERS.forEach((f, i) => {
      chains[i] = { o: v3(s * f.x, MCP_Y, MCP_Z), ex: v3(1, 0, 0), ey: v3(0, 1, 0), ez: v3(0, 0, 1), def: f };
    });
    {
      const ey = _a.subVectors(t1, t0).clone().normalize();
      const ex = new THREE.Vector3().crossVectors(ey, _b.subVectors(t2, t1)).normalize();
      // Keep the thumb's back (its +Z) on the side away from the grip.
      const ez = new THREE.Vector3().crossVectors(ex, ey).normalize();
      const away = v3(0, t1.y - GRIP_Y, t1.z - GRIP_Z);
      if (ez.dot(away) < 0) {
        ex.multiplyScalar(-1);
        ez.multiplyScalar(-1);
      }
      const l1 = t0.distanceTo(t1);
      const l2 = t1.distanceTo(t2);
      chains[CHAIN.thumb] = { o: t0, ex, ey, ez, def: { x: 0, halfW: 0.0108, len: [l1, l2, 0] } };
      const d2 = _b.subVectors(t2, t1);
      this.thumbGrip[0] = 0;
      this.thumbGrip[1] = Math.atan2(d2.dot(ez), d2.dot(ey));
      this.thumbCurl = Math.sign(this.thumbGrip[1]) || -1;
    }

    // ---- Finger segments ----------------------------------------------------------------------
    const parts: { chain: number; seg: number; merged: boolean; geo: THREE.BufferGeometry }[] = [];
    for (let ci = 0; ci < CHAINS; ci++) {
      const ch = chains[ci];
      if (!ch) continue;
      const isThumb = ci === CHAIN.thumb;
      // Hero fingers have three bones. Standard fingers have two: the outer two bones are one
      // piece, aimed from the middle joint at the fingertip (four separate fingers, a third
      // fewer triangles than three-boned ones).
      const segCount = isThumb || !hero ? 2 : 3;
      for (let si = 0; si < 3; si++) {
        this.len[ci * 3 + si] = ch.def.len[si];
        if (si >= segCount) continue;
        const merged = !hero && !isThumb && si === 1;
        const L = merged ? (ch.def.len[1] + ch.def.len[2]) * 0.9 : ch.def.len[si];
        const b = new GeoBuilder();
        const lastSeg = si === segCount - 1;
        const w0 = ch.def.halfW * (1 - 0.06 * si);
        const w1 = ch.def.halfW * (1 - 0.06 * (si + 1)) * (lastSeg ? 0.86 : 1);
        const h0 = (isThumb ? 0.0098 : FINGER_HALF_T) * (1 - 0.07 * si);
        const h1 = (isThumb ? 0.0098 : FINGER_HALF_T) * (1 - 0.07 * (si + 1)) * (lastSeg ? 0.85 : 1);
        const sec = (y: number, w: number, h: number, k = 1): Ring => {
          if (!hero) {
            return [
              new THREE.Vector3(-w * k, y, h * k),
              new THREE.Vector3(w * k, y, h * k),
              new THREE.Vector3(w * k * 0.9, y, -h * k),
              new THREE.Vector3(-w * k * 0.9, y, -h * k),
            ];
          }
          return [
            new THREE.Vector3(-w * 0.58 * k, y, h * k),
            new THREE.Vector3(w * 0.58 * k, y, h * k),
            new THREE.Vector3(w * k, y, 0),
            new THREE.Vector3(w * 0.58 * k, y, -h * k),
            new THREE.Vector3(-w * 0.58 * k, y, -h * k),
            new THREE.Vector3(-w * k, y, 0),
          ];
        };
        let rings: Ring[];
        if (!hero) {
          // Each piece starts a little behind its joint, inside the piece before it.
          rings = lastSeg
            ? [sec(-h0 * 0.6, w0, h0), sec(L * 0.74, w1, h1), sec(L, w1, h1, 0.55)]
            : [sec(-h0 * 0.6, w0, h0), sec(L + h1 * 0.4, w1, h1)];
        } else {
          rings = [sec(-h0 * 0.75, w0, h0, 0.62), sec(0, w0, h0)];
          if (lastSeg) rings.push(sec(L * 0.72, w1, h1), sec(L, w1, h1, 0.6));
          else rings.push(sec(L, w1, h1), sec(L + h1 * 0.75, w1, h1, 0.62));
        }
        const m = rings[0].length;
        skin(
          b,
          rings,
          (_i, k) => {
            if (m === 4) return k === 2 ? kit.glovePalm : kit.glove;
            return k >= 2 && k <= 4 ? kit.glovePalm : kit.glove;
          },
          { capStart: kit.glove, capEnd: lastSeg ? kit.glovePalm : kit.glove }
        );
        if (hero && !isThumb) {
          // Armour pads along the back of the finger.
          const col = si === 0 ? kit.knuckle : si === 1 ? kit.gloveBack : kit.knuckle;
          if (si < 2) plate(b, v3(0, L * 0.52, h0 + 0.0006), v3(0, 0, 1), v3(0, 1, 0), w0 * 1.12, L * (si === 0 ? 0.56 : 0.5), 0.003, col);
        }
        if (hero && isThumb && si === 1) {
          plate(b, v3(0, L * 0.5, h0 + 0.0006), v3(0, 0, 1), v3(0, 1, 0), w0 * 1.1, L * 0.5, 0.003, kit.knuckle);
        }
        parts.push({ chain: ci, seg: si, merged, geo: b.build() });
      }
      this.origin.set([ch.o.x, ch.o.y, ch.o.z], ci * 3);
      this.basis.set([ch.ex.x, ch.ex.y, ch.ex.z, ch.ey.x, ch.ey.y, ch.ey.z, ch.ez.x, ch.ez.y, ch.ez.z], ci * 9);
    }

    // ---- Assemble one geometry ---------------------------------------------------------------
    const palmGeo = palm.build();
    const palmPos = palmGeo.getAttribute('position').array as Float32Array;
    const palmCol = palmGeo.getAttribute('color').array as Float32Array;
    let verts = palmPos.length / 3;
    for (const p of parts) verts += p.geo.getAttribute('position').count;
    const pos = new Float32Array(verts * 3);
    const col = new Float32Array(verts * 3);
    pos.set(palmPos, 0);
    col.set(palmCol, 0);
    let at = palmPos.length / 3;
    for (const p of parts) {
      const lp = p.geo.getAttribute('position').array as Float32Array;
      const lc = p.geo.getAttribute('color').array as Float32Array;
      col.set(lc, at * 3);
      this.segments.push({ chain: p.chain, seg: p.seg, merged: p.merged, start: at, count: lp.length / 3, local: new Float32Array(lp) });
      at += lp.length / 3;
      p.geo.dispose();
    }
    palmGeo.dispose();
    this.geometry = new THREE.BufferGeometry();
    this.position = new THREE.BufferAttribute(pos, 3);
    this.position.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    // (Same attributes as every other part, so a far stand-in can merge the hand with them.)
    this.geometry.setAttribute('uv', blankUvs(verts));
    this.triangles = verts / 3;

    // Bind pose: closed on the grip. (Also what a far stand-in bake or a static copy will see.)
    const bind = new Float32Array(CHAINS * 3);
    this.gripAngles(0.0165, bind);
    this.pose(bind);
    this.geometry.computeVertexNormals();
    this.geometry.computeBoundingSphere();
    this.geometry.computeBoundingBox();
  }

  /**
   * Absolute bone angles (radians, in each finger's bending plane; 0 = straight out along the
   * hand, negative = curled toward the palm) for all fingers wrapped round a grip of this radius.
   */
  public gripAngles(gripRadius: number, out: Float32Array): void {
    const R = gripRadius + FINGER_HALF_T;
    for (let c = 0; c < 4; c++) {
      // Each bone is a chord of the circle of radius R about the grip axis.
      let phi = Math.atan2(MCP_Z - GRIP_Z, MCP_Y - GRIP_Y);
      for (let k = 0; k < 3; k++) {
        const L = this.len[c * 3 + k];
        const sub = 2 * Math.asin(Math.min(0.999, L / (2 * R)));
        out[c * 3 + k] = phi - sub / 2 - Math.PI / 2;
        phi -= sub;
      }
    }
    out[CHAIN.thumb * 3] = this.thumbGrip[0];
    out[CHAIN.thumb * 3 + 1] = this.thumbGrip[1];
    out[CHAIN.thumb * 3 + 2] = 0;
  }

  /**
   * Index finger hooked over a brake blade. (py, pz) is the point on the blade's front face
   * where the finger rests, in the hand frame. Writes the three index angles into `out`.
   */
  public leverAngles(py: number, pz: number, out: Float32Array): void {
    const c = CHAIN.index;
    const l1 = this.len[c * 3];
    const l2 = this.len[c * 3 + 1];
    const l3 = this.len[c * 3 + 2];
    // The finger drapes over the blade: first bone forward from the knuckle, second down the
    // blade's front face, the last hooked back under it. The joint between the last two sits
    // just in front of and below the blade.
    // (Measured against the blade: with these offsets the second bone lies on its front face and
    // the last bone runs back along its underside, in contact from joint to fingertip.)
    const th3 = -3.2;
    const dy = py + 0.0065 - MCP_Y;
    const dz = pz - 0.0115 - MCP_Z;
    const dist = Math.hypot(dy, dz);
    const d = Math.min(l1 + l2 - 0.0005, Math.max(Math.abs(l1 - l2) + 0.0005, dist));
    const base = Math.atan2(dz, dy);
    const alpha = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const th1 = base + alpha;
    const jy = Math.cos(th1) * l1;
    const jz = Math.sin(th1) * l1;
    const ey = Math.cos(base) * d - jy;
    const ez = Math.sin(base) * d - jz;
    out[c * 3] = th1;
    out[c * 3 + 1] = Math.atan2(ez, ey);
    out[c * 3 + 2] = th3;
  }

  /** Re-pose the finger vertices. `angles` holds 3 absolute bone angles per chain. */
  public pose(angles: Float32Array): void {
    let diff = 0;
    for (let i = 0; i < CHAINS * 3; i++) diff += Math.abs(angles[i] - this.last[i]);
    if (diff < 2e-4) return;
    this.last.set(angles);
    const pos = this.position.array as Float32Array;
    const O = this.origin;
    const B = this.basis;
    for (let si = 0; si < this.segments.length; si++) {
      const sg = this.segments[si];
      const c = sg.chain;
      // Joint position in the chain's bending plane.
      let u = 0;
      let w = 0;
      for (let k = 0; k < sg.seg; k++) {
        const th = angles[c * 3 + k];
        u += Math.cos(th) * this.len[c * 3 + k];
        w += Math.sin(th) * this.len[c * 3 + k];
      }
      let th = angles[c * 3 + sg.seg];
      if (sg.merged && c !== CHAIN.index) {
        // Aim at where the fingertip of a three-boned finger would be. (The index finger keeps
        // its middle bone's direction: down the front of the brake blade.)
        const t2 = angles[c * 3 + sg.seg + 1];
        const l1 = this.len[c * 3 + sg.seg];
        const l2 = this.len[c * 3 + sg.seg + 1];
        th = Math.atan2(Math.sin(th) * l1 + Math.sin(t2) * l2, Math.cos(th) * l1 + Math.cos(t2) * l2);
      }
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      const ox = O[c * 3];
      const oy = O[c * 3 + 1];
      const oz = O[c * 3 + 2];
      const exx = B[c * 9];
      const exy = B[c * 9 + 1];
      const exz = B[c * 9 + 2];
      const eyx = B[c * 9 + 3];
      const eyy = B[c * 9 + 4];
      const eyz = B[c * 9 + 5];
      const ezx = B[c * 9 + 6];
      const ezy = B[c * 9 + 7];
      const ezz = B[c * 9 + 8];
      const loc = sg.local;
      let o = sg.start * 3;
      for (let i = 0; i < sg.count; i++) {
        const lx = loc[i * 3];
        const ly = loc[i * 3 + 1];
        const lz = loc[i * 3 + 2];
        const pu = u + ly * cs - lz * sn;
        const pw = w + ly * sn + lz * cs;
        pos[o++] = ox + exx * lx + eyx * pu + ezx * pw;
        pos[o++] = oy + exy * lx + eyy * pu + ezy * pw;
        pos[o++] = oz + exz * lx + eyz * pu + ezz * pw;
      }
    }
    this.position.needsUpdate = true;
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}
