import * as THREE from 'three';
import { LiveryConfig } from '../types';
import { BikeDesign } from './bikeDesign';
import { Geom } from './bikeGeom';
import { SAND } from './bikeKit';
import { ColorArg, GeoBuilder, PipeNode, PipeOpts, Section, UvFn } from './geo';
import { FramePalette, frameColorAt } from './liveryArt';
import { FRAME_DRIVE, FrameMap, frameUv } from './liverySheet';

const WHITE = new THREE.Color(1, 1, 1);

/**
 * Livery painter. The frame's paint scheme is a drawing on the bike's livery sheet (see
 * liverySheet / liveryArt), projected onto the tubes from the side like a decal set laid over
 * the whole frame: a band that crosses the down tube lines up with the one on the top tube, and
 * lettering, droplets and camouflage shapes cost no geometry. This class holds the scheme's
 * colours, maps tubes onto the drawing and colours the small parts that are not printed.
 */
export class Paint implements FramePalette {
  public primary: THREE.Color;
  public accent: THREE.Color;
  public deep: THREE.Color;
  public white = new THREE.Color(SAND);
  public decal: THREE.Color;
  public onAccent: THREE.Color;
  public pattern: LiveryConfig['pattern'];
  /** Where the frame sits on the sheet (set by `setFrame`). */
  public frame!: FrameMap;

  private uvFrame!: UvFn;
  private uvRear!: UvFn;
  /** True while the rear end is being built: its parts are modelled about the swingarm pivot. */
  public rear = false;
  private pivot = new THREE.Vector3();

  constructor(livery: LiveryConfig) {
    this.primary = new THREE.Color(livery.primaryColor);
    this.accent = new THREE.Color(livery.accentColor);
    this.deep = this.primary.clone().multiplyScalar(0.32).lerp(new THREE.Color('#14181d'), 0.45);
    this.pattern = livery.pattern;
    const dark = new THREE.Color('#1c1f23');
    const hslA = { h: 0, s: 0, l: 0 };
    const hslP = { h: 0, s: 0, l: 0 };
    this.accent.getHSL(hslA);
    this.primary.getHSL(hslP);
    const close = (a: { h: number; l: number }, b: { h: number; l: number }): boolean => Math.abs(a.l - b.l) < 0.14 && (Math.abs(a.h - b.h) < 0.06 || a.l < 0.12 || a.l > 0.9);
    // Lettering takes the accent unless it would vanish into the paint under it.
    this.decal = close(hslA, hslP) ? (hslP.l > 0.5 ? dark.clone() : this.white.clone()) : this.accent.clone();
    this.onAccent = close(hslA, hslP) ? this.decal.clone() : hslA.l > 0.82 ? this.primary.clone() : hslA.l > 0.45 ? dark.clone() : this.white.clone();
    if (hslA.l > 0.82 && hslP.l > 0.7) this.onAccent = dark.clone();
  }

  /** Lay the frame out on the sheet: the side view of the whole frame, fitted to its drawing. */
  public setFrame(g: Geom, d: BikeDesign): void {
    const z0 = g.rearAxle.z - 0.07;
    const z1 = g.headTop.z + 0.1;
    const yBot = Math.min(g.bb.y, g.rearAxle.y) - 0.07;
    const yTop = Math.max(g.headTop.y, g.seatTop.y) + 0.05;
    const zy = (p: THREE.Vector3): [number, number] => [p.z, p.y];
    this.frame = {
      z0,
      yTop,
      scale: Math.min(FRAME_DRIVE.w / (z1 - z0), FRAME_DRIVE.h / (yTop - yBot)),
      bb: zy(g.bb),
      headTop: zy(g.headTop),
      headBot: zy(g.headBot),
      dtA: zy(g.dtBB),
      dtB: zy(g.dtHead),
      ttA: zy(g.ttSeat),
      ttB: zy(g.ttHead),
      stA: zy(g.seatBase),
      stB: zy(g.seatTop),
      axle: zy(g.rearAxle),
      dtHalf: (d.downTube[1] + d.downTube[2]) / 2,
      ttHalf: (d.topTube[1] + d.topTube[2]) / 2,
    };
    this.pivot.copy(g.pivot);
    this.uvFrame = frameUv(this.frame);
    this.uvRear = frameUv(this.frame, this.pivot);
  }

  /** A painted frame tube: printed from the sheet. */
  public pipe(builder: GeoBuilder, nodes: PipeNode[], sec: Section, opts: PipeOpts = {}): void {
    builder.printed(this.rear ? this.uvRear : this.uvFrame, () => builder.pipe(nodes, sec, WHITE, opts));
  }

  /** Run `fn` with the builder printing from the frame drawing (plates, shells, bosses). */
  public print(builder: GeoBuilder, fn: (white: THREE.Color) => void): void {
    builder.printed(this.rear ? this.uvRear : this.uvFrame, () => fn(WHITE));
  }

  /** Colour for a small unprinted part (a tab, a boss) at a point in chassis space. */
  public at(p: THREE.Vector3): ColorArg {
    return frameColorAt(this, this.pattern, this.frame, p.z, p.y);
  }

  /**
   * The house mark: three slanted bars, stuck on a flat side face. `o` is the mark's rear lower
   * corner, `dir` runs along the tube, `up` across it, `nrm` points out of the surface.
   */
  public mark(builder: GeoBuilder, o: THREE.Vector3, dir: THREE.Vector3, up: THREE.Vector3, nrm: THREE.Vector3, size: number, color: ColorArg = this.decal): void {
    const lift = 0.0008;
    const widths = [1.5, 0.9, 0.45];
    let x = 0;
    const lean = 0.5 * size;
    const ref = o.clone().addScaledVector(nrm, -0.05);
    for (const w of widths) {
      const p = (dx: number, dy: number): THREE.Vector3 =>
        o
          .clone()
          .addScaledVector(dir, (x + dx) * size + dy * lean)
          .addScaledVector(up, dy * size)
          .addScaledVector(nrm, lift);
      builder.quad(p(0, 0), p(w, 0), p(w, 1), p(0, 1), color, ref);
      x += w + 0.42;
    }
  }
}
