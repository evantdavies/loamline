import * as THREE from 'three';
import { BuildCtx } from './bikeKit';
import { blankUvs } from './geo';

/**
 * Hoses and cables that run from the handlebar to the frame. One end turns with the bar, the
 * other is fixed to the frame, so they are re-shaped whenever the steering angle changes: each
 * point of a strand's rest path is turned about the steering axis by a share of the steering
 * angle, all of it at the lever, none at the frame port. Turning a point about the axis keeps its
 * distance from the axis, so a path that clears the head tube at rest clears it at every angle.
 *
 * All strands of a bike share one mesh; posing writes into its position buffer and allocates
 * nothing.
 */
export interface FlexHoses {
  mesh: THREE.Mesh;
  /** Rest path points (x, y, z) of every strand, in the steering-axis frame (Y = the axis). */
  rest: Float32Array;
  /** Share of the steering angle each point takes. */
  weight: Float32Array;
  /** First point and point count of each strand, and its radius. */
  first: Int32Array;
  count: Int32Array;
  radius: Float32Array;
  /** Scratch: turned points, and the four corners of the tube at each point. */
  pts: Float32Array;
  ring: Float32Array;
  attr: THREE.BufferAttribute;
  angle: number;
}

export interface Strand {
  /** Control points from the lever to the frame port, steering-axis frame, bar straight ahead. */
  path: THREE.Vector3[];
  radius: number;
  color: THREE.ColorRepresentation;
}

const SAMPLES = 16;

export function buildFlexHoses(ctx: BuildCtx, strands: Strand[], parent: THREE.Object3D): FlexHoses | null {
  if (!strands.length) return null;
  const n = strands.length;
  const total = n * SAMPLES;
  const rest = new Float32Array(total * 3);
  const weight = new Float32Array(total);
  const first = new Int32Array(n);
  const count = new Int32Array(n);
  const radius = new Float32Array(n);
  const tris = n * (SAMPLES - 1) * 8;
  const pos = new Float32Array(tris * 9);
  const col = new Float32Array(tris * 9);
  const c = new THREE.Color();
  strands.forEach((strand, si) => {
    const curve = new THREE.CatmullRomCurve3(strand.path, false, 'centripetal');
    const pts = curve.getSpacedPoints(SAMPLES - 1);
    first[si] = si * SAMPLES;
    count[si] = SAMPLES;
    radius[si] = strand.radius;
    pts.forEach((p, i) => {
      const k = (si * SAMPLES + i) * 3;
      rest[k] = p.x;
      rest[k + 1] = p.y;
      rest[k + 2] = p.z;
      // Rigid with the bar near the lever, easing to fixed at the frame.
      const f = i / (SAMPLES - 1);
      const t = Math.min(1, Math.max(0, (f - 0.22) / 0.72));
      weight[si * SAMPLES + i] = 1 - t * t * (3 - 2 * t);
    });
    c.set(strand.color);
    const v0 = si * (SAMPLES - 1) * 8 * 9;
    for (let k = 0; k < (SAMPLES - 1) * 8 * 3; k++) {
      col[v0 + k * 3] = c.r;
      col[v0 + k * 3 + 1] = c.g;
      col[v0 + k * 3 + 2] = c.b;
    }
  });
  const geo = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(pos, 3);
  attr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attr);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', blankUvs(pos.length / 3));
  const hoses: FlexHoses = { mesh: new THREE.Mesh(geo, ctx.mats.metal), rest, weight, first, count, radius, pts: new Float32Array(total * 3), ring: new Float32Array(total * 12), attr, angle: NaN };
  poseFlexHoses(hoses, 0);
  // Same attributes as every other part (flat shading ignores the normals, the far stand-in wants them).
  geo.computeVertexNormals();
  // The strands move inside this sphere at any steering angle.
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.1, 0), 0.7);
  hoses.mesh.castShadow = true;
  hoses.mesh.receiveShadow = true;
  hoses.mesh.name = 'hoses';
  parent.add(hoses.mesh);
  ctx.geos.push(geo);
  ctx.tris += tris;
  return hoses;
}

/** Re-shape the strands for a steering angle (rad). Does nothing if the angle has not changed. */
export function poseFlexHoses(h: FlexHoses, steer: number): void {
  // Half a turn either way is as far as a hose twists: past that it comes round the other side.
  let a = (steer + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  a -= Math.PI;
  if (a === h.angle) return;
  h.angle = a;
  const { rest, weight, pts, ring } = h;
  const total = weight.length;
  for (let i = 0; i < total; i++) {
    const w = a * weight[i];
    const cs = Math.cos(w);
    const sn = Math.sin(w);
    const k = i * 3;
    const x = rest[k];
    const z = rest[k + 2];
    pts[k] = x * cs + z * sn;
    pts[k + 1] = rest[k + 1];
    pts[k + 2] = -x * sn + z * cs;
  }
  const out = h.attr.array as Float32Array;
  let o = 0;
  for (let s = 0; s < h.first.length; s++) {
    const i0 = h.first[s];
    const n = h.count[s];
    const r = h.radius[s];
    // Four corners at each point: +n1, +n2, -n1, -n2, where n1 is level and n2 completes the frame.
    for (let i = 0; i < n; i++) {
      const p = (i0 + i) * 3;
      const pa = (i0 + Math.max(0, i - 1)) * 3;
      const pb = (i0 + Math.min(n - 1, i + 1)) * 3;
      let tx = pts[pb] - pts[pa];
      let ty = pts[pb + 1] - pts[pa + 1];
      let tz = pts[pb + 2] - pts[pa + 2];
      const tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;
      // n1 = t x Y (or X where the strand runs straight up).
      let n1x = -tz;
      let n1y = 0;
      let n1z = tx;
      let l = Math.sqrt(n1x * n1x + n1z * n1z);
      if (l < 0.05) {
        n1x = 0;
        n1y = tz;
        n1z = -ty;
        l = Math.sqrt(n1y * n1y + n1z * n1z) || 1;
      }
      n1x /= l;
      n1y /= l;
      n1z /= l;
      const n2x = ty * n1z - tz * n1y;
      const n2y = tz * n1x - tx * n1z;
      const n2z = tx * n1y - ty * n1x;
      const q = (i0 + i) * 12;
      ring[q] = pts[p] + n1x * r;
      ring[q + 1] = pts[p + 1] + n1y * r;
      ring[q + 2] = pts[p + 2] + n1z * r;
      ring[q + 3] = pts[p] + n2x * r;
      ring[q + 4] = pts[p + 1] + n2y * r;
      ring[q + 5] = pts[p + 2] + n2z * r;
      ring[q + 6] = pts[p] - n1x * r;
      ring[q + 7] = pts[p + 1] - n1y * r;
      ring[q + 8] = pts[p + 2] - n1z * r;
      ring[q + 9] = pts[p] - n2x * r;
      ring[q + 10] = pts[p + 1] - n2y * r;
      ring[q + 11] = pts[p + 2] - n2z * r;
    }
    for (let i = 0; i < n - 1; i++) {
      const q0 = (i0 + i) * 12;
      const q1 = q0 + 12;
      for (let k = 0; k < 4; k++) {
        const ka = k * 3;
        const kb = ((k + 1) % 4) * 3;
        // Two triangles: (a, b, c) and (a, c, d), facing outward.
        for (let c = 0; c < 3; c++) {
          const a0 = ring[q0 + ka + c];
          const b0 = ring[q0 + kb + c];
          const c1 = ring[q1 + kb + c];
          const d1 = ring[q1 + ka + c];
          out[o + c] = a0;
          out[o + 3 + c] = b0;
          out[o + 6 + c] = c1;
          out[o + 9 + c] = a0;
          out[o + 12 + c] = c1;
          out[o + 15 + c] = d1;
        }
        o += 18;
      }
    }
  }
  h.attr.needsUpdate = true;
}
