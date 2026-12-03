/**
 * Clip export from the replay viewer: pick a section (up to 20 s) and a camera, play it in real time
 * and record the canvas with captureStream() + MediaRecorder, with the game's mix (music and effects,
 * from SoundEngine.captureMixStream) as the audio track where the browser can encode it; otherwise
 * the clip is silent. Loaded with import() from CaptureUI.
 */
import type { GameEngine, ReplayCamMode } from '../engine/GameEngine';
import { canShareFiles, downloadBlob, fileStamp, fixWebmDuration, pickRecorderFormat, RecorderFormat, shareBlob } from './captureShared';

/** The recording's MIME type with an audio codec added, if this browser can record it; else null. */
export function audioMimeFor(videoMime: string): string | null {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return null;
  const base = videoMime.split(';')[0];
  const m = /codecs=([^;]+)/.exec(videoMime);
  const vc = m ? m[1].trim() : null;
  const cands: string[] =
    base === 'video/webm'
      ? [`video/webm;codecs=${vc ?? 'vp8'},opus`, 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus']
      : base === 'video/mp4'
        ? [`video/mp4;codecs=${vc ?? 'avc1.42E01E'},mp4a.40.2`, 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2']
        : [];
  for (const c of cands) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {
      /* try the next */
    }
  }
  return null;
}

export const MAX_CLIP_SECONDS = 20;
export const MIN_CLIP_SECONDS = 0.5;

const SIZES = {
  '720': { w: 1280, h: 720, label: '720p' },
  '1080': { w: 1920, h: 1080, label: '1080p' },
} as const;
type SizeId = keyof typeof SIZES;

const CAMS: { id: ReplayCamMode; label: string }[] = [
  { id: 'chase', label: 'Chase' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'helmet', label: 'Helmet' },
  { id: 'trackside', label: 'Trackside' },
];

export interface ClipOptions {
  preset?: { start: number; end: number; focus: number };
  onClose?: () => void;
  openPhoto?: (t: number) => void;
}

export interface ClipResult {
  blob: Blob;
  url: string;
  ext: string;
  seconds: number;
  frames: number;
  width: number;
  height: number;
  /** The clip has the game's sound (false: silent video). */
  audio?: boolean;
}

/** Keep a section inside [t0, t1], at least MIN and at most MAX long. Exported for tests. */
export function clampSection(start: number, end: number, t0: number, t1: number, moved: 'start' | 'end'): { start: number; end: number } {
  const fin = (v: number, d: number) => (Number.isFinite(v) ? v : d);
  let s = Math.max(t0, Math.min(t1, fin(start, t0)));
  let e = Math.max(t0, Math.min(t1, fin(end, t1)));
  const span = Math.max(0, t1 - t0);
  const minLen = Math.min(MIN_CLIP_SECONDS, span);
  if (moved === 'start') {
    if (e - s < minLen) e = Math.min(t1, s + minLen);
    if (e - s > MAX_CLIP_SECONDS) e = s + MAX_CLIP_SECONDS;
    if (e - s < minLen) s = Math.max(t0, e - minLen);
  } else {
    if (e - s < minLen) s = Math.max(t0, e - minLen);
    if (e - s > MAX_CLIP_SECONDS) s = e - MAX_CLIP_SECONDS;
    if (e - s < minLen) e = Math.min(t1, s + minLen);
  }
  return { start: s, end: e };
}

export class ClipExport {
  private el: HTMLElement;
  private t0 = 0;
  private t1 = 0;
  private start = 0;
  private end = 0;
  private cam: ReplayCamMode;
  private sizeId: SizeId = '720';
  private format: RecorderFormat | { error: string };
  private offs: Array<() => void> = [];
  private closed = false;
  private rec: {
    recorder: MediaRecorder;
    stream: MediaStream;
    withAudio: boolean;
    releaseMix: () => void;
    chunks: Blob[];
    cancelled: boolean;
    startedAt: number;
    frames: number;
    restore: () => void;
    offFrame: () => void;
  } | null = null;
  private result: ClipResult | null = null;
  private wasPlaying = true;
  /** Test hook: what the last export produced (kept after the result card closes). */
  public lastResult: { type: string; size: number; seconds: number; frames: number; width: number; height: number; audio?: boolean } | null = null;
  public lastError = '';

  constructor(
    private engine: GameEngine,
    layer: HTMLElement,
    private opts: ClipOptions = {}
  ) {
    const frames = engine.activeReplay?.frames ?? [];
    this.t0 = frames.length ? frames[0].t : 0;
    this.t1 = frames.length ? frames[frames.length - 1].t : 0;
    this.cam = engine.replayCam;
    this.format = pickRecorderFormat(engine.view.canvas);
    const p = opts.preset;
    const from = p ? p.start : engine.replayTime;
    const sec = clampSection(from, p ? p.end : from + 5, this.t0, this.t1, 'start');
    this.start = sec.start;
    this.end = sec.end;
    this.wasPlaying = engine.replayPlaying;
    engine.replayPlaying = false;
    engine.replayTime = p ? p.focus : this.start;

    this.el = document.createElement('div');
    this.el.className = 'cap-clip pointer-auto';
    layer.appendChild(this.el);
    document.body.classList.add('ll-clip-open');
    this.renderSetup();

    this.offs.push(
      engine.events.on((e) => {
        if (e.type === 'mode') this.close();
      })
    );
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.stopPropagation();
        if (this.rec) this.cancel();
        else this.close();
      }
    };
    window.addEventListener('keydown', key, true);
    this.offs.push(() => window.removeEventListener('keydown', key, true));
  }

  public close(): void {
    if (this.closed) return;
    if (this.rec) this.cancel();
    this.closed = true;
    // The replay bar's Play/Pause label was drawn before we paused the clock: put the clock back.
    if (this.engine.mode === 'replay') this.engine.replayPlaying = this.wasPlaying;
    for (const off of this.offs) off();
    this.offs = [];
    this.dropResult();
    this.el.remove();
    document.body.classList.remove('ll-clip-open');
    this.opts.onClose?.();
  }

  // ================================================================ setup card
  private renderSetup(): void {
    const fmt = this.format;
    const supported = !('error' in fmt);
    const tooShort = this.t1 - this.t0 < MIN_CLIP_SECONDS;
    this.el.innerHTML = `
      <div class="cap-card">
        <div class="cap-head">
          <div>
            <div class="panel-eyebrow">Replay</div>
            <h2>Export Clip</h2>
          </div>
          <button class="btn btn-sm ghost-close" data-cl="close">Close</button>
        </div>
        <div class="cap-body">
          <div class="cap-lbl">Start <span class="cap-val" data-val="start"></span></div>
          <input class="ui-range cap-range" data-in="start" type="range" min="${this.t0}" max="${this.t1}" step="0.05" value="${this.start}" />
          <div class="cap-lbl">End <span class="cap-val" data-val="end"></span></div>
          <input class="ui-range cap-range" data-in="end" type="range" min="${this.t0}" max="${this.t1}" step="0.05" value="${this.end}" />
          <div class="cap-note" data-val="len"></div>
          <div class="cap-lbl">Camera</div>
          <div class="cap-row cap-wrap">${CAMS.map((c) => `<button class="pill-btn${c.id === this.cam ? ' active' : ''}" data-cam="${c.id}">${c.label}</button>`).join('')}</div>
          <div class="cap-lbl">Size</div>
          <div class="cap-row">${(Object.keys(SIZES) as SizeId[]).map((id) => `<button class="pill-btn${id === this.sizeId ? ' active' : ''}" data-size="${id}">${SIZES[id].label}</button>`).join('')}</div>
          <div class="cap-note">${supported ? `Records as ${(fmt as RecorderFormat).label}, 16:9, in real time, with the game's sound where the browser can record it.` : `<span class="cap-warn">${(fmt as { error: string }).error}</span>`}</div>
          <div class="cap-row">
            <button class="btn lime cap-grow" data-cl="record" ${supported && !tooShort ? '' : 'disabled'}>Record clip</button>
            ${this.opts.openPhoto ? `<button class="btn" data-cl="photo" title="Photo mode at the current moment">Photo</button>` : ''}
          </div>
          <div class="cap-status" role="status">${this.lastError ? escapeHtml(this.lastError) : ''}</div>
        </div>
      </div>`;
    const q = <T extends HTMLElement>(s: string) => this.el.querySelector<T>(s);
    const startIn = q<HTMLInputElement>('[data-in="start"]');
    const endIn = q<HTMLInputElement>('[data-in="end"]');
    const sync = () => {
      if (startIn) startIn.value = String(this.start);
      if (endIn) endIn.value = String(this.end);
      const set = (k: string, v: string) => {
        const el = q(`[data-val="${k}"]`);
        if (el) el.textContent = v;
      };
      set('start', `${this.start.toFixed(1)} s`);
      set('end', `${this.end.toFixed(1)} s`);
      set('len', `${(this.end - this.start).toFixed(1)} s clip (up to ${MAX_CLIP_SECONDS} s)`);
    };
    const onRange = (which: 'start' | 'end') => () => {
      const v = parseFloat((which === 'start' ? startIn : endIn)?.value ?? '');
      const sec = clampSection(which === 'start' ? v : this.start, which === 'end' ? v : this.end, this.t0, this.t1, which);
      this.start = sec.start;
      this.end = sec.end;
      // Preview the frame being chosen.
      this.engine.replayPlaying = false;
      this.engine.replayTime = which === 'start' ? this.start : this.end;
      sync();
    };
    startIn?.addEventListener('input', onRange('start'));
    endIn?.addEventListener('input', onRange('end'));
    sync();
    this.el.querySelectorAll<HTMLElement>('[data-cam]').forEach((b) =>
      b.addEventListener('click', () => {
        this.cam = b.dataset.cam as ReplayCamMode;
        this.engine.setReplayCam(this.cam);
        this.el.querySelectorAll('[data-cam]').forEach((x) => x.classList.toggle('active', x === b));
      })
    );
    this.el.querySelectorAll<HTMLElement>('[data-size]').forEach((b) =>
      b.addEventListener('click', () => {
        this.sizeId = b.dataset.size === '1080' ? '1080' : '720';
        this.el.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
      })
    );
    q('[data-cl="close"]')?.addEventListener('click', () => this.close());
    q('[data-cl="record"]')?.addEventListener('click', () => this.record());
    q('[data-cl="photo"]')?.addEventListener('click', () => {
      const t = this.engine.replayTime;
      const open = this.opts.openPhoto;
      this.close();
      open?.(t);
    });
  }

  // ================================================================ recording
  /** Start recording the chosen section. Returns false (and says why) if it can't. */
  public record(): boolean {
    if (this.rec || this.closed) return false;
    const fmt = this.format;
    if ('error' in fmt) {
      this.fail(fmt.error);
      return false;
    }
    const eng = this.engine;
    const { renderer, post, camera, canvas } = eng.view;
    const size = SIZES[this.sizeId];
    const dur = this.end - this.start;
    if (!(dur >= Math.min(MIN_CLIP_SECONDS, this.t1 - this.t0)) || dur > MAX_CLIP_SECONDS + 0.01) {
      this.fail('Pick a section between 0.5 and 20 seconds.');
      return false;
    }

    const saved = {
      cam: eng.replayCam,
      speed: eng.replaySpeed,
      pixelRatio: renderer.getPixelRatio(),
      css: canvas.style.cssText,
    };
    const restore = () => {
      renderer.setPixelRatio(saved.pixelRatio);
      renderer.setSize(window.innerWidth, window.innerHeight);
      post.setSize(window.innerWidth, window.innerHeight, renderer.getPixelRatio());
      canvas.style.cssText = saved.css;
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      eng.replaySpeed = saved.speed;
      eng.setReplayCam(saved.cam);
      eng.replayPlaying = false;
      eng.replayTime = this.start;
      eng.captureHold = false;
      document.body.classList.remove('ll-capture-rec');
    };

    let stream: MediaStream;
    let recorder: MediaRecorder;
    let withAudio = false;
    let mixHeld = false;
    const releaseMix = (): void => {
      if (mixHeld) {
        mixHeld = false;
        eng.sound.releaseMixStream();
      }
    };
    let track: (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
    const copyCanvas = document.createElement('canvas');
    // CPU-backed on purpose: the (software) encoder needs the pixels in memory anyway, and a
    // GPU-backed copy produced no video at all on a software-GL Chromium.
    const copyCtx = copyCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
    if (!copyCtx) {
      this.fail("Couldn't start recording: no 2D canvas.");
      return false;
    }
    try {
      // Fixed 16:9 drawing buffer; the canvas is letterboxed on screen while it records.
      eng.captureHold = 'clip';
      renderer.setPixelRatio(1);
      renderer.setSize(size.w, size.h, false);
      post.setSize(size.w, size.h, 1);
      camera.aspect = size.w / size.h;
      camera.updateProjectionMatrix();
      this.letterbox(canvas, size.w / size.h);
      document.body.classList.add('ll-capture-rec');
      eng.setReplayCam(this.cam);
      eng.replaySpeed = 1;
      eng.replayPlaying = false;
      eng.replayTime = this.start;

      // Record a 2D copy of each finished frame rather than the WebGL canvas itself: the copy is taken
      // once per frame after the engine has drawn, so frames are paced exactly, and capturing a busy
      // WebGL canvas directly can stall the frame loop on software GL.
      copyCanvas.width = size.w;
      copyCanvas.height = size.h;
      stream = (copyCanvas as HTMLCanvasElement & { captureStream(fps?: number): MediaStream }).captureStream(0);
      track = stream.getVideoTracks()[0] as (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
      if (!track || typeof track.requestFrame !== 'function') {
        stream.getTracks().forEach((t) => t.stop());
        stream = (copyCanvas as HTMLCanvasElement & { captureStream(fps?: number): MediaStream }).captureStream(30);
        track = undefined;
      }
      const videoBits = this.sizeId === '1080' ? 12_000_000 : 6_000_000;
      // Sound: the game's final mix as an audio track, if the browser can put one in this container.
      let rec: MediaRecorder | null = null;
      try {
        eng.sound.unlock();
        const mix = eng.sound.captureMixStream();
        if (mix) mixHeld = true;
        const audio = mix?.getAudioTracks()[0];
        const aMime = audio ? audioMimeFor(fmt.mimeType) : null;
        if (audio && aMime) {
          const av = new MediaStream([...stream.getVideoTracks(), audio]);
          rec = new MediaRecorder(av, { mimeType: aMime, videoBitsPerSecond: videoBits, audioBitsPerSecond: 128_000 });
          stream = av;
          withAudio = true;
        }
      } catch {
        rec = null;
        withAudio = false;
      }
      if (!withAudio) releaseMix();
      recorder = rec ?? new MediaRecorder(stream, { mimeType: fmt.mimeType, videoBitsPerSecond: videoBits });
    } catch (err) {
      releaseMix();
      restore();
      copyCanvas.width = copyCanvas.height = 0;
      this.fail("Couldn't start recording: " + (err instanceof Error ? err.message : String(err)));
      return false;
    }

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    const startedAt = performance.now();
    const state = {
      recorder,
      stream,
      withAudio,
      releaseMix,
      chunks,
      cancelled: false,
      startedAt,
      frames: 0,
      restore: () => {
        window.clearTimeout(watchdog);
        cancelAnimationFrame(raf);
        copyCanvas.width = copyCanvas.height = 0;
        restore();
      },
      offFrame: () => {},
    };
    let raf = 0;
    let stopping = false;
    // If frames stop coming (tab hidden, a stalled GPU), still end the recording.
    const watchdog = window.setTimeout(() => {
      if (this.rec === state && recorder.state === 'recording') {
        stopping = true;
        recorder.stop();
      }
    }, (dur + 8) * 1000);
    /** Runs after the engine's frame (registered later in the same animation frame): copy what it drew. */
    const copy = () => {
      if (this.rec !== state) return;
      raf = requestAnimationFrame(copy);
      copyCtx.drawImage(canvas, 0, 0, size.w, size.h);
      track?.requestFrame?.();
      state.frames++;
      const el = (performance.now() - startedAt) / 1000;
      if (el >= dur && !stopping) {
        stopping = true;
        try {
          if (recorder.state === 'recording') recorder.stop();
        } catch {
          /* finish runs from onstop */
        }
      }
    };
    this.rec = state;
    recorder.onstop = () => void this.finish(state, fmt, size);
    recorder.onerror = (ev) => {
      console.error('MediaRecorder', ev);
      state.cancelled = true;
      this.lastError = 'Recording failed in the browser.';
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        void this.finish(state, fmt, size);
      }
    };

    // The engine's replay clock steps at most 50 ms a frame (slow motion on a slow machine), so
    // drive it from the wall clock: the frame after this one shows start + elapsed.
    state.offFrame = eng.events.onFrame(() => {
      if (this.rec !== state) return;
      if (!raf) raf = requestAnimationFrame(copy);
      camera.aspect = size.w / size.h;
      camera.updateProjectionMatrix();
      const el = (performance.now() - startedAt) / 1000;
      eng.replayPlaying = false;
      eng.replayTime = Math.min(this.end, this.start + el);
      this.progress(Math.min(1, el / dur), el);
    });

    try {
      recorder.start(250);
    } catch (err) {
      state.offFrame();
      stream.getVideoTracks().forEach((t) => t.stop());
      releaseMix();
      this.rec = null;
      restore();
      this.fail("Couldn't start recording: " + (err instanceof Error ? err.message : String(err)));
      return false;
    }
    this.renderProgress(dur);
    return true;
  }

  public cancel(): void {
    const r = this.rec;
    if (!r) return;
    r.cancelled = true;
    try {
      if (r.recorder.state !== 'inactive') r.recorder.stop();
      else void this.finish(r, null, null);
    } catch {
      void this.finish(r, null, null);
    }
  }

  private async finish(state: NonNullable<ClipExport['rec']>, fmt: RecorderFormat | null, size: { w: number; h: number } | null): Promise<void> {
    if (this.rec !== state) return;
    this.rec = null;
    state.offFrame();
    // Only our own video track: the audio track belongs to the game's mix tap, released here.
    state.stream.getVideoTracks().forEach((t) => t.stop());
    state.releaseMix();
    state.restore();
    if (this.closed) return;
    const seconds = (performance.now() - state.startedAt) / 1000;
    if (state.cancelled || !fmt || !size) {
      this.renderSetup();
      return;
    }
    let blob = new Blob(state.chunks, { type: fmt.mimeType.split(';')[0] });
    if (blob.size === 0) {
      this.lastError = 'The recording came out empty.';
      this.renderSetup();
      return;
    }
    if (fmt.ext === 'webm') {
      try {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const fixed = fixWebmDuration(bytes, Math.round(seconds * 1000));
        if (fixed !== bytes) blob = new Blob([fixed as Uint8Array<ArrayBuffer>], { type: blob.type });
      } catch {
        /* keep the unpatched file */
      }
    }
    if (this.closed) return;
    this.lastError = '';
    const url = URL.createObjectURL(blob);
    this.result = { blob, url, ext: fmt.ext, seconds, frames: state.frames, width: size.w, height: size.h, audio: state.withAudio };
    this.lastResult = { type: blob.type, size: blob.size, seconds, frames: state.frames, width: size.w, height: size.h, audio: state.withAudio };
    this.renderResult();
  }

  private letterbox(canvas: HTMLCanvasElement, aspect: number): void {
    const W = window.innerWidth;
    const H = window.innerHeight;
    let w = W;
    let h = W / aspect;
    if (h > H) {
      h = H;
      w = H * aspect;
    }
    canvas.style.width = `${Math.round(w)}px`;
    canvas.style.height = `${Math.round(h)}px`;
    canvas.style.left = `${Math.round((W - w) / 2)}px`;
    canvas.style.top = `${Math.round((H - h) / 2)}px`;
    canvas.style.right = 'auto';
    canvas.style.bottom = 'auto';
  }

  private renderProgress(dur: number): void {
    this.el.innerHTML = `
      <div class="cap-rec">
        <span class="cap-rec-dot"></span>
        <span class="cap-rec-lbl">Recording <b data-val="sec">0.0</b> / ${dur.toFixed(1)} s</span>
        <div class="cap-rec-bar"><i data-val="bar"></i></div>
        <button class="btn btn-sm danger" data-cl="cancel">Cancel</button>
      </div>`;
    this.el.querySelector('[data-cl="cancel"]')?.addEventListener('click', () => this.cancel());
  }

  private progress(frac: number, el: number): void {
    const bar = this.el.querySelector<HTMLElement>('[data-val="bar"]');
    const sec = this.el.querySelector<HTMLElement>('[data-val="sec"]');
    if (bar) bar.style.width = `${Math.round(frac * 100)}%`;
    if (sec) sec.textContent = el.toFixed(1);
  }

  private renderResult(): void {
    const r = this.result;
    if (!r) return;
    const share = canShareFiles();
    this.el.innerHTML = `
      <div class="cap-card">
        <div class="cap-head">
          <div>
            <div class="panel-eyebrow">Clip ready</div>
            <h2>${r.seconds.toFixed(1)} s · ${r.width}×${r.height}</h2>
          </div>
          <button class="btn btn-sm ghost-close" data-cl="back">New clip</button>
        </div>
        <div class="cap-body">
          <video class="cap-video" src="${r.url}" controls muted playsinline loop></video>
          <div class="cap-note">${r.ext.toUpperCase()} · ${(r.blob.size / 1024 / 1024).toFixed(2)} MB · ${r.frames} frames rendered · ${r.audio ? 'with sound' : 'silent'}</div>
          <div class="cap-row">
            <button class="btn lime cap-grow" data-cl="save">Download</button>
            ${share ? `<button class="btn" data-cl="share">Share</button>` : ''}
            <button class="btn" data-cl="close">Done</button>
          </div>
          <div class="cap-status" role="status"></div>
        </div>
      </div>`;
    const name = `loamline-clip-${fileStamp()}.${r.ext}`;
    const status = (m: string) => {
      const el = this.el.querySelector('.cap-status');
      if (el) el.textContent = m;
    };
    this.el.querySelector('[data-cl="save"]')?.addEventListener('click', () => {
      // The download reads the same object URL the preview uses; it is revoked when the card closes.
      const a = document.createElement('a');
      a.href = r.url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('Saved.');
    });
    this.el.querySelector('[data-cl="share"]')?.addEventListener('click', async () => {
      const res = await shareBlob(r.blob, name, 'Loamline clip');
      if (res === 'unsupported') {
        const u = downloadBlob(r.blob, name);
        window.setTimeout(() => URL.revokeObjectURL(u), 60_000);
        status("Sharing isn't available here: downloaded instead.");
      } else status(res === 'shared' ? 'Shared.' : 'Share cancelled.');
    });
    this.el.querySelector('[data-cl="back"]')?.addEventListener('click', () => {
      this.dropResult();
      this.renderSetup();
    });
    this.el.querySelector('[data-cl="close"]')?.addEventListener('click', () => this.close());
  }

  private dropResult(): void {
    if (!this.result) return;
    const v = this.el.querySelector<HTMLVideoElement>('video');
    if (v) {
      v.pause();
      v.removeAttribute('src');
      v.load();
    }
    URL.revokeObjectURL(this.result.url);
    this.result = null;
  }

  private fail(msg: string): void {
    this.lastError = msg;
    const el = this.el.querySelector('.cap-status');
    if (el) el.textContent = msg;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
