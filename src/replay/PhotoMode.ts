/**
 * Photo mode: the world holds still, the camera comes off the bike, and the player frames a shot.
 *
 * Entered from the pause menu (solo run) or the replay viewer. Everything it changes (camera, post
 * grade, exposure, rider visibility, helmet-cam head, replay clock, bike pose) is saved on entry and
 * put back on exit. Loaded with import() from CaptureUI.
 */
import * as THREE from 'three';
import type { GameEngine } from '../engine/GameEngine';
import type { PostState } from '../engine/PostFx';
import { getZoneMeta } from '../data/zones';
import type { BikePhysicsState, ReplayFrame } from '../types';
import { downloadBlob, shareBlob, canShareFiles, fileStamp } from './captureShared';
import { navState } from '../ui/navState';

export type LookId = 'natural' | 'warm' | 'cool' | 'faded' | 'mono' | 'punchy';

export const LOOKS: Record<LookId, { label: string; post: Partial<PostState> }> = {
  natural: { label: 'Natural', post: { saturation: 1.12, contrast: 1.05, tint: [1, 1, 1], lift: 0 } },
  warm: { label: 'Warm', post: { saturation: 1.18, contrast: 1.07, tint: [1.1, 1.0, 0.84], lift: 0 } },
  cool: { label: 'Cool', post: { saturation: 1.0, contrast: 1.06, tint: [0.88, 0.98, 1.12], lift: 0 } },
  faded: { label: 'Faded', post: { saturation: 0.78, contrast: 0.86, tint: [1.03, 1.0, 0.95], lift: 0.1 } },
  mono: { label: 'Mono', post: { saturation: 0, contrast: 1.18, tint: [1, 1, 1], lift: 0 } },
  punchy: { label: 'High contrast', post: { saturation: 1.3, contrast: 1.38, tint: [1, 1, 1], lift: 0 } },
};

/** How far back a run can be scrubbed (the recorder holds more, but older moments have scrolled away). */
export const RUN_SCRUB_SECONDS = 15;
const MIN_DIST = 0.8;
const MAX_DIST = 30;
const MAX_PAN = 14;
const CAM_CLEARANCE = 0.25;
/** Largest capture, in pixels: 4K-ish. Keeps the 2x shot from running a phone out of GPU memory. */
const MAX_CAPTURE_PIXELS = 3840 * 2160;

export interface PhotoOptions {
  /** Pose the bike at this recorded time on entry (replay viewer / highlight). */
  startTime?: number;
  onClose?: () => void;
}

interface SavedState {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  up: THREE.Vector3;
  fov: number;
  zoom: number;
  near: number;
  far: number;
  view: THREE.PerspectiveCamera['view'];
  post: PostState;
  exposure: number;
  riderVisible: boolean | null;
  firstPerson: boolean;
  replayTime: number;
  replayPlaying: boolean;
}

/** Capture size for a scale (1 = screen resolution, 2 = double), clamped to what the GPU allows. */
export function captureSize(cssW: number, cssH: number, dpr: number, scale: number, maxSide: number): { w: number; h: number; clamped: boolean } {
  let w = Math.max(1, Math.round(cssW * dpr * scale));
  let h = Math.max(1, Math.round(cssH * dpr * scale));
  let k = 1;
  if (w > maxSide || h > maxSide) k = Math.min(maxSide / w, maxSide / h);
  if (w * h * k * k > MAX_CAPTURE_PIXELS) k = Math.min(k, Math.sqrt(MAX_CAPTURE_PIXELS / (w * h)));
  if (k < 1) {
    w = Math.max(1, Math.floor(w * k));
    h = Math.max(1, Math.floor(h * k));
  }
  return { w, h, clamped: k < 1 };
}

export class PhotoMode {
  private saved: SavedState;
  private el: HTMLElement;
  private stage: HTMLElement;
  private panel: HTMLElement;
  private captionEl: HTMLElement;
  private statusEl: HTMLElement | null = null;
  private offs: Array<() => void> = [];
  private closed = false;

  // Orbit rig around the bike.
  private yaw = 0;
  private pitch = 0.25;
  private dist = 5;
  private pan = new THREE.Vector3();
  private fov = 50;
  private roll = 0; // degrees
  private look: LookId = 'natural';
  private vignette = 0.3;
  private exposureEv = 0;
  private riderOn = true;
  private captionOn = true;
  private controlsHidden = false;
  private scale: 1 | 2 = 1;
  private busy = false;

  // Time scrub.
  private frames: ReplayFrame[];
  private t0 = 0;
  private t1 = 0;
  private t = 0;
  /** False until the player scrubs: the bike keeps its live pose (exact restore on exit). */
  private posed = false;
  private pose: BikePhysicsState | null = null;

  // Pointer gestures.
  private pointers = new Map<number, { x: number; y: number; pan: boolean }>();
  private pinchDist = 0;
  private tap: { x: number; y: number; at: number } | null = null;
  private padPrev: boolean[] = [];
  private urls: string[] = [];
  private target = new THREE.Vector3();
  private tmp = new THREE.Vector3();

  constructor(
    private engine: GameEngine,
    layer: HTMLElement,
    private opts: PhotoOptions = {}
  ) {
    const { camera, post, renderer } = engine.view;
    const bike = engine.captureBike;
    const riderGroup = riderOf(bike);
    this.saved = {
      pos: camera.position.clone(),
      quat: camera.quaternion.clone(),
      up: camera.up.clone(),
      fov: camera.fov,
      zoom: camera.zoom,
      near: camera.near,
      far: camera.far,
      view: camera.view ? { ...camera.view } : null,
      post: post.getState(),
      exposure: renderer.toneMappingExposure,
      riderVisible: riderGroup ? riderGroup.visible : null,
      firstPerson: engine.mode === 'riding' ? engine.profile.settings.cameraMode === 'first_person' : engine.replayCam === 'helmet',
      replayTime: engine.replayTime,
      replayPlaying: engine.replayPlaying,
    };

    // Freeze.
    engine.captureHold = 'photo';
    bike.setFirstPerson(false);
    camera.clearViewOffset();
    this.vignette = this.saved.post.vignette;
    this.fov = Math.round(camera.fov);

    // Scrub range.
    this.frames = engine.getCaptureFrames();
    if (this.frames.length > 1) {
      const last = this.frames[this.frames.length - 1].t;
      const first = this.frames[0].t;
      this.t0 = engine.mode === 'replay' ? first : Math.max(first, last - RUN_SCRUB_SECONDS);
      this.t1 = last;
      this.t = engine.mode === 'replay' ? clamp(engine.replayTime, first, last) : last;
    }

    // Orbit from where the game camera was, so the first view is the one the player paused on.
    this.focusPoint(this.target);
    const off = this.tmp.copy(camera.position).sub(this.target);
    this.dist = clamp(off.length(), MIN_DIST, MAX_DIST);
    this.yaw = Math.atan2(off.x, off.z);
    this.pitch = clamp(Math.asin(clamp(off.y / Math.max(0.001, off.length()), -1, 1)), -0.4, 1.45);
    if (off.length() < 1.2) {
      // Helmet cam: start from a three-quarter view instead of inside the rider's head.
      this.yaw = bike.root.rotation.y + Math.PI * 0.8;
      this.pitch = 0.22;
      this.dist = 4.2;
    }

    this.el = document.createElement('div');
    this.el.className = 'cap-photo';
    this.el.innerHTML = this.html();
    layer.appendChild(this.el);
    this.stage = this.el.querySelector('.cap-stage') as HTMLElement;
    this.panel = this.el.querySelector('.cap-panel') as HTMLElement;
    this.captionEl = this.el.querySelector('.cap-caption') as HTMLElement;
    this.statusEl = this.el.querySelector('.cap-status');
    document.body.classList.add('ll-capture-on');

    this.bind();
    if (opts.startTime !== undefined && this.frames.length > 1) this.scrubTo(opts.startTime);
    this.applyPost();
    this.updateCaption();
    this.updateCamera();
  }

  // ================================================================ lifecycle
  /** Leave photo mode. `restore` false = the engine already switched mode: only undo what is ours. */
  public close(restore = true): void {
    if (this.closed) return;
    this.closed = true;
    for (const off of this.offs) off();
    this.offs = [];
    const eng = this.engine;
    const { camera, post, renderer } = eng.view;
    const s = this.saved;
    camera.position.copy(s.pos);
    camera.quaternion.copy(s.quat);
    camera.up.copy(s.up);
    camera.fov = s.fov;
    camera.zoom = s.zoom;
    camera.near = s.near;
    camera.far = s.far;
    camera.view = s.view ? { ...s.view } : null;
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    post.setState(s.post);
    renderer.toneMappingExposure = s.exposure;
    const rider = riderOf(eng.captureBike);
    if (rider && s.riderVisible !== null) rider.visible = s.riderVisible;
    if (restore) {
      eng.captureBike.setFirstPerson(s.firstPerson);
      if (eng.mode === 'replay') {
        eng.replayTime = s.replayTime;
        eng.replayPlaying = s.replayPlaying;
        if (this.posed && eng.activeReplay) eng.poseBikeAt(eng.activeReplay.frames, s.replayTime);
      } else if (this.posed) {
        eng.poseBikeAt(null, 0);
      }
      // Keys pressed in photo mode never reached the game; drop any edge the input layer saw anyway.
      try {
        eng.input.poll(0.001, eng.profile.settings);
      } catch {
        /* ignore */
      }
    }
    eng.captureHold = false;
    document.body.classList.remove('ll-capture-on');
    this.el.remove();
    for (const u of this.urls) URL.revokeObjectURL(u);
    this.urls = [];
    this.opts.onClose?.();
  }

  /** Test hook: the numbers that drive the shot. */
  public get debugState() {
    return {
      yaw: this.yaw,
      pitch: this.pitch,
      dist: this.dist,
      fov: this.fov,
      roll: this.roll,
      look: this.look,
      vignette: this.vignette,
      exposureEv: this.exposureEv,
      t: this.t,
      t0: this.t0,
      t1: this.t1,
      posed: this.posed,
      riderOn: this.riderOn,
      captionOn: this.captionOn,
    };
  }

  // ================================================================ markup
  private html(): string {
    const hasFrames = this.frames.length > 1 && this.t1 - this.t0 > 0.05;
    const replay = this.engine.mode === 'replay';
    const looks = (Object.keys(LOOKS) as LookId[])
      .map((id) => `<button class="pill-btn${id === this.look ? ' active' : ''}" data-look="${id}">${LOOKS[id].label}</button>`)
      .join('');
    const share = canShareFiles();
    return `
      <div class="cap-stage" aria-label="Drag to orbit, right-drag or shift-drag to pan, wheel or pinch to zoom"></div>
      <div class="cap-caption"><b>LOAMLINE</b><span class="cap-cap-trail"></span><span class="cap-cap-stat"></span></div>
      <div class="cap-hidden-hint">Tap or press H to show the controls</div>
      <div class="cap-panel pointer-auto" role="dialog" aria-label="Photo mode">
        <div class="cap-head">
          <div>
            <div class="panel-eyebrow">${replay ? 'Replay' : 'Paused run'}</div>
            <h2>Photo Mode</h2>
          </div>
          <button class="btn btn-sm ghost-close" data-ph="exit" title="Leave photo mode (Esc)">Done</button>
        </div>
        <div class="cap-body">
          <section class="cap-sec">
            <div class="cap-lbl">Moment <span class="cap-val" data-val="time"></span></div>
            ${
              hasFrames
                ? `<div class="cap-row">
                    <button class="pill-btn cap-step" data-ph="back" title="Back a frame (,)">◀</button>
                    <input class="ui-range cap-range" data-in="time" type="range" min="${this.t0}" max="${this.t1}" step="0.01" value="${this.t}" />
                    <button class="pill-btn cap-step" data-ph="fwd" title="Forward a frame (.)">▶</button>
                  </div>
                  <div class="cap-note">${replay ? 'The whole replay' : `The last ${Math.round(this.t1 - this.t0)} seconds of this run`}: find the top of the jump.</div>`
                : `<div class="cap-note">Nothing recorded yet: roll through the start gate first.</div>`
            }
          </section>
          <section class="cap-sec">
            <div class="cap-lbl">Lens <span class="cap-val" data-val="fov"></span></div>
            <input class="ui-range cap-range" data-in="fov" type="range" min="15" max="100" step="1" value="${this.fov}" />
            <div class="cap-lbl">Tilt <span class="cap-val" data-val="roll"></span></div>
            <input class="ui-range cap-range" data-in="roll" type="range" min="-35" max="35" step="1" value="0" />
            <div class="cap-row cap-wrap">
              <button class="pill-btn" data-ph="reset">Reset view</button>
              <button class="pill-btn${this.riderOn ? ' active' : ''}" data-ph="rider">Rider</button>
            </div>
          </section>
          <section class="cap-sec">
            <div class="cap-lbl">Look</div>
            <div class="cap-row cap-wrap">${looks}</div>
            <div class="cap-lbl">Vignette <span class="cap-val" data-val="vignette"></span></div>
            <input class="ui-range cap-range" data-in="vignette" type="range" min="0" max="1" step="0.01" value="${this.vignette}" />
            <div class="cap-lbl">Exposure <span class="cap-val" data-val="exposure"></span></div>
            <input class="ui-range cap-range" data-in="exposure" type="range" min="-1.5" max="1.5" step="0.05" value="0" />
          </section>
          <section class="cap-sec">
            <div class="cap-row cap-wrap">
              <button class="pill-btn${this.captionOn ? ' active' : ''}" data-ph="caption">Caption</button>
              <button class="pill-btn" data-ph="hide">Hide controls</button>
            </div>
          </section>
          <section class="cap-sec cap-shoot">
            <div class="cap-lbl">Size <span class="cap-val" data-val="size"></span></div>
            <div class="cap-row">
              <button class="pill-btn active" data-scale="1">Screen</button>
              <button class="pill-btn" data-scale="2">2×</button>
            </div>
            <div class="cap-row">
              <button class="btn lime cap-grow" data-ph="save">Save PNG</button>
              ${share ? `<button class="btn" data-ph="share">Share</button>` : ''}
            </div>
            <div class="cap-status" role="status"></div>
          </section>
          <div class="cap-keys">Drag: orbit · Right/Shift-drag: pan · Wheel: zoom · <kbd>,</kbd><kbd>.</kbd> scrub · <kbd>Enter</kbd> save · <kbd>H</kbd> hide · <kbd>Esc</kbd> done<br />Pad: sticks orbit / pan · triggers zoom · bumpers scrub · A save · Y hide · B done</div>
        </div>
      </div>`;
  }

  // ================================================================ input
  private bind(): void {
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
      el.addEventListener(type, fn as EventListener, o);
      this.offs.push(() => el.removeEventListener(type, fn as EventListener, o));
    };

    // Buttons and sliders.
    on(this.panel, 'click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!b) return;
      const act = b.dataset.ph;
      if (b.dataset.look) this.setLook(b.dataset.look as LookId);
      if (b.dataset.scale) {
        this.scale = b.dataset.scale === '2' ? 2 : 1;
        this.panel.querySelectorAll('[data-scale]').forEach((x) => x.classList.toggle('active', x === b));
        this.updateLabels();
      }
      if (act === 'exit') this.close();
      else if (act === 'back') this.scrubTo(this.t - 0.05);
      else if (act === 'fwd') this.scrubTo(this.t + 0.05);
      else if (act === 'reset') this.resetView();
      else if (act === 'rider') {
        this.riderOn = !this.riderOn;
        b.classList.toggle('active', this.riderOn);
        const r = riderOf(this.engine.captureBike);
        if (r) r.visible = this.riderOn;
      } else if (act === 'caption') {
        this.captionOn = !this.captionOn;
        b.classList.toggle('active', this.captionOn);
        this.updateCaption();
      } else if (act === 'hide') this.setHidden(true);
      else if (act === 'save') void this.capture('download');
      else if (act === 'share') void this.capture('share');
    });
    on(this.panel, 'input', (e) => {
      const inp = e.target as HTMLInputElement;
      const v = parseFloat(inp.value);
      if (!Number.isFinite(v)) return;
      switch (inp.dataset.in) {
        case 'time':
          this.scrubTo(v);
          break;
        case 'fov':
          this.fov = clamp(v, 15, 100);
          break;
        case 'roll':
          this.roll = clamp(v, -35, 35);
          break;
        case 'vignette':
          this.vignette = clamp(v, 0, 1);
          this.applyPost();
          break;
        case 'exposure':
          this.exposureEv = clamp(v, -1.5, 1.5);
          this.applyPost();
          break;
      }
      this.updateLabels();
    });

    // Camera gestures on the stage.
    on(this.stage, 'pointerdown', (e) => {
      try {
        this.stage.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic or already-gone pointer */
      }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey || e.button === 1 });
      if (this.pointers.size === 2) this.pinchDist = this.pinchSpan();
      this.tap = this.pointers.size === 1 ? { x: e.clientX, y: e.clientY, at: performance.now() } : null;
    });
    on(this.stage, 'pointermove', (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (this.pointers.size >= 2) {
        // Two fingers: move the centroid to pan, spread to zoom.
        const before = this.centroid();
        p.x = e.clientX;
        p.y = e.clientY;
        const after = this.centroid();
        this.panBy(after.x - before.x, after.y - before.y);
        const span = this.pinchSpan();
        if (this.pinchDist > 0 && span > 0) this.dollyBy(this.pinchDist / span);
        this.pinchDist = span;
      } else {
        p.x = e.clientX;
        p.y = e.clientY;
        if (p.pan || e.shiftKey) this.panBy(dx, dy);
        else this.orbitBy(dx, dy);
      }
      if (this.tap && Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) > 8) this.tap = null;
    });
    const up = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return;
      if (this.pointers.size < 2) this.pinchDist = 0;
      if (e.type === 'pointerup' && this.tap && this.controlsHidden && performance.now() - this.tap.at < 400) this.setHidden(false);
      this.tap = null;
    };
    on(this.stage, 'pointerup', up);
    on(this.stage, 'pointercancel', up);
    on(this.stage, 'contextmenu', (e) => e.preventDefault());
    on(this.stage, 'wheel', (e) => {
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      this.dollyBy(Math.pow(1.0015, clamp(d, -400, 400)));
    }, { passive: false });

    // Keys: handled here and kept from the game's input layer.
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT' && (e.target as HTMLInputElement).type !== 'range') return;
      let used = true;
      const step = e.shiftKey ? 0.2 : 0.05;
      switch (e.code) {
        case 'Escape':
          this.close();
          break;
        case 'KeyH':
          this.setHidden(!this.controlsHidden);
          break;
        case 'Enter':
        case 'NumpadEnter':
          void this.capture('download');
          break;
        case 'Comma':
          this.scrubTo(this.t - step);
          break;
        case 'Period':
          this.scrubTo(this.t + step);
          break;
        case 'ArrowLeft':
          this.orbitBy(-24, 0);
          break;
        case 'ArrowRight':
          this.orbitBy(24, 0);
          break;
        case 'ArrowUp':
          this.orbitBy(0, -18);
          break;
        case 'ArrowDown':
          this.orbitBy(0, 18);
          break;
        case 'Equal':
        case 'NumpadAdd':
          this.dollyBy(0.9);
          break;
        case 'Minus':
        case 'NumpadSubtract':
          this.dollyBy(1.1);
          break;
        default:
          used = false;
      }
      // Nothing typed in photo mode reaches the game (no stray pause toggles, hops or restarts).
      e.stopPropagation();
      if (used) e.preventDefault();
    };
    window.addEventListener('keydown', key, true);
    this.offs.push(() => window.removeEventListener('keydown', key, true));

    // Per frame: gamepad, camera.
    this.offs.push(this.engine.events.onFrame((dt) => this.frame(dt)));
    // The engine left this screen under us (menu, new run, a room event): let go without restoring a stale state.
    this.offs.push(
      this.engine.events.on((e) => {
        if (e.type === 'mode') this.close(false);
        else if (e.type === 'pause' && !e.paused) this.close(false);
      })
    );
    const onResize = () => this.updateCaption();
    window.addEventListener('resize', onResize);
    this.offs.push(() => window.removeEventListener('resize', onResize));
    this.updateLabels();
  }

  private centroid(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    for (const p of this.pointers.values()) {
      x += p.x;
      y += p.y;
    }
    const n = Math.max(1, this.pointers.size);
    return { x: x / n, y: y / n };
  }

  private pinchSpan(): number {
    const ps = [...this.pointers.values()];
    return ps.length < 2 ? 0 : Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
  }

  private orbitBy(dx: number, dy: number): void {
    this.yaw -= dx * 0.008;
    this.pitch = clamp(this.pitch + dy * 0.006, -0.4, 1.45);
  }

  private panBy(dx: number, dy: number): void {
    const cam = this.engine.view.camera;
    const k = (this.dist * 2 * Math.tan(THREE.MathUtils.degToRad(this.fov) / 2)) / Math.max(1, window.innerHeight);
    const right = this.tmp.set(1, 0, 0).applyQuaternion(cam.quaternion);
    this.pan.addScaledVector(right, -dx * k);
    const upV = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    this.pan.addScaledVector(upV, dy * k);
    if (this.pan.length() > MAX_PAN) this.pan.setLength(MAX_PAN);
  }

  private dollyBy(f: number): void {
    if (!Number.isFinite(f) || f <= 0) return;
    this.dist = clamp(this.dist * f, MIN_DIST, MAX_DIST);
  }

  private pollPad(dt: number): void {
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads ?? []).find((p) => p && p.connected);
    if (!pad) return;
    const dz = (v: number | undefined) => (v === undefined || Math.abs(v) < 0.15 ? 0 : v);
    const ax = pad.axes;
    const lx = dz(ax[0]);
    const ly = dz(ax[1]);
    const rx = dz(ax[2]);
    const ry = dz(ax[3]);
    if (lx || ly) this.orbitBy(lx * 380 * dt, ly * 300 * dt);
    if (rx || ry) this.panBy(rx * 420 * dt, ry * 420 * dt);
    const btn = (i: number) => !!pad.buttons[i]?.pressed;
    const val = (i: number) => pad.buttons[i]?.value ?? 0;
    const zoom = val(6) - val(7); // LT out, RT in
    if (Math.abs(zoom) > 0.05) this.dollyBy(Math.pow(1.8, zoom * dt));
    if (btn(4)) this.scrubTo(this.t - dt * 0.5);
    if (btn(5)) this.scrubTo(this.t + dt * 0.5);
    const just = (i: number) => btn(i) && !this.padPrev[i];
    // A presses the panel control the menu navigation has focused (FocusNav); with none, it shoots.
    if (just(0) && !navState.focusWithin(this.el)) void this.capture('download');
    if (just(3)) this.setHidden(!this.controlsHidden);
    const exit = just(1) || just(9);
    this.padPrev = pad.buttons.map((b) => b.pressed);
    if (exit) this.close();
  }

  // ================================================================ per frame
  private frame(dt: number): void {
    if (this.closed) return;
    this.pollPad(dt);
    if (this.closed) return;
    // The engine still writes the crash flash every frame; a photo has none.
    this.engine.view.post.setState({ flash: 0, speed: 0 });
    this.updateCamera();
    if (this.closed) return;
  }

  private focusPoint(out: THREE.Vector3): THREE.Vector3 {
    const p = this.engine.captureBike.root.position;
    return out.set(p.x, p.y + 0.85, p.z);
  }

  private updateCamera(): void {
    const cam = this.engine.view.camera;
    const target = this.focusPoint(this.target).add(this.pan);
    const cp = Math.cos(this.pitch);
    const pos = this.tmp.set(
      target.x + Math.sin(this.yaw) * cp * this.dist,
      target.y + Math.sin(this.pitch) * this.dist,
      target.z + Math.cos(this.yaw) * cp * this.dist
    );
    const world = this.engine.world;
    if (world) {
      const g = world.sampleGround(pos.x, pos.z, 1e6).height;
      if (Number.isFinite(g) && pos.y < g + CAM_CLEARANCE) pos.y = g + CAM_CLEARANCE;
    }
    cam.position.copy(pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(target);
    if (this.roll !== 0) cam.rotateZ(THREE.MathUtils.degToRad(this.roll));
    cam.fov = this.fov;
    cam.zoom = 1;
    cam.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  private resetView(): void {
    const yawBike = this.engine.captureBike.root.rotation.y;
    this.yaw = yawBike + Math.PI * 0.75;
    this.pitch = 0.22;
    this.dist = 4.5;
    this.pan.set(0, 0, 0);
    this.roll = 0;
    this.fov = 50;
    const fov = this.panel.querySelector<HTMLInputElement>('[data-in="fov"]');
    const roll = this.panel.querySelector<HTMLInputElement>('[data-in="roll"]');
    if (fov) fov.value = '50';
    if (roll) roll.value = '0';
    this.updateLabels();
  }

  private scrubTo(t: number): void {
    if (this.frames.length < 2 || !Number.isFinite(t)) return;
    this.t = clamp(t, this.t0, this.t1);
    // Three applies in a row make the model drop its smoothing and pose straight from the frame.
    for (let i = 0; i < 3; i++) this.pose = this.engine.poseBikeAt(this.frames, this.t);
    this.posed = true;
    const r = this.panel?.querySelector<HTMLInputElement>('[data-in="time"]');
    if (r && Math.abs(parseFloat(r.value) - this.t) > 0.001) r.value = String(this.t);
    this.updateLabels();
    this.updateCaption();
  }

  private setLook(id: LookId): void {
    if (!LOOKS[id]) return;
    this.look = id;
    this.panel.querySelectorAll<HTMLElement>('[data-look]').forEach((b) => b.classList.toggle('active', b.dataset.look === id));
    this.applyPost();
  }

  private applyPost(): void {
    const { post, renderer } = this.engine.view;
    post.setState({ ...LOOKS[this.look].post, enabled: true, vignette: this.vignette, speed: 0, flash: 0 });
    renderer.toneMappingExposure = this.saved.exposure * Math.pow(2, this.exposureEv);
  }

  private setHidden(h: boolean): void {
    this.controlsHidden = h;
    this.el.classList.toggle('cap-ui-hidden', h);
  }

  private updateLabels(): void {
    if (!this.panel) return;
    const set = (k: string, v: string) => {
      const el = this.panel.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = v;
    };
    const rel = this.t - this.t1;
    set('time', this.frames.length > 1 ? (this.engine.mode === 'replay' ? `${this.t.toFixed(2)} s` : rel > -0.005 ? 'now' : `${rel.toFixed(2)} s`) : '');
    set('fov', `${Math.round(this.fov)}°`);
    set('roll', `${Math.round(this.roll)}°`);
    set('vignette', `${Math.round(this.vignette * 100)}%`);
    set('exposure', `${this.exposureEv >= 0 ? '+' : ''}${this.exposureEv.toFixed(1)} EV`);
    const sz = this.size();
    set('size', `${sz.w} × ${sz.h}${sz.clamped ? ' (GPU limit)' : ''}`);
  }

  // ================================================================ caption
  private captionText(): { trail: string; stat: string } {
    const eng = this.engine;
    const zoneId = eng.mode === 'replay' && eng.activeReplay ? eng.activeReplay.zoneId : eng.currentZoneId;
    let trail = '';
    try {
      trail = eng.mode === 'replay' && eng.activeReplay ? eng.activeReplay.zoneName : getZoneMeta(zoneId).name;
    } catch {
      trail = '';
    }
    const s = this.posed && this.pose ? this.pose : eng.mode === 'replay' ? null : eng.physics.state;
    let stat = '';
    if (s) {
      const world = eng.world;
      const g = world ? world.sampleGround(s.x, s.z, s.y + 0.5).height : s.y;
      const air = s.y - g;
      if (!s.grounded && !s.crashed && air > 0.4) stat = `${air.toFixed(1)} m AIR`;
      else if (s.crashed) stat = 'CRASHED';
      else {
        const kmh = Math.abs(s.speed) * 3.6;
        stat = eng.profile.settings.units === 'mph' ? `${Math.round(kmh * 0.621371)} MPH` : `${Math.round(kmh)} KM/H`;
      }
    }
    return { trail: trail.toUpperCase(), stat };
  }

  private updateCaption(): void {
    if (!this.captionEl) return;
    this.captionEl.style.display = this.captionOn ? '' : 'none';
    if (!this.captionOn) return;
    const { trail, stat } = this.captionText();
    const h = window.innerHeight;
    const m = captionMetrics(window.innerWidth, h);
    this.captionEl.style.height = `${m.strip}px`;
    this.captionEl.style.fontSize = `${m.font}px`;
    this.captionEl.style.padding = `0 ${m.pad}px`;
    (this.captionEl.querySelector('.cap-cap-trail') as HTMLElement).textContent = trail;
    (this.captionEl.querySelector('.cap-cap-stat') as HTMLElement).textContent = stat;
  }

  // ================================================================ capture
  private size(): { w: number; h: number; clamped: boolean } {
    const { renderer } = this.engine.view;
    const gl = renderer.getContext();
    const maxRb = (gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number) || 4096;
    const maxVp = (gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array | null)?.[0] ?? 4096;
    const maxSide = Math.min(renderer.capabilities.maxTextureSize || 4096, maxRb, maxVp);
    return captureSize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1, this.scale, maxSide);
  }

  /** Render the framed shot at the chosen size and return it as a PNG. */
  public async renderPng(): Promise<{ blob: Blob; w: number; h: number }> {
    const { w, h } = this.size();
    const { camera, post } = this.engine.view;
    this.updateCamera();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    let px: Uint8Array;
    try {
      px = post.renderToPixels(w, h);
    } finally {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
    }
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    if (!ctx) throw new Error('no 2D canvas');
    const img = ctx.createImageData(w, h);
    const row = w * 4;
    for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * row, (h - y) * row), y * row);
    ctx.putImageData(img, 0, 0);
    if (this.captionOn) drawCaption(ctx, w, h, this.captionText());
    const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
    cv.width = cv.height = 0;
    if (!blob) throw new Error('PNG encode failed');
    return { blob, w, h };
  }

  private async capture(how: 'download' | 'share'): Promise<void> {
    if (this.busy || this.closed) return;
    this.busy = true;
    this.status('Rendering…');
    try {
      const { blob, w, h } = await this.renderPng();
      const name = `loamline-${fileStamp()}.png`;
      if (how === 'share') {
        const r = await shareBlob(blob, name, 'Loamline');
        if (r === 'shared') this.status(`Shared ${w} × ${h}`);
        else if (r === 'cancelled') this.status('Share cancelled');
        else {
          this.urls.push(downloadBlob(blob, name));
          this.status(`Sharing isn't available: saved ${w} × ${h} PNG instead`);
        }
      } else {
        this.urls.push(downloadBlob(blob, name));
        this.status(`Saved ${w} × ${h} PNG (${(blob.size / 1024 / 1024).toFixed(1)} MB)`);
      }
      this.lastShot = { w, h, size: blob.size };
    } catch (err) {
      console.error('photo capture', err);
      this.status('Could not capture: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      this.busy = false;
    }
  }

  /** Test hook: the last saved picture. */
  public lastShot: { w: number; h: number; size: number } | null = null;

  private status(msg: string): void {
    if (this.statusEl) this.statusEl.textContent = msg;
  }
}

// ---------------------------------------------------------------- helpers
function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** The rider puppet's group (BikeModel keeps it private; photo mode only toggles its visibility). */
function riderOf(bike: unknown): THREE.Object3D | null {
  const g = (bike as { rider?: { group?: unknown } }).rider?.group;
  return g instanceof THREE.Object3D ? g : null;
}

/** Caption strip size as a share of the frame, so the preview and the PNG match. */
export function captionMetrics(w: number, h: number): { strip: number; font: number; pad: number } {
  const base = Math.min(h, w * 0.75);
  return { strip: Math.round(base * 0.075), font: Math.max(9, Math.round(base * 0.026)), pad: Math.round(base * 0.04) };
}

function drawCaption(ctx: CanvasRenderingContext2D, w: number, h: number, text: { trail: string; stat: string }): void {
  const m = captionMetrics(w, h);
  const y0 = h - m.strip;
  const grad = ctx.createLinearGradient(0, y0, 0, h);
  grad.addColorStop(0, 'rgba(8,9,11,0)');
  grad.addColorStop(1, 'rgba(8,9,11,0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y0, w, m.strip);
  ctx.textBaseline = 'middle';
  const cy = y0 + m.strip * 0.56;
  ctx.fillStyle = '#f5f4f0';
  ctx.font = `800 ${m.font}px 'Chakra Petch', 'DM Sans', system-ui, sans-serif`;
  ctx.textAlign = 'left';
  const brand = 'LOAMLINE';
  ctx.fillText(brand, m.pad, cy);
  const bw = ctx.measureText(brand).width;
  ctx.font = `600 ${m.font}px 'DM Sans', system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(245,244,240,0.78)';
  ctx.fillText(text.trail, m.pad + bw + m.font * 1.1, cy);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5f4f0';
  ctx.fillText(text.stat, w - m.pad, cy);
}
