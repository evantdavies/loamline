import * as THREE from 'three';
import { LiveryPattern } from '../types';
import { UvFn } from './geo';
import { RiderKit } from './riderKit';
import { FramePalette, paintFrame, paintKit } from './liveryArt';

/**
 * The livery sheet: one small canvas texture per bike that carries every printed surface: the
 * frame's paint scheme (as a side-on drawing, once for each side so lettering reads both ways)
 * and the rider's kit (jersey, sleeves, shorts, helmet shell), each unrolled round its own axis.
 *
 * Printing is what lets a paint job be a drawing instead of a set of coloured facets: curves,
 * lettering and droplets cost no triangles and stay crisp at any tube size. Everything that is
 * not printed keeps its vertex colour and points at a white block in the corner of the sheet.
 */

/** Layout in sheet pixels at full size (the standard build draws the same sheet at half size). */
export const SHEET_W = 2048;
export const SHEET_H = 1024;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A surface unrolled round its Y axis: `y0`..`y1` is the height it covers, `girth` its rough circumference. */
export interface WrapRegion extends Rect {
  y0: number;
  y1: number;
  girth: number;
}

export const WRAP = {
  torso: { x: 0, y: 0, w: 1024, h: 384, y0: -0.085, y1: 0.615, girth: 1.02 },
  helmet: { x: 0, y: 384, w: 640, h: 256, y0: -0.15, y1: 0.165, girth: 0.82 },
  upperArm: { x: 640, y: 384, w: 192, h: 256, y0: -0.06, y1: 0.32, girth: 0.32 },
  shin: { x: 832, y: 384, w: 192, h: 256, y0: -0.07, y1: 0.45, girth: 0.34 },
  thighL: { x: 64, y: 640, w: 224, h: 384, y0: -0.1, y1: 0.49, girth: 0.5 },
  thighR: { x: 288, y: 640, w: 224, h: 384, y0: -0.1, y1: 0.49, girth: 0.5 },
  pelvis: { x: 512, y: 640, w: 512, h: 128, y0: -0.135, y1: 0.105, girth: 0.86 },
  forearmL: { x: 512, y: 768, w: 256, h: 256, y0: -0.05, y1: 0.295, girth: 0.25 },
  forearmR: { x: 768, y: 768, w: 256, h: 256, y0: -0.05, y1: 0.295, girth: 0.25 },
} as const satisfies Record<string, WrapRegion>;

export type WrapName = keyof typeof WRAP;

/** Frame drawings: the drive side (seen from -X) and the other side, mirrored. */
export const FRAME_DRIVE: Rect = { x: 1024, y: 0, w: 1024, h: 512 };
export const FRAME_OTHER: Rect = { x: 1024, y: 512, w: 1024, h: 512 };

/** An unrolled surface runs a little past a full turn at both ends, so no face has to straddle a seam. */
export const WRAP_LO = -45;
export const WRAP_SPAN = 450;

/**
 * Mapping for a surface built round its Y axis. Angles run as in the part builders (0 = +X,
 * 90 = +Z); the sheet is drawn as seen from outside, so the angle runs right to left across it.
 * `mirror` flips left and right, for the limb whose outside is on the other side.
 */
export function wrapUv(name: WrapName, mirror = false): UvFn {
  const r = WRAP[name];
  const ang = [0, 0, 0];
  return (a, b, c, out) => {
    const pts = [a, b, c];
    let ref = NaN;
    for (let i = 0; i < 3; i++) {
      const p = pts[i];
      if (p.x * p.x + p.z * p.z < 1e-10) {
        ang[i] = NaN;
        continue;
      }
      let d = (Math.atan2(p.z, mirror ? -p.x : p.x) * 180) / Math.PI;
      if (d < 0) d += 360;
      // Keep the three corners within half a turn of each other.
      if (Number.isNaN(ref)) ref = d;
      else if (d - ref > 180) d -= 360;
      else if (ref - d > 180) d += 360;
      ang[i] = d;
    }
    let sum = 0;
    let n = 0;
    for (let i = 0; i < 3; i++) {
      if (!Number.isNaN(ang[i])) {
        sum += ang[i];
        n++;
      }
    }
    const mean = n ? sum / n : 0;
    const shift = mean < 0 ? 360 : mean >= 360 ? -360 : 0;
    for (let i = 0; i < 3; i++) {
      // A corner on the axis (the middle of an end cap) takes the direction of its neighbours.
      const d = (Number.isNaN(ang[i]) ? mean : ang[i]) + shift;
      const px = r.x + ((WRAP_LO + WRAP_SPAN - d) / WRAP_SPAN) * r.w;
      const py = r.y + ((r.y1 - pts[i].y) / (r.y1 - r.y0)) * r.h;
      out[i * 2] = px / SHEET_W;
      out[i * 2 + 1] = 1 - py / SHEET_H;
    }
  };
}

/** Where the frame sits in its drawing: side view, `z0` at the left edge of the drive-side drawing, `yTop` at the top. */
export interface FrameMap {
  z0: number;
  yTop: number;
  /** Sheet pixels per metre (full-size sheet). */
  scale: number;
  /** Side-view landmarks, [z, y] in chassis space. */
  bb: [number, number];
  headTop: [number, number];
  headBot: [number, number];
  dtA: [number, number];
  dtB: [number, number];
  ttA: [number, number];
  ttB: [number, number];
  stA: [number, number];
  stB: [number, number];
  axle: [number, number];
  /** Half heights of the two main tubes at mid length. */
  dtHalf: number;
  ttHalf: number;
}

const _e1 = new THREE.Vector3();
const _e2 = new THREE.Vector3();

/**
 * Side-on projection for frame tubes. `offset` is added to positions first (the rear end is built
 * about its pivot). A face that looks toward +X takes the mirrored drawing.
 */
export function frameUv(map: FrameMap, offset?: THREE.Vector3): UvFn {
  const oy = offset ? offset.y : 0;
  const oz = offset ? offset.z : 0;
  return (a, b, c, out) => {
    _e1.subVectors(b, a);
    _e2.subVectors(c, a);
    const nx = _e1.y * _e2.z - _e1.z * _e2.y;
    const other = nx > 0;
    const r = other ? FRAME_OTHER : FRAME_DRIVE;
    const pts = [a, b, c];
    for (let i = 0; i < 3; i++) {
      const dx = (pts[i].z + oz - map.z0) * map.scale;
      const px = other ? r.x + r.w - dx : r.x + dx;
      const py = r.y + (map.yTop - (pts[i].y + oy)) * map.scale;
      out[i * 2] = px / SHEET_W;
      out[i * 2 + 1] = 1 - py / SHEET_H;
    }
  };
}

export class LiverySheet {
  public readonly texture: THREE.CanvasTexture;

  constructor(pal: FramePalette, pattern: LiveryPattern, kit: RiderKit, frame: FrameMap, hero: boolean) {
    const canvas = document.createElement('canvas');
    const k = hero ? 1 : 0.5;
    canvas.width = SHEET_W * k;
    canvas.height = SHEET_H * k;
    const c = canvas.getContext('2d')!;
    c.scale(k, k);
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, SHEET_W, SHEET_H);
    paintKit(c, kit, pattern, hero);
    for (const other of [false, true]) paintFrame(c, pal, pattern, frame, other, hero);
    // The plain block unprinted faces point at (kept clear of every region).
    c.fillStyle = '#ffffff';
    c.fillRect(0, 640, 64, 384);

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    this.texture = t;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
