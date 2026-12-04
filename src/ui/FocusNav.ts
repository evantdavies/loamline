/**
 * Pad and keyboard navigation for every screen.
 *
 * One layer that works on whatever markup is on screen, instead of teaching each screen about
 * gamepads. It finds the controls in the top-most open layer (a modal traps focus: the layer
 * underneath is not reachable), moves between them spatially (d-pad, left stick, arrow keys),
 * activates with A / Enter / Space, goes back with B / Escape by pressing the screen's own back or
 * close control, and switches tabs with the shoulder buttons (Q / E, Page Up / Down).
 *
 * Screens re-render by replacing innerHTML, often several times a second, so focus is remembered
 * as a logical key (id or data-* attributes) and restored to the same control after a re-render.
 *
 * Riding: while a run is on, the pad and the keys drive the bike and this layer does nothing. The
 * hand-over with InputManager is explicit: `input.setUiOwner(() => nav.active)` makes riding
 * input read idle while a menu is up, and `noteUiInput()` makes InputManager swallow anything
 * still held when the run resumes (so the press that resumed never also hops).
 *
 * Text boxes get an on-screen keyboard on a pad; colour inputs get a swatch palette.
 *
 * Markup hooks any screen may use (none are required):
 *   data-fnav-default   the control to focus when the screen opens
 *   data-fnav-back      the control B / Escape presses
 *   data-fnav-skip      never focus this (or anything inside it)
 *   data-fnav-layer     treat this element as a modal layer
 *   data-fnav           make a non-button element focusable
 *   data-fnav-extra     a small note outside the screen (an update notice) that joins its controls
 */
import type { GameEngine } from '../engine/GameEngine';
import { ROOM_CODE_ALPHABET } from '../net/types';
import { navState } from './navState';
import './focusnav.css';

type Modality = 'pointer' | 'key' | 'pad';
type Dir = 'up' | 'down' | 'left' | 'right';

/** Elements that are modal layers wherever they appear. Covering, clickable roots are found too. */
const LAYER_SEL = [
  '.fnav-layer',
  '[data-fnav-layer]',
  '[aria-modal="true"]',
  '.panel-backdrop',
  '.tb-veil',
  '.tg-veil',
  '.cap-photo',
  '.cap-clip',
  '.load-veil',
].join(',');

const CONTROL_SEL = [
  'button',
  'a[href]',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'label',
  '[role="button"]',
  '[role="tab"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="option"]',
  '[role="menuitem"]',
  '[role="link"]',
  '[tabindex]',
  '[data-fnav]',
].join(',');

/** Never navigable: touch controls, the riding HUD, our own chrome. */
const SKIP_SEL = '.touch-layer, .h2-root, .fnav-ring, .fnav-legend, [data-fnav-skip], [inert], [aria-hidden="true"]';

/** Back / close controls, most specific first. Text matching is the fallback. */
const BACK_SEL = [
  '[data-fnav-back]',
  '[data-osk-fn="done"]',
  '[data-pal-close]',
  '[data-action="close-pause-settings"]',
  '[data-action="close-sub"]',
  '[data-pause-act="resume"]',
  '[data-garage-back]',
  '#rep-exit',
  '[data-tut="close"]',
  '[data-mp="close"]',
  '[data-mp="back"]',
  '[data-mp="cancel"]',
  '[data-gso="close"]',
  '[data-tg-act="dismiss"]',
  '[data-tb-act="close"]',
  '[data-ph="exit"]',
  '.ghost-close',
].join(',');
const BACK_TEXT = /^\s*(←\s*)?(back|close|cancel|not now|done|resume|ok)\b/i;

const TEXT_TYPES = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number', '']);
const STATE_CLASSES = /^(active|on|sel|selected|done|open|disabled|hover|focus|is-.*|has-.*)$/;

function isTextField(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly;
  if (el instanceof HTMLInputElement) return TEXT_TYPES.has(el.type) && !el.readOnly;
  return (el as HTMLElement).isContentEditable === true;
}

function isRange(el: Element | null): el is HTMLInputElement {
  return el instanceof HTMLInputElement && el.type === 'range';
}

function isToggleInput(el: Element | null): el is HTMLInputElement {
  return el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio');
}

function nativeFocusable(el: HTMLElement): boolean {
  return (
    el instanceof HTMLButtonElement ||
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement ||
    (el instanceof HTMLAnchorElement && el.hasAttribute('href')) ||
    el.hasAttribute('tabindex')
  );
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

/** A logical identity for a control that survives the screen re-rendering it. */
function keyOf(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  const parts: string[] = [el.tagName];
  for (const a of Array.from(el.attributes)) {
    const n = a.name;
    if (n.startsWith('data-fnav')) continue;
    if (n.startsWith('data-') || n === 'name' || n === 'role' || n === 'for' || n === 'aria-label' || (n === 'type' && el.tagName === 'INPUT')) {
      parts.push(`${n}=${a.value}`);
    }
  }
  if (el.tagName === 'LABEL') {
    const inner = el.querySelector<HTMLElement>('input, select');
    if (inner?.id) parts.push(`>#${inner.id}`);
  }
  if (parts.length <= 2) {
    const cls = Array.from(el.classList)
      .filter((c) => !STATE_CLASSES.test(c))
      .join('.');
    parts.push(cls, (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 32));
  }
  return parts.join('|');
}

interface LayerState {
  active: boolean;
  layer: HTMLElement | null;
}

interface OskProfile {
  label: string;
  rows: string[];
  max: number;
  shift: boolean;
  space: boolean;
}

const PALETTE = [
  '#f5f4f0', '#c9ccd1', '#8a8f98', '#4b5058', '#22252a', '#0d0e11',
  '#e55b34', '#ef4444', '#b91c1c', '#f472b6', '#c026d3', '#7c3aed',
  '#e6b94c', '#f59e0b', '#fde047', '#a3e635', '#22c55e', '#15803d',
  '#38bdf8', '#0ea5e9', '#2563eb', '#1e3a8a', '#14b8a6', '#0f766e',
  '#7c5a3c', '#a16207', '#d6b48c', '#556b2f', '#6b7280', '#94a3b8',
];

export class FocusNav {
  private engine: GameEngine;
  private modality: Modality = 'pointer';
  private cur: HTMLElement | null = null;
  private curKey = '';
  private curRect: DOMRect | null = null;
  private layerSig = '';
  private layerEl: HTMLElement | null = null;
  private memory = new Map<string, string>();

  private stateCache: LayerState | null = null;
  private candCache: { layer: HTMLElement; list: HTMLElement[] } | null = null;
  private reconcileQueued = false;
  private selfFocusing = false;
  private lastPointerAt = -1e9;
  private lastPointerXY: [number, number] | null = null;

  // pad
  private padPrev: boolean[] = [];
  private wasActive = true;
  private dirHeld: Dir | null = null;
  private dirLatched = false;
  private dirNext = 0;
  private dirCount = 0;
  private dirFrames = 0;
  private stickDir: Dir | null = null;

  // chrome
  private ring: HTMLDivElement;
  private legend: HTMLDivElement;
  private legendHtml = '';
  private legendSpot = 0;
  private legendCheckAt = 0;
  private pulseUntil = 0;

  // on-screen keyboard / palette
  private osk: HTMLDivElement | null = null;
  private oskKey = '';
  private oskProfile: OskProfile | null = null;
  private oskShift = false;
  private pal: HTMLDivElement | null = null;
  private palKey = '';

  constructor(engine: GameEngine) {
    this.engine = engine;
    this.ring = document.createElement('div');
    this.ring.className = 'fnav-ring';
    this.ring.setAttribute('aria-hidden', 'true');
    this.legend = document.createElement('div');
    this.legend.className = 'fnav-legend';
    this.legend.setAttribute('aria-hidden', 'true');
    document.body.append(this.ring, this.legend);

    engine.input.setUiOwner(() => this.state().active);
    navState.focusWithin = (el) => !!el && this.modality !== 'pointer' && !!this.cur && this.cur.isConnected && el.contains(this.cur);

    new MutationObserver((records) => {
      // Our own ring and legend move every frame; that is not the screen changing.
      if (records.every((r) => r.target === this.ring || r.target === this.legend || this.legend.contains(r.target))) return;
      this.invalidate();
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'disabled', 'hidden', 'aria-hidden', 'open', 'readonly'],
    });
    window.addEventListener('resize', () => this.invalidate());
    // A screen that fades or slides in is measured again once it has arrived.
    const settled = (e: Event): void => {
      const t = e.target;
      if (t === this.ring || t === this.legend || (t instanceof Node && this.legend.contains(t))) return;
      this.invalidate();
    };
    document.addEventListener('animationend', settled, true);
    document.addEventListener('transitionend', settled, true);
    window.addEventListener('keydown', this.onKey);
    // Space on a focused button clicks on key-up: we already acted on key-down.
    window.addEventListener('keyup', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && this.state().active && !isTextField(document.activeElement)) {
        const a = document.activeElement;
        if (a instanceof HTMLButtonElement || a instanceof HTMLSelectElement || isToggleInput(a) || a instanceof HTMLLabelElement) e.preventDefault();
      }
    });
    const pointer = (e: PointerEvent | MouseEvent | WheelEvent, moved: boolean): void => {
      if (moved && e instanceof MouseEvent) {
        const p = this.lastPointerXY;
        this.lastPointerXY = [e.clientX, e.clientY];
        if (!p || Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 6) return;
      }
      this.lastPointerAt = performance.now();
      this.setModality('pointer');
    };
    window.addEventListener('pointerdown', (e) => pointer(e, false), true);
    window.addEventListener('mousemove', (e) => pointer(e, true), true);
    window.addEventListener('wheel', (e) => pointer(e, false), { capture: true, passive: true });
    document.addEventListener('focusin', this.onFocusIn);
    requestAnimationFrame(this.frame);

    (window as unknown as { loamlineNav?: unknown }).loamlineNav = {
      state: () => this.debugState(),
      audit: () => this.audit(),
      route: (sel: string) => this.route(sel),
      candidates: () => this.candidates().map((el) => this.describe(el)),
      layer: () => {
        const s = this.state();
        return s.layer ? this.sigOf(s.layer) : null;
      },
    };
  }

  // ================================================================ layers

  private invalidate(): void {
    this.stateCache = null;
    this.candCache = null;
    if (!this.reconcileQueued) {
      this.reconcileQueued = true;
      requestAnimationFrame(() => {
        this.reconcileQueued = false;
        this.reconcile();
      });
    }
  }

  /** Is the menu layer in charge of the pad and keys, and which element holds the controls? */
  public state(): LayerState {
    if (this.stateCache) return this.stateCache;
    const e = this.engine;
    const top = this.topOverlay();
    let st: LayerState;
    if (top) st = { active: true, layer: top };
    else if (e.mode === 'riding' && !e.paused && !e.runStats.finished) st = { active: false, layer: null };
    else st = { active: true, layer: document.body };
    this.stateCache = st;
    return st;
  }

  private shown(el: HTMLElement): boolean {
    if (el.getClientRects().length === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity || '1') > 0.02;
  }

  private topOverlay(): HTMLElement | null {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const found = new Set<HTMLElement>();
    document.querySelectorAll<HTMLElement>(LAYER_SEL).forEach((el) => {
      if (!el.closest(SKIP_SEL.replace(', [aria-hidden="true"]', '')) && this.shown(el)) found.add(el);
    });
    // Covering, clickable roots near the top of the tree (the main menu shell, a screen someone adds later).
    const roots: Element[] = [];
    const ui = document.getElementById('ui-layer');
    for (const parent of [document.body, ui]) {
      if (!parent) continue;
      for (const ch of Array.from(parent.children)) {
        roots.push(ch);
        for (const g of Array.from(ch.children)) roots.push(g);
      }
    }
    for (const r of roots) {
      if (!(r instanceof HTMLElement) || found.has(r) || r.matches(SKIP_SEL) || r.id === 'game-root' || r.id === 'ui-layer') continue;
      const cs = getComputedStyle(r);
      if (cs.pointerEvents === 'none' || (cs.position !== 'fixed' && cs.position !== 'absolute') || cs.display === 'none' || cs.visibility === 'hidden') continue;
      const rc = r.getBoundingClientRect();
      if (rc.width * rc.height < vw * vh * 0.8) continue;
      if (!r.querySelector('button, input, select, a[href], [role="button"]')) continue;
      found.add(r);
    }
    if (found.size === 0) return null;
    const list = Array.from(found).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (list.length === 1) return list[0];
    // The one on top where it is drawn; ties go to the deepest / latest.
    const onTop = list.filter((el) => {
      const r = el.getBoundingClientRect();
      const x = clamp(r.left + r.width / 2, 1, vw - 1);
      const y = clamp(r.top + r.height / 2, 1, vh - 1);
      const hit = document.elementFromPoint(x, y);
      return !!hit && el.contains(hit);
    });
    const pool = onTop.length ? onTop : list;
    return pool[pool.length - 1];
  }

  private sigOf(layer: HTMLElement): string {
    if (layer === document.body) return `body:${this.engine.mode}`;
    const h = layer.querySelector('h1, h2, [role="heading"]');
    const first = layer.firstElementChild as HTMLElement | null;
    return `${layer.className}|${first?.className ?? ''}|${(h?.textContent ?? '').trim().slice(0, 40)}`;
  }

  // ================================================================ candidates

  private candidates(): HTMLElement[] {
    const st = this.state();
    if (!st.active || !st.layer) return [];
    if (this.candCache && this.candCache.layer === st.layer) return this.candCache.list;
    let list = this.collect(st.layer);
    // Notes that sit beside a base screen (an update notice) join it; a modal keeps them out.
    if (!st.layer.matches(LAYER_SEL)) {
      document.querySelectorAll<HTMLElement>('[data-fnav-extra]').forEach((x) => {
        if (!st.layer!.contains(x) && this.shown(x)) list = list.concat(this.collect(x).filter((el) => !list.includes(el)));
      });
    }
    // Nothing visible yet (mid fade-in): measure again next time rather than remember an empty screen.
    if (list.length) this.candCache = { layer: st.layer, list };
    return list;
  }

  private collect(layer: HTMLElement): HTMLElement[] {
    const set = new Set<HTMLElement>();
    layer.querySelectorAll<HTMLElement>(CONTROL_SEL).forEach((el) => set.add(el));
    // Clickable elements that are not controls (cards with a click listener): the top of a pointer-cursor run.
    const styleOf = new Map<Element, CSSStyleDeclaration>();
    const cs = (el: Element): CSSStyleDeclaration => {
      let s = styleOf.get(el);
      if (!s) {
        s = getComputedStyle(el);
        styleOf.set(el, s);
      }
      return s;
    };
    layer.querySelectorAll<HTMLElement>('div, li, span, section, article, figure, tr, td').forEach((el) => {
      if (set.has(el)) return;
      if (cs(el).cursor !== 'pointer') return;
      const p = el.parentElement;
      if (p && cs(p).cursor === 'pointer') return;
      set.add(el);
    });

    const ok: HTMLElement[] = [];
    for (const el of set) {
      if (el === layer || el.closest(SKIP_SEL)) continue;
      if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') continue;
      if (el.getAttribute('tabindex') === '-1' && !el.hasAttribute('data-fnav-ti') && !el.hasAttribute('data-fnav')) continue;
      if (el instanceof HTMLInputElement) {
        if (el.type === 'hidden') continue;
        if (el.readOnly && TEXT_TYPES.has(el.type)) continue;
        if (isToggleInput(el) && el.closest('label')) continue; // the label is the control
      }
      if (el instanceof HTMLLabelElement) {
        const t = el.querySelector('input');
        if (!t || !isToggleInput(t) || t.disabled) continue;
      }
      // Inside a real button: the button is the control.
      const host = el.parentElement?.closest('button, a[href], select');
      if (host && layer.contains(host)) continue;
      // Inside a toggle row's label: the label is the control (but a text box or colour in a label is its own).
      const lab = el.parentElement?.closest('label');
      if (lab && !(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement || el instanceof HTMLButtonElement) && lab.querySelector('input[type="checkbox"], input[type="radio"]')) continue;
      if (!this.visible(el, layer, cs)) continue;
      ok.push(el);
    }
    // A clickable wrapper around a single control that fills it is the same stop.
    const final = ok.filter((el) => {
      if (nativeFocusable(el) || el instanceof HTMLLabelElement) return true;
      const inner = ok.filter((o) => o !== el && el.contains(o));
      if (inner.length !== 1) return true;
      const a = el.getBoundingClientRect();
      const b = inner[0].getBoundingClientRect();
      return b.width * b.height < a.width * a.height * 0.6;
    });
    // Small step buttons hugging a slider (◀ [====] ▶) are the slider's own left / right: not stops.
    return final.filter((el) => !this.isStepper(el, final));
  }

  private isStepper(el: HTMLElement, list: HTMLElement[]): boolean {
    if (!(el instanceof HTMLButtonElement)) return false;
    const r = el.getBoundingClientRect();
    if (r.width > 48 || r.height > 48) return false;
    const cy = r.top + r.height / 2;
    return list.some((o) => {
      if (!isRange(o)) return false;
      const q = o.getBoundingClientRect();
      if (Math.abs(q.top + q.height / 2 - cy) > 14) return false;
      return (q.left >= r.right && q.left - r.right <= 16) || (r.left >= q.right && r.left - q.right <= 16);
    });
  }

  private visible(el: HTMLElement, layer: HTMLElement, cs: (e: Element) => CSSStyleDeclaration): boolean {
    let r: { left: number; right: number; top: number; bottom: number; width: number; height: number } = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = cs(el);
    if (s.visibility === 'hidden' || s.pointerEvents === 'none' || s.display === 'none') return false;
    let opacity = 1;
    for (let a: HTMLElement | null = el; a && a !== document.body; a = a.parentElement) {
      const as = cs(a);
      opacity *= parseFloat(as.opacity || '1');
      if (opacity < 0.05 || as.display === 'none') return false;
      if (a !== el && (as.overflowX !== 'visible' || as.overflowY !== 'visible')) {
        const ar = a.getBoundingClientRect();
        const scrollY = /(auto|scroll)/.test(as.overflowY) && a.scrollHeight > a.clientHeight + 1;
        const scrollX = /(auto|scroll)/.test(as.overflowX) && a.scrollWidth > a.clientWidth + 1;
        if (scrollY || scrollX) {
          // It can be scrolled into this box: from here up, the box is what has to show.
          r = ar;
        } else {
          const outside = r.right <= ar.left + 1 || r.left >= ar.right - 1 || r.bottom <= ar.top + 1 || r.top >= ar.bottom - 1;
          if (outside) return false;
        }
      }
      if (a === layer) break;
    }
    return true;
  }

  // ================================================================ focus

  private setModality(m: Modality): void {
    if (m === this.modality) return;
    this.modality = m;
    document.body.classList.toggle('fnav-mode-key', m === 'key');
    document.body.classList.toggle('fnav-mode-pad', m === 'pad');
    if (m === 'pointer') {
      this.closePalette();
    }
  }

  private ringShown(): boolean {
    return this.modality !== 'pointer' && !!this.cur && this.state().active;
  }

  /** Make sure a control is focused; returns false when this press only revealed the focus. */
  private ensureFocus(): boolean {
    const valid = this.cur && this.cur.isConnected && this.candidates().includes(this.cur);
    if (valid) return true;
    // Focus was showing and the screen just re-rendered under it: restore it and carry on.
    const wasShowing = !!this.cur && this.modality !== 'pointer';
    const ae = document.activeElement as HTMLElement | null;
    if (!wasShowing && ae && ae !== document.body && this.candidates().includes(ae)) {
      this.setCur(ae, false);
      return true;
    }
    this.reconcile(true);
    return wasShowing && !!this.cur;
  }

  private onFocusIn = (e: FocusEvent): void => {
    if (this.selfFocusing) return;
    const t = e.target as HTMLElement;
    if (!this.state().active) return;
    const list = this.candidates();
    const hit = list.includes(t) ? t : list.find((c) => c instanceof HTMLLabelElement && c.contains(t)) ?? null;
    if (!hit) return;
    // Focus that follows a click is a pointer user's; anything else (Tab, a screen's own focus()) is followed.
    if (performance.now() - this.lastPointerAt > 400 && this.modality === 'pointer' && !isTextField(t)) this.setModality('key');
    this.setCur(hit, false, false);
  };

  private setCur(el: HTMLElement | null, scroll = true, focusReal = true): void {
    if (this.cur && this.cur !== el) this.cur.removeAttribute('data-fnav-cur');
    this.cur = el;
    if (!el) {
      this.ring.classList.remove('on');
      return;
    }
    el.setAttribute('data-fnav-cur', '');
    const list = this.candidates();
    const key = keyOf(el);
    const same = list.filter((c) => keyOf(c) === key);
    const idx = same.indexOf(el);
    this.curKey = idx > 0 ? `${key}@${idx}` : key;
    this.curRect = el.getBoundingClientRect();
    if (this.layerSig) this.memory.set(this.layerSig, this.curKey);
    if (scroll) this.scrollTo(el);
    if (focusReal && this.modality !== 'pointer') this.realFocus(el);
  }

  private realFocus(el: HTMLElement): void {
    const ae = document.activeElement as HTMLElement | null;
    if (isTextField(el) && this.modality === 'pad') {
      // No soft keyboard popping up on a phone: the pad types with the on-screen keyboard.
      if (ae && ae !== document.body && isTextField(ae)) ae.blur();
      return;
    }
    if (ae === el) return;
    if (!nativeFocusable(el)) {
      el.setAttribute('tabindex', '-1');
      el.setAttribute('data-fnav-ti', '');
    }
    this.selfFocusing = true;
    try {
      el.focus({ preventScroll: true });
    } finally {
      this.selfFocusing = false;
    }
  }

  /** Scroll every scrolling ancestor just enough to show the control (never the page itself). */
  private scrollTo(el: HTMLElement): void {
    const m = 18;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      const sy = /(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1;
      const sx = /(auto|scroll)/.test(cs.overflowX) && a.scrollWidth > a.clientWidth + 1;
      if (!sy && !sx) continue;
      const r = el.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      if (sy) {
        if (r.top < ar.top + m) a.scrollTop -= ar.top + m - r.top;
        else if (r.bottom > ar.bottom - m) a.scrollTop += Math.min(r.bottom - (ar.bottom - m), r.top - (ar.top + m));
      }
      if (sx) {
        if (r.left < ar.left + m) a.scrollLeft -= ar.left + m - r.left;
        else if (r.right > ar.right - m) a.scrollLeft += Math.min(r.right - (ar.right - m), r.left - (ar.left + m));
      }
    }
  }

  private findByKey(list: HTMLElement[], key: string): HTMLElement | null {
    if (!key) return null;
    const at = key.lastIndexOf('@');
    let base = key;
    let idx = 0;
    if (at > 0 && /^\d+$/.test(key.slice(at + 1))) {
      base = key.slice(0, at);
      idx = parseInt(key.slice(at + 1), 10);
    }
    const same = list.filter((c) => keyOf(c) === base);
    return same[idx] ?? same[0] ?? null;
  }

  private defaultFor(layer: HTMLElement, list: HTMLElement[]): HTMLElement | null {
    const pick = (sel: string, last = false): HTMLElement | null => {
      const hits = list.filter((el) => el.matches(sel));
      return (last ? hits[hits.length - 1] : hits[0]) ?? null;
    };
    void layer;
    return (
      pick('[data-fnav-default], [autofocus]') ??
      pick('[data-osk-ch]') ??
      // A screen over a paused ride: carrying on is the safe default.
      (list.find((el) => el.matches('[data-pause-act="resume"]') || (el.matches(BACK_SEL) && /resume/i.test(el.textContent ?? ''))) ?? null) ??
      pick('.btn.lime:not(.btn-sm)', true) ??
      pick('.nav-btn.primary') ??
      pick('.btn.accent') ??
      list[0] ??
      null
    );
  }

  /** Put focus back after a re-render, or on the screen's default when a new screen opens. */
  private reconcile(force = false): void {
    const st = this.state();
    if (!st.active || !st.layer) {
      if (this.cur) this.setCur(null);
      this.layerEl = null;
      this.updateLegend();
      return;
    }
    const sig = this.sigOf(st.layer);
    const changed = sig !== this.layerSig || (st.layer !== this.layerEl && !st.layer.isConnected);
    if (sig !== this.layerSig) {
      this.layerSig = sig;
    }
    this.layerEl = st.layer;
    if (this.modality === 'pointer' && !force) {
      this.updateLegend();
      return;
    }
    const list = this.candidates();
    const ae = document.activeElement as HTMLElement | null;
    // Never pull focus away from someone typing.
    if (ae && isTextField(ae) && ae.isConnected && st.layer.contains(ae) && list.includes(ae)) {
      if (this.cur !== ae) this.setCur(ae, false, false);
      this.updateLegend();
      return;
    }
    if (this.cur && this.cur.isConnected && list.includes(this.cur) && !changed) {
      this.curRect = this.cur.getBoundingClientRect();
      this.updateLegend();
      return;
    }
    let next: HTMLElement | null = null;
    if (sig === this.layerSig && !changed) next = this.findByKey(list, this.curKey);
    if (!next) next = this.findByKey(list, this.memory.get(sig) ?? '');
    if (!next && !changed && this.curRect && list.length) next = this.nearest(list, this.curRect);
    if (!next) next = this.defaultFor(st.layer, list);
    const wasTyping = isTextField(this.cur) && document.activeElement === this.cur;
    this.setCur(next, true, true);
    if (wasTyping && next && isTextField(next) && this.modality === 'key') {
      const n = next as HTMLInputElement;
      try {
        n.setSelectionRange(n.value.length, n.value.length);
      } catch {
        /* not a text input */
      }
    }
    this.updateLegend();
  }

  private nearest(list: HTMLElement[], r: DOMRect): HTMLElement | null {
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let best: HTMLElement | null = null;
    let bd = Infinity;
    for (const el of list) {
      const q = el.getBoundingClientRect();
      const d = Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy);
      if (d < bd) {
        bd = d;
        best = el;
      }
    }
    return best;
  }

  // ================================================================ spatial moves

  /** The best control from `from` in direction `dir`, wrapping vertically at the ends. */
  private pick(from: HTMLElement, dir: Dir, list: HTMLElement[], wrap = true): HTMLElement | null {
    const f = from.getBoundingClientRect();
    const fx = f.left + f.width / 2;
    const fy = f.top + f.height / 2;
    const horiz = dir === 'left' || dir === 'right';
    const sign = dir === 'right' || dir === 'down' ? 1 : -1;
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    for (const el of list) {
      if (el === from) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const nested = el.contains(from) || from.contains(el);
      const dc = horiz ? (cx - fx) * sign : (cy - fy) * sign;
      if (dc <= 1) continue;
      let primary: number;
      if (horiz) primary = sign > 0 ? r.left - f.right : f.left - r.right;
      else primary = sign > 0 ? r.top - f.bottom : f.top - r.bottom;
      if (!nested && primary < -Math.min(horiz ? f.width : f.height, horiz ? r.width : r.height) * 0.5) continue;
      primary = Math.max(0, primary) + dc * 0.05;
      const gap = horiz
        ? Math.max(0, Math.max(r.top, f.top) - Math.min(r.bottom, f.bottom))
        : Math.max(0, Math.max(r.left, f.left) - Math.min(r.right, f.right));
      const off = horiz ? Math.abs(cy - fy) : Math.abs(cx - fx);
      const score = primary + gap * 2.5 + off * 0.12;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (best || !wrap || horiz) return best;
    // Wrap: from the bottom to the top row (or back), closest in line.
    let ext = Infinity;
    for (const el of list) {
      const r = el.getBoundingClientRect();
      ext = Math.min(ext, sign > 0 ? r.top : -r.bottom);
    }
    let w: HTMLElement | null = null;
    let wd = Infinity;
    for (const el of list) {
      if (el === from) continue;
      const r = el.getBoundingClientRect();
      const edge = sign > 0 ? r.top : -r.bottom;
      if (edge > ext + 24) continue;
      const d = Math.abs(r.left + r.width / 2 - fx);
      if (d < wd) {
        wd = d;
        w = el;
      }
    }
    return w;
  }

  private move(dir: Dir): void {
    if (!this.ensureFocus() || !this.cur) return;
    const list = this.candidates();
    let next = this.pick(this.cur, dir, list, false);
    if (!next && (dir === 'up' || dir === 'down')) {
      // Text below the last control (the Controls sheet, a long note): scroll it before wrapping round.
      if (this.scrollLayer(dir)) return;
      next = this.pick(this.cur, dir, list, true);
    }
    if (next) {
      this.setCur(next);
      this.updateLegend();
    } else {
      this.bump(dir);
    }
  }

  private scrollLayer(dir: Dir): boolean {
    const sign = dir === 'down' ? 1 : -1;
    const scrollable = (a: HTMLElement): boolean => /(auto|scroll)/.test(getComputedStyle(a).overflowY) && a.scrollHeight > a.clientHeight + 1;
    const boxes: HTMLElement[] = [];
    for (let a = this.cur?.parentElement ?? null; a && a !== document.body; a = a.parentElement) if (scrollable(a)) boxes.push(a);
    const layer = this.state().layer;
    if (!boxes.length && layer) {
      let best: HTMLElement | null = null;
      let area = 0;
      layer.querySelectorAll<HTMLElement>('div, section, ul, main, article').forEach((a) => {
        if (!scrollable(a)) return;
        const r = a.getBoundingClientRect();
        if (r.width * r.height > area) {
          area = r.width * r.height;
          best = a;
        }
      });
      if (best) boxes.push(best);
    }
    for (const b of boxes) {
      const can = sign > 0 ? b.scrollTop + b.clientHeight < b.scrollHeight - 2 : b.scrollTop > 1;
      if (!can) continue;
      b.scrollTop += sign * Math.max(60, b.clientHeight * 0.6);
      this.engine.input.noteUiInput();
      return true;
    }
    return false;
  }

  private bump(dir: Dir): void {
    this.ring.classList.remove('bump-up', 'bump-down', 'bump-left', 'bump-right');
    void this.ring.offsetWidth;
    this.ring.classList.add(`bump-${dir}`);
  }

  // ================================================================ actions

  private activate(): void {
    if (!this.ensureFocus() || !this.cur) return;
    const el = this.cur;
    this.pulseUntil = performance.now() + 220;
    this.engine.input.noteUiInput();
    if (el instanceof HTMLInputElement) {
      if (el.type === 'color') return this.openPalette(el);
      if (el.type === 'range') return; // left / right adjust
      if (isTextField(el)) {
        if (this.modality === 'pad') return this.openOsk(el);
        el.focus();
        return;
      }
    }
    if (el instanceof HTMLTextAreaElement) {
      if (this.modality === 'pad') return;
      el.focus();
      return;
    }
    if (el instanceof HTMLSelectElement) return this.stepSelect(el, 1, true);
    el.click();
    this.invalidate();
  }

  private stepSelect(el: HTMLSelectElement, d: number, wrap: boolean): void {
    const opts = Array.from(el.options);
    if (!opts.length) return;
    let i = el.selectedIndex;
    for (let k = 0; k < opts.length; k++) {
      i += d;
      if (i < 0 || i >= opts.length) {
        if (!wrap) return this.bump(d < 0 ? 'left' : 'right');
        i = (i + opts.length) % opts.length;
      }
      if (!opts[i].disabled) break;
    }
    if (i === el.selectedIndex) return;
    el.selectedIndex = i;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    this.engine.input.noteUiInput();
    this.invalidate();
  }

  private stepRange(el: HTMLInputElement, d: number, held: number): void {
    const min = el.min === '' ? 0 : parseFloat(el.min);
    const max = el.max === '' ? 100 : parseFloat(el.max);
    const span = max - min;
    if (!(span > 0)) return;
    const raw = el.step === 'any' || el.step === '' ? (el.step === '' ? 1 : span / 50) : parseFloat(el.step);
    const base = Number.isFinite(raw) && raw > 0 ? raw : span / 50;
    // A sensible stride: no more than about 40 presses end to end, faster while held.
    let step = base * Math.max(1, Math.round(span / 40 / base));
    if (held > 8) step *= 3;
    const cur = parseFloat(el.value);
    let v = clamp((Number.isFinite(cur) ? cur : min) + d * step, min, max);
    v = min + Math.round((v - min) / base) * base;
    v = clamp(parseFloat(v.toFixed(6)), min, max);
    if (v === cur) return this.bump(d < 0 ? 'left' : 'right');
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    this.engine.input.noteUiInput();
  }

  /** Left / right on a control that has a value of its own; returns false when it should move focus instead. */
  /** A control beside `el` in the same row, in that direction (left / right then move there instead of adjusting). */
  private rowNeighbour(el: HTMLElement, dir: Dir, list: HTMLElement[]): HTMLElement | null {
    const n = this.pick(el, dir, list, false);
    if (!n) return null;
    const a = el.getBoundingClientRect();
    const b = n.getBoundingClientRect();
    const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return overlap > Math.min(a.height, b.height) * 0.5 ? n : null;
  }

  /** Does left / right change this control's value (rather than move focus)? */
  private adjusts(el: HTMLElement, dir: Dir, list: HTMLElement[]): boolean {
    if (dir !== 'left' && dir !== 'right') return false;
    if (!isRange(el) && !(el instanceof HTMLSelectElement)) return false;
    // A slider or a list alone in its row adjusts; one in a row of controls (the builder's
    // Scenery / Width / Hillside) moves along the row, and A cycles its options.
    return !this.rowNeighbour(el, dir, list);
  }

  private adjust(dir: Dir, held: number): boolean {
    const el = this.cur;
    if (!el || (dir !== 'left' && dir !== 'right')) return false;
    if (!this.adjusts(el, dir, this.candidates())) return false;
    const d = dir === 'left' ? -1 : 1;
    if (isRange(el)) {
      this.stepRange(el, d, held);
      return true;
    }
    if (el instanceof HTMLSelectElement) {
      this.stepSelect(el, d, false);
      return true;
    }
    return false;
  }

  private findBack(): HTMLElement | null {
    const list = this.candidates();
    const exact = list.filter((el) => el.matches(BACK_SEL));
    if (exact.length) {
      const order = BACK_SEL.split(',');
      exact.sort((a, b) => order.findIndex((s) => a.matches(s)) - order.findIndex((s) => b.matches(s)));
      return exact[0];
    }
    return (
      list.find((el) => {
        if (!(el instanceof HTMLButtonElement)) return false;
        const lbl = el.getAttribute('aria-label') ?? '';
        if (/remove|delete/i.test(lbl)) return false;
        return BACK_TEXT.test(el.textContent ?? '') || /^close$/i.test(lbl);
      }) ?? null
    );
  }

  private back(): void {
    this.engine.input.noteUiInput();
    if (this.pal) return this.closePalette();
    if (this.osk) return this.closeOsk();
    const el = this.findBack();
    if (!el) return;
    if (this.modality !== 'pointer') this.setCur(el, false, false);
    el.click();
    this.invalidate();
  }

  private tabGroups(): HTMLElement[][] {
    const list = this.candidates();
    const byParent = new Map<Element, HTMLElement[]>();
    for (const el of list) {
      const isTab =
        el.getAttribute('role') === 'tab' ||
        el.parentElement?.getAttribute('role') === 'tablist' ||
        /(^|\s|-)tab(\s|$)/.test(el.className) ||
        el.hasAttribute('data-gtab');
      if (!isTab || !el.parentElement) continue;
      const g = byParent.get(el.parentElement) ?? [];
      g.push(el);
      byParent.set(el.parentElement, g);
    }
    return Array.from(byParent.values()).filter((g) => g.length >= 2);
  }

  private isOn(el: HTMLElement): boolean {
    return (
      el.classList.contains('active') ||
      el.classList.contains('on') ||
      el.classList.contains('selected') ||
      el.getAttribute('aria-selected') === 'true' ||
      el.getAttribute('aria-pressed') === 'true' ||
      el.getAttribute('aria-checked') === 'true'
    );
  }

  /** Shoulder buttons: the screen's tabs if it has any, otherwise a page through a long list. */
  private tab(d: number): boolean {
    const groups = this.tabGroups();
    if (groups.length) {
      const g = groups[0];
      const i = Math.max(0, g.findIndex((el) => this.isOn(el)));
      const j = clamp(i + d, 0, g.length - 1);
      if (j === i) {
        this.bump(d < 0 ? 'left' : 'right');
        return true;
      }
      const inBar = !!this.cur && g.includes(this.cur);
      const target = g[j];
      if (inBar || this.modality !== 'pointer') {
        this.setCur(target, true, false);
      }
      this.engine.input.noteUiInput();
      target.click();
      this.invalidate();
      return true;
    }
    return this.page(d);
  }

  private page(d: number): boolean {
    if (!this.ensureFocus() || !this.cur) return true;
    let sc: HTMLElement | null = null;
    for (let a = this.cur.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (/(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) {
        sc = a;
        break;
      }
    }
    if (!sc) return false;
    const r = this.cur.getBoundingClientRect();
    const targetY = r.top + r.height / 2 + d * sc.clientHeight * 0.85;
    const inside = this.candidates().filter((el) => sc!.contains(el) && el !== this.cur);
    let best: HTMLElement | null = null;
    let bd = Infinity;
    for (const el of inside) {
      const q = el.getBoundingClientRect();
      const cy = q.top + q.height / 2;
      if ((cy - (r.top + r.height / 2)) * d <= 0) continue;
      const dist = Math.abs(cy - targetY) + Math.abs(q.left - r.left) * 0.3;
      if (dist < bd) {
        bd = dist;
        best = el;
      }
    }
    if (best) this.setCur(best);
    else this.bump(d < 0 ? 'up' : 'down');
    return true;
  }

  /** Tab / Shift+Tab: stay inside the open layer, in document order. */
  private cycle(d: number): void {
    const list = this.candidates();
    if (!list.length) return;
    if (!this.cur || !list.includes(this.cur)) {
      this.ensureFocus();
      return;
    }
    const i = list.indexOf(this.cur);
    this.setCur(list[(i + d + list.length) % list.length]);
  }

  // ================================================================ keyboard

  private photoLayer(): boolean {
    const l = this.state().layer;
    return !!l && l.classList.contains('cap-photo');
  }

  /** While watching a race, ← / → (and the d-pad) switch rider: they are not ours. */
  private horizontalReserved(): boolean {
    return this.engine.mode === 'menu' && this.engine.spectating && !this.osk && !this.pal;
  }

  private onKey = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const st = this.state();
    if (!st.active) {
      // Riding on the keyboard: the next menu (pause, finish) opens with focus shown.
      if (!isTextField(document.activeElement)) this.setModality('key');
      return;
    }
    const typing = isTextField(document.activeElement);
    // A real keyboard while the on-screen one is up: hand the text box back to it.
    if (this.osk && e.key.length === 1) {
      const input = this.oskInput();
      this.closeOsk();
      this.setModality('key');
      if (input) {
        this.setCur(input, false, false);
        input.focus();
      }
      return;
    }
    let handled = true;
    const k = e.key;
    const arrow: Dir | null = k === 'ArrowUp' ? 'up' : k === 'ArrowDown' ? 'down' : k === 'ArrowLeft' ? 'left' : k === 'ArrowRight' ? 'right' : null;
    if (arrow) {
      const horiz = arrow === 'left' || arrow === 'right';
      if (horiz && this.horizontalReserved()) return;
      if (typing && horiz && !this.caretAtEdge(arrow)) return; // the caret moves inside the text
      this.setModality('key');
      if (!this.ensureFocus()) handled = true;
      else if (!(horiz && this.adjust(arrow, e.repeat ? 9 : 0))) this.move(arrow);
    } else if (k === 'Enter' || k === ' ') {
      if (typing) return;
      if (e.repeat) {
        e.preventDefault();
        return;
      }
      this.setModality('key');
      this.activate();
    } else if (k === 'Escape') {
      if (e.repeat) return;
      if (typing && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
        this.setModality('key');
        if (this.cur) this.realFocusLater();
      } else {
        if (this.modality === 'pointer' && (this.pal || this.osk)) this.setModality('key');
        this.back();
      }
    } else if (k === 'Tab') {
      this.setModality('key');
      this.cycle(e.shiftKey ? -1 : 1);
    } else if (k === 'PageUp' || k === 'PageDown') {
      if (typing) return;
      this.setModality('key');
      handled = this.tab(k === 'PageUp' ? -1 : 1);
    } else if ((k === 'q' || k === 'Q' || k === 'e' || k === 'E') && !typing) {
      if (!this.tabGroups().length) return;
      this.setModality('key');
      this.tab(k === 'q' || k === 'Q' ? -1 : 1);
    } else if ((k === 'p' || k === 'P') && !typing && st.layer?.querySelector('[data-pause-act="resume"]')) {
      if (e.repeat) return;
      this.back();
    } else if ((k === 'Backspace' || k === 'Delete') && this.osk) {
      this.oskEdit((v) => v.slice(0, -1));
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
      this.engine.input.noteUiInput();
    }
  };

  private caretAtEdge(dir: Dir): boolean {
    const el = document.activeElement;
    if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return false;
    try {
      const a = el.selectionStart;
      const b = el.selectionEnd;
      if (a === null || b === null || a !== b) return false;
      return dir === 'left' ? a === 0 : a === el.value.length;
    } catch {
      return false;
    }
  }

  private realFocusLater(): void {
    const el = this.cur;
    if (!el || isTextField(el)) return;
    requestAnimationFrame(() => {
      if (this.cur === el) this.realFocus(el);
    });
  }

  // ================================================================ gamepad

  private frame = (t: number): void => {
    requestAnimationFrame(this.frame);
    try {
      this.pollPad(t);
      this.drawRing(t);
    } catch (err) {
      console.error('focus nav', err);
    }
  };

  private padDir(pad: Gamepad, photo: boolean): Dir | null {
    const b = (i: number) => Boolean(pad.buttons[i]?.pressed);
    if (b(12)) return 'up';
    if (b(13)) return 'down';
    if (b(14)) return 'left';
    if (b(15)) return 'right';
    if (photo) return null;
    const x = pad.axes[0] ?? 0;
    const y = pad.axes[1] ?? 0;
    const mag = Math.max(Math.abs(x), Math.abs(y));
    // Hysteresis: engage past 0.55, let go under 0.35.
    if (this.stickDir && mag > 0.35) {
      const keep = this.stickDir === 'left' || this.stickDir === 'right' ? Math.abs(x) >= Math.abs(y) * 0.8 : Math.abs(y) >= Math.abs(x) * 0.8;
      if (keep) return this.stickDir;
    }
    if (mag < 0.55) {
      this.stickDir = null;
      return null;
    }
    this.stickDir = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
    return this.stickDir;
  }

  private pollPad(t: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads ?? []).find((p): p is Gamepad => !!p && p.connected && p.mapping === 'standard') ?? null;
    if (!pad) {
      this.padPrev = [];
      this.dirHeld = null;
      return;
    }
    const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
    const st = this.state();
    const any = pressed.some(Boolean) || pad.axes.slice(0, 2).some((a) => Math.abs(a ?? 0) > 0.55);
    if (!st.active) {
      if (any) this.setModality('pad');
      this.padPrev = pressed;
      this.wasActive = false;
      this.dirHeld = null;
      this.dirLatched = true;
      return;
    }
    const photo = this.photoLayer();
    let dir = this.padDir(pad, photo);
    if (dir && (dir === 'left' || dir === 'right') && this.horizontalReserved()) dir = null;
    if (!this.wasActive) {
      // Whatever was held when the menu came up (the Start that paused) is not a menu press.
      this.wasActive = true;
      this.padPrev = pressed;
      this.dirHeld = dir;
      this.dirLatched = !!dir;
      return;
    }
    const prev = this.padPrev;
    const edge = (i: number) => pressed[i] && !prev[i];
    const anyEdge = pressed.some((p, i) => p && !prev[i]);
    this.padPrev = pressed;
    if (anyEdge || (dir && dir !== this.dirHeld)) {
      const was = this.modality;
      this.setModality('pad');
      if (was === 'pointer' || !this.cur) {
        // The first touch of the pad shows where focus is; it does not press anything.
        this.ensureFocus();
        this.dirHeld = dir;
        this.dirLatched = !!dir;
        this.updateLegend();
        return;
      }
    }
    // Directions, with auto-repeat while held.
    if (dir !== this.dirHeld) {
      this.dirHeld = dir;
      this.dirLatched = false;
      this.dirCount = 0;
      this.dirFrames = 0;
      if (dir) {
        this.padStep(dir, 0);
        this.dirNext = t + 420;
      }
    } else if (dir && !this.dirLatched && ++this.dirFrames >= 3 && t >= this.dirNext) {
      // (Held for a while and over several polls, so one slow frame never turns a tap into two moves.)
      this.dirCount++;
      this.padStep(dir, this.dirCount);
      this.dirNext = t + (this.dirCount > 6 ? 55 : 105);
    }
    if (edge(0)) this.activate();
    if (this.osk) {
      if (edge(2)) this.oskEdit((v) => v.slice(0, -1));
      if (edge(3)) this.oskSpaceOrShift();
      if (edge(9)) this.closeOsk();
      if (edge(1)) this.closeOsk();
      return;
    }
    if (photo) return; // photo mode keeps B, Start, Y, the bumpers, triggers and sticks
    if (edge(1) || edge(9)) this.back();
    if (edge(4)) this.tab(-1);
    if (edge(5)) this.tab(1);
  }

  private padStep(dir: Dir, held: number): void {
    this.engine.input.noteUiInput();
    if (!this.ensureFocus()) return;
    if (this.adjust(dir, held)) return;
    this.move(dir);
  }

  // ================================================================ drawing

  private drawRing(t: number): void {
    const show = this.ringShown() && !!this.cur && this.cur.isConnected;
    if (!show || !this.cur) {
      if (this.ring.classList.contains('on')) this.ring.classList.remove('on');
      if (this.cur && !this.cur.isConnected) this.invalidate();
      return;
    }
    const r = this.cur.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) {
      this.ring.classList.remove('on');
      this.invalidate();
      return;
    }
    const pad = 4;
    const cs = getComputedStyle(this.cur);
    const radius = parseFloat(cs.borderTopLeftRadius) || 8;
    const st = this.ring.style;
    const l = `${Math.round(r.left - pad)}px`;
    const tp = `${Math.round(r.top - pad)}px`;
    const w = `${Math.round(r.width + pad * 2)}px`;
    const h = `${Math.round(r.height + pad * 2)}px`;
    if (st.left !== l) st.left = l;
    if (st.top !== tp) st.top = tp;
    if (st.width !== w) st.width = w;
    if (st.height !== h) st.height = h;
    const rad = `${Math.min(radius + pad, Math.min(r.width, r.height) / 2 + pad)}px`;
    if (st.borderRadius !== rad) st.borderRadius = rad;
    this.ring.classList.toggle('press', t < this.pulseUntil);
    if (!this.ring.classList.contains('on')) this.ring.classList.add('on');
    // Keep the button legend off the controls: the other corner when its own corner covers one.
    if (this.legend.classList.contains('on')) {
      const spots = this.legendSpots();
      const over = (q: { left: number; right: number; top: number; bottom: number }, lg: { left: number; right: number; top: number; bottom: number }): boolean =>
        !(q.right < lg.left - 6 || q.left > lg.right + 6 || q.bottom < lg.top - 6 || q.top > lg.bottom + 6);
      if (t >= this.legendCheckAt) {
        this.legendCheckAt = t + 400;
        const count = (lg: (typeof spots)[0]): number => this.candidates().filter((c) => over(c.getBoundingClientRect(), lg)).length;
        const n = spots.map(count);
        let best = 0;
        for (let i = 1; i < spots.length; i++) if (n[i] < n[best]) best = i;
        this.legendSpot = best;
      }
      let spot = this.legendSpot;
      if (over(r, spots[spot])) spot = spots.findIndex((sp) => !over(r, sp));
      if (spot < 0) spot = 0;
      for (let i = 0; i < 3; i++) {
        const want = i === spot;
        if (want !== this.legend.classList.contains(`at${i}`)) this.legend.classList.toggle(`at${i}`, want);
      }
    }
  }

  /** Where the legend sits normally and in its other corner (it is small; measured once per change). */
  private legendSpots(): { left: number; right: number; top: number; bottom: number }[] {
    const w = this.legend.offsetWidth;
    const h = this.legend.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const c = (vw - w) / 2;
    if (vw <= 640) {
      return [
        { left: c, right: c + w, top: vh - 12 - h, bottom: vh - 12 },
        { left: c, right: c + w, top: 10, bottom: 10 + h },
      ];
    }
    return [
      { left: vw - 14 - w, right: vw - 14, top: vh - 12 - h, bottom: vh - 12 },
      { left: c, right: c + w, top: vh - 12 - h, bottom: vh - 12 },
      { left: 14, right: 14 + w, top: vh - 12 - h, bottom: vh - 12 },
    ];
  }

  private aLabel(): string {
    const el = this.cur;
    if (!el) return 'Select';
    if (el.closest('.fnav-osk')) return el.hasAttribute('data-osk-ch') ? 'Type' : 'Press';
    if (el instanceof HTMLSelectElement) return 'Change';
    if (isRange(el)) return '';
    if (el instanceof HTMLInputElement && el.type === 'color') return 'Colour';
    if (isTextField(el)) return this.modality === 'pad' ? 'Keyboard' : 'Type';
    if (el instanceof HTMLLabelElement) return 'Toggle';
    return 'Select';
  }

  private updateLegend(): void {
    const st = this.state();
    let html = '';
    if (st.active && this.modality !== 'pointer' && this.cur) {
      const pad = this.modality === 'pad';
      const k = (label: string, cls = ''): string => `<kbd class="fnav-k${cls ? ` ${cls}` : ''}">${label}</kbd>`;
      const item = (keys: string, text: string): string => `<span class="fnav-li">${keys}<span>${esc(text)}</span></span>`;
      const parts: string[] = [];
      if (this.osk) {
        parts.push(item(pad ? k('A', 'a') : k('Enter'), 'Type'));
        parts.push(item(pad ? k('X', 'x') : k('⌫'), 'Delete'));
        if (this.oskProfile?.space || this.oskProfile?.shift) parts.push(item(pad ? k('Y', 'y') : '', this.oskProfile?.space ? 'Space' : 'Shift'));
        parts.push(item(pad ? k('B', 'b') : k('Esc'), 'Done'));
      } else {
        const photo = this.photoLayer();
        const el = this.cur;
        const cands = this.candidates();
        if (el && (this.adjusts(el, 'left', cands) || this.adjusts(el, 'right', cands))) parts.push(item(pad ? k('◄►', 'dp') : k('←→'), isRange(el) ? 'Adjust' : 'Change'));
        const a = this.aLabel();
        if (a) parts.push(item(pad ? k('A', 'a') : k('Enter'), a));
        if (photo) {
          if (pad) parts.push(item(k('B', 'b'), 'Done'), item(k('Sticks', 'wide'), 'Camera'));
        } else {
          const back = this.findBack();
          if (back) parts.push(item(pad ? k('B', 'b') : k('Esc'), back.matches('[data-pause-act="resume"]') ? 'Resume' : 'Back'));
          if (this.tabGroups().length) parts.push(item(pad ? `${k('LB', 'sh')}${k('RB', 'sh')}` : `${k('Q')}${k('E')}`, 'Tabs'));
        }
      }
      html = parts.join('');
    }
    if (html !== this.legendHtml) {
      this.legendHtml = html;
      this.legend.innerHTML = html;
      this.legend.classList.toggle('on', !!html);
    }
  }

  // ================================================================ on-screen keyboard

  private profileFor(input: HTMLInputElement | HTMLTextAreaElement): OskProfile {
    const max = input.maxLength > 0 ? input.maxLength : 32;
    const chunk = (s: string, n: number): string[] => {
      const out: string[] = [];
      for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n));
      return out;
    };
    if (input.id === 'mp-code') {
      return { label: 'Room code', rows: chunk(ROOM_CODE_ALPHABET, 8), max: 5, shift: false, space: false };
    }
    if (input.hasAttribute('data-tg-input')) {
      return { label: 'Trail code', rows: [...chunk('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 9), '0123456789-.'], max: Math.min(max, 64), shift: false, space: false };
    }
    const label =
      input.getAttribute('aria-label') ??
      input.closest('label')?.querySelector('span')?.textContent ??
      (input.id === 'mp-name' || input.id === 'mp-intro-name' ? 'Rider name' : 'Text');
    return { label: label.trim() || 'Text', rows: ['1234567890', 'qwertyuiop', "asdfghjkl'", 'zxcvbnm-_.'], max, shift: true, space: true };
  }

  private oskInput(): HTMLInputElement | HTMLTextAreaElement | null {
    if (!this.oskKey) return null;
    if (this.oskKey.startsWith('#')) {
      const el = document.getElementById(this.oskKey.slice(1));
      return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el : null;
    }
    const all = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'));
    return all.find((el) => keyOf(el) === this.oskKey) ?? null;
  }

  private openOsk(input: HTMLInputElement | HTMLTextAreaElement): void {
    this.closeOsk(false);
    this.oskKey = keyOf(input);
    this.oskProfile = this.profileFor(input);
    this.oskShift = false;
    const p = this.oskProfile;
    const el = document.createElement('div');
    el.className = 'fnav-osk fnav-layer';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', `On-screen keyboard: ${p.label}`);
    const rows = p.rows
      .map((row) => `<div class="fnav-osk-row">${Array.from(row).map((c) => `<button type="button" class="fnav-key" data-osk-ch="${esc(c)}">${esc(c)}</button>`).join('')}</div>`)
      .join('');
    el.innerHTML = `
      <div class="fnav-osk-card">
        <div class="fnav-osk-head"><span class="fnav-osk-label">${esc(p.label)}</span><span class="fnav-osk-count"></span></div>
        <div class="fnav-osk-field"><span class="fnav-osk-text"></span><i class="fnav-osk-caret"></i></div>
        <div class="fnav-osk-rows">${rows}
          <div class="fnav-osk-row fnav-osk-fn">
            ${p.shift ? '<button type="button" class="fnav-key wide" data-osk-fn="shift">⇧ Shift</button>' : ''}
            ${p.space ? '<button type="button" class="fnav-key space" data-osk-fn="space">Space</button>' : ''}
            <button type="button" class="fnav-key wide" data-osk-fn="del">⌫ Delete</button>
            <button type="button" class="fnav-key wide done" data-osk-fn="done">Done</button>
          </div>
        </div>
      </div>`;
    el.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-osk-ch], [data-osk-fn]');
      if (!b) {
        if (ev.target === el) this.closeOsk();
        return;
      }
      const ch = b.dataset.oskCh;
      if (ch !== undefined) this.oskEdit((v) => v + (this.oskShift ? ch.toUpperCase() : ch));
      const fn = b.dataset.oskFn;
      if (fn === 'del') this.oskEdit((v) => v.slice(0, -1));
      else if (fn === 'space') this.oskEdit((v) => v + ' ');
      else if (fn === 'shift') this.toggleShift();
      else if (fn === 'done') this.closeOsk();
    });
    document.body.appendChild(el);
    this.osk = el;
    if (document.activeElement instanceof HTMLElement && isTextField(document.activeElement)) document.activeElement.blur();
    this.oskRefresh();
    this.invalidate();
  }

  private toggleShift(): void {
    this.oskShift = !this.oskShift;
    this.osk?.querySelectorAll<HTMLElement>('[data-osk-ch]').forEach((b) => {
      const c = b.dataset.oskCh ?? '';
      b.textContent = this.oskShift ? c.toUpperCase() : c;
    });
    this.osk?.querySelector('[data-osk-fn="shift"]')?.classList.toggle('on', this.oskShift);
  }

  private oskSpaceOrShift(): void {
    if (this.oskProfile?.space) this.oskEdit((v) => v + ' ');
    else if (this.oskProfile?.shift) this.toggleShift();
  }

  private oskEdit(fn: (v: string) => string): void {
    const input = this.oskInput();
    const p = this.oskProfile;
    if (!input || !p) {
      this.closeOsk();
      return;
    }
    const next = fn(input.value).slice(0, p.max);
    if (next === input.value) {
      this.bump('right');
      return;
    }
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (this.oskShift && p.shift && next.length === 1) this.toggleShift();
    this.oskRefresh();
  }

  private oskRefresh(): void {
    if (!this.osk || !this.oskProfile) return;
    const input = this.oskInput();
    const v = input?.value ?? '';
    const t = this.osk.querySelector('.fnav-osk-text');
    if (t) t.textContent = v || '';
    this.osk.querySelector('.fnav-osk-field')?.classList.toggle('empty', !v);
    const c = this.osk.querySelector('.fnav-osk-count');
    if (c) c.textContent = `${v.length}/${this.oskProfile.max}`;
  }

  private closeOsk(restore = true): void {
    if (!this.osk) return;
    const input = this.oskInput();
    this.osk.remove();
    this.osk = null;
    this.oskProfile = null;
    if (input) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (restore) {
        this.curKey = keyOf(input);
        this.stateCache = null;
        this.candCache = null;
        const back = this.oskInput();
        if (back && this.candidates().includes(back)) this.setCur(back, true, false);
      }
    }
    this.oskKey = '';
    this.invalidate();
  }

  // ================================================================ colour palette

  private openPalette(input: HTMLInputElement): void {
    this.closePalette();
    this.palKey = keyOf(input);
    const label = input.closest('label')?.querySelector('span')?.textContent?.trim() || 'Colour';
    const cur = input.value.toLowerCase();
    const el = document.createElement('div');
    el.className = 'fnav-pal fnav-layer';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', `Pick a colour: ${label}`);
    const at = Math.max(0, PALETTE.indexOf(cur));
    const sw = PALETTE.map(
      (c, i) => `<button type="button" class="fnav-sw${c === cur ? ' on' : ''}" data-pal="${c}" style="--c:${c}" aria-label="${c}"${i === at ? ' data-fnav-default' : ''}></button>`
    ).join('');
    el.innerHTML = `
      <div class="fnav-pal-card">
        <div class="fnav-osk-head"><span class="fnav-osk-label">${esc(label)}</span><button type="button" class="fnav-key wide" data-pal-close>Close</button></div>
        <div class="fnav-pal-grid">${sw}</div>
      </div>`;
    el.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-pal], [data-pal-close]');
      if (!b) {
        if (ev.target === el) this.closePalette();
        return;
      }
      const c = b.dataset.pal;
      if (c) {
        const inp = this.palInput();
        if (inp) {
          inp.value = c;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      this.closePalette();
    });
    document.body.appendChild(el);
    this.pal = el;
    this.invalidate();
  }

  private palInput(): HTMLInputElement | null {
    if (!this.palKey) return null;
    if (this.palKey.startsWith('#')) {
      const el = document.getElementById(this.palKey.slice(1));
      return el instanceof HTMLInputElement ? el : null;
    }
    return Array.from(document.querySelectorAll<HTMLInputElement>('input[type="color"]')).find((el) => keyOf(el) === this.palKey) ?? null;
  }

  private closePalette(): void {
    if (!this.pal) return;
    this.pal.remove();
    this.pal = null;
    this.curKey = this.palKey;
    this.stateCache = null;
    this.candCache = null;
    const back = this.palInput();
    if (back && this.candidates().includes(back) && this.modality !== 'pointer') this.setCur(back, true, false);
    this.palKey = '';
    this.invalidate();
  }

  // ================================================================ tests

  private describe(el: HTMLElement): string {
    const txt = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${keyOf(el).slice(0, 80)}${txt ? ` "${txt}"` : ''}`;
  }

  private debugState(): Record<string, unknown> {
    const st = this.state();
    return {
      active: st.active,
      layer: st.layer ? this.sigOf(st.layer) : null,
      modality: this.modality,
      current: this.cur ? this.describe(this.cur) : null,
      currentKey: this.curKey,
      ring: this.ring.classList.contains('on'),
      legend: this.legend.textContent,
      osk: !!this.osk,
      palette: !!this.pal,
      count: this.candidates().length,
    };
  }

  /**
   * Breadth-first over directional moves exactly as a player makes them: left / right on a slider,
   * a list or a text box change it instead of moving, so those edges do not count.
   */
  private walk(start: HTMLElement, list: HTMLElement[]): Map<HTMLElement, { from: HTMLElement | null; dir: Dir | null }> {
    const seen = new Map<HTMLElement, { from: HTMLElement | null; dir: Dir | null }>([[start, { from: null, dir: null }]]);
    const queue = [start];
    while (queue.length) {
      const at = queue.shift()!;
      for (const d of ['up', 'down', 'left', 'right'] as Dir[]) {
        if (this.adjusts(at, d, list)) continue;
        const n = this.pick(at, d, list);
        if (n && !seen.has(n)) {
          seen.set(n, { from: at, dir: d });
          queue.push(n);
        }
      }
    }
    return seen;
  }

  /** Test hook: the presses that take focus from where it is to the first control matching `sel`. */
  private route(sel: string): Dir[] | null {
    const list = this.candidates();
    const start = this.cur && list.includes(this.cur) ? this.cur : null;
    if (!start) return null;
    const target = list.find((el) => el.matches(sel) || (el instanceof HTMLLabelElement && !!el.querySelector(sel)));
    if (!target) return null;
    const tree = this.walk(start, list);
    if (!tree.has(target)) return null;
    const dirs: Dir[] = [];
    for (let at: HTMLElement | null = target; at && at !== start; ) {
      const step: { from: HTMLElement | null; dir: Dir | null } = tree.get(at)!;
      if (step.dir) dirs.unshift(step.dir);
      at = step.from;
    }
    return dirs;
  }

  /** Every control on screen, and which of them directional moves can reach from the default focus. */
  private audit(): { layer: string | null; total: number; reached: number; unreachable: string[]; start: string | null } {
    const st = this.state();
    const list = this.candidates();
    if (!st.layer || !list.length) return { layer: st.layer ? this.sigOf(st.layer) : null, total: 0, reached: 0, unreachable: [], start: null };
    const start = (this.cur && list.includes(this.cur) ? this.cur : null) ?? this.defaultFor(st.layer, list) ?? list[0];
    const seen = new Set(this.walk(start, list).keys());
    // Independent cross-check: anything that plainly is a control must be (or hold, or sit in) a stop.
    const layer = st.layer;
    const missed: string[] = [];
    layer.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [role="button"], [data-start-zone], [data-select-bike]').forEach((el) => {
      if (el.closest(SKIP_SEL) || (el as HTMLButtonElement).disabled || el.getAttribute('tabindex') === '-1') return;
      if (el instanceof HTMLInputElement && (el.type === 'hidden' || (el.readOnly && TEXT_TYPES.has(el.type)))) return;
      const r = el.getBoundingClientRect();
      const toggle = isToggleInput(el);
      if (!toggle && (r.width < 2 || r.height < 2 || getComputedStyle(el).visibility === 'hidden')) return;
      if (toggle && !el.closest('label') && (r.width < 2 || r.height < 2)) return;
      if (this.isStepper(el, list)) return; // covered by its slider's left / right
      if (!list.some((c) => c === el || c.contains(el) || el.contains(c))) missed.push(this.describe(el));
    });
    return {
      layer: this.sigOf(st.layer),
      total: list.length,
      reached: seen.size,
      unreachable: [...list.filter((el) => !seen.has(el)).map((el) => this.describe(el)), ...missed.map((m) => `not a stop: ${m}`)],
      start: this.describe(start),
    };
  }
}
