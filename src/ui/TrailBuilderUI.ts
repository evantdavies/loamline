/**
 * Trail builder: an ordered list of pieces with one or two plain controls each, a live top-down
 * map and elevation profile, plain-language warnings, test ride, and copy link / share.
 * Loaded on demand (dynamic import from TrailsUI). Drafts are kept in localStorage.
 */
import './trailbuilder.css';
import { getZoneMeta } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import type { GeneratedZoneId } from '../types';
import { formatCustomId, parseGenId } from '../world/gen/codec';
import { compileTrail2 } from '../world/gen/compile2';
import {
  checkLayout,
  CompiledTrail,
  defaultPiece,
  MAX_PIECES,
  Piece,
  PieceKind,
  PIECE_ORDER,
  PIECE_SPECS,
  THEME_ACCENTS,
  THEME_LABELS,
  TrailHeader,
} from '../world/gen/pieces';
import { builderWarnings } from '../world/gen/warnings';
import { customDifficulty, isGenZoneId } from '../world/TrailGen';
import { drawTrailMap } from './trailMap';
import { copyText, trailLink } from './TrailsUI';

const DRAFTS_KEY = 'loamline_trail_drafts_v1';
const MAX_SAVED = 12;

interface DraftStore {
  current: string | null;
  saved: { id: string; at: number }[];
}

function readDrafts(): DraftStore {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? 'null') as Partial<DraftStore> | null;
    const current = raw && typeof raw.current === 'string' && isGenZoneId(raw.current) ? raw.current : null;
    const saved = Array.isArray(raw?.saved)
      ? raw!.saved.filter((d): d is { id: string; at: number } => !!d && typeof d.id === 'string' && isGenZoneId(d.id) && typeof d.at === 'number').slice(0, MAX_SAVED)
      : [];
    return { current, saved };
  } catch {
    return { current: null, saved: [] };
  }
}

function writeDrafts(d: DraftStore): void {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(d));
  } catch {
    // storage full or blocked: drafts are a convenience
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

const STARTER: Piece[] = [
  { k: 'S', a: 4, b: 3 },
  { k: 'A', a: 1, b: 0 },
  { k: 'L', a: 2, b: 0 },
];

const PIECE_ICON: Record<PieceKind, string> = {
  S: '│', L: '↰', R: '↱', O: '∿', A: '⌓', G: '⌒', D: '⌐', K: '⁂', T: '≋', M: '≈', W: '▬', B: '╤', J: '⟋', P: 'Y', C: '⚑', H: '⇣',
};

export interface BuilderOptions {
  engine: GameEngine;
  initialId?: GeneratedZoneId;
  testRide: (id: GeneratedZoneId) => void;
}

let open: TrailBuilder | null = null;

export function openTrailBuilder(o: BuilderOptions): void {
  open?.close();
  open = new TrailBuilder(o);
}

class TrailBuilder {
  private el: HTMLElement;
  private header: TrailHeader = { theme: 2, width: 1, slope: 0 };
  private pieces: Piece[] = [];
  private selected = -1;
  private compiled: (CompiledTrail & { est?: { time: number } }) | null = null;
  private msg = '';
  private showSaved = false;
  private onResize = (): void => this.drawMap();

  constructor(private o: BuilderOptions) {
    const drafts = readDrafts();
    const start = o.initialId ?? drafts.current;
    if (!this.load(start)) this.pieces = STARTER.map((p) => ({ ...p }));
    this.el = document.createElement('div');
    this.el.className = 'tb-veil';
    document.body.appendChild(this.el);
    window.addEventListener('resize', this.onResize);
    this.render();
  }

  private load(id: string | null | undefined): boolean {
    if (!id) return false;
    const p = parseGenId(id);
    if (!p || p.kind !== 'custom') return false;
    this.header = { ...p.header };
    this.pieces = p.pieces.map((x) => ({ ...x }));
    this.selected = -1;
    return true;
  }

  public close(): void {
    window.removeEventListener('resize', this.onResize);
    this.el.remove();
    if (open === this) open = null;
  }

  private get id(): GeneratedZoneId | null {
    if (!this.pieces.length) return null;
    const id = formatCustomId(this.header, this.pieces);
    return isGenZoneId(id) ? id : null;
  }

  private save(): void {
    const d = readDrafts();
    d.current = this.id;
    writeDrafts(d);
  }

  private changed(): void {
    this.msg = '';
    this.save();
    this.render();
  }

  private render(): void {
    const id = this.id;
    try {
      // The builder makes version-2 trails (src/world/gen/compile2.ts).
      this.compiled = compileTrail2(this.header, this.pieces);
    } catch {
      this.compiled = null;
    }
    const meta = id ? getZoneMeta(id) : null;
    const warnings = this.compiled ? builderWarnings(this.header, this.pieces, this.compiled) : [];
    const finish = this.compiled ? Math.round(this.compiled.finishS) : 0;
    // A rider coasting off the brakes, as the compiler estimated it while laying the trail.
    const est = this.compiled?.est ? this.compiled.est.time : 0;
    const errors = warnings.filter((w) => w.level === 'error').length;
    const listScroll = (this.el.querySelector('.tb-list') as HTMLElement | null)?.scrollTop ?? 0;

    const sel = (name: string, value: number, labels: string[], min: number, idx: number): string =>
      `<select class="tb-sel" data-tb-param="${name}" data-tb-i="${idx}" aria-label="${esc(name)}">${labels
        .map((l, j) => `<option value="${j + min}"${j + min === value ? ' selected' : ''}>${esc(l)}</option>`)
        .join('')}</select>`;

    const rows = this.pieces
      .map((p, i) => {
        const spec = PIECE_SPECS[p.k];
        const warn = warnings.some((w) => w.piece === i);
        return `
        <li class="tb-row${i === this.selected ? ' sel' : ''}${warn ? ' warn' : ''}" data-tb-row="${i}">
          <span class="tb-num">${i + 1}</span>
          <span class="tb-icon" aria-hidden="true">${PIECE_ICON[p.k]}</span>
          <span class="tb-name">${esc(spec.name)}</span>
          <span class="tb-params">
            ${spec.a ? sel(spec.a.label, p.a, spec.a.names, spec.a.min, i).replace('data-tb-param', 'data-tb-a') : ''}
            ${spec.b ? sel(spec.b.label, p.b, spec.b.names, spec.b.min, i).replace('data-tb-param', 'data-tb-b') : ''}
          </span>
          <span class="tb-move">
            <button class="tb-ic" data-tb-up="${i}" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>▲</button>
            <button class="tb-ic" data-tb-down="${i}" aria-label="Move down" ${i === this.pieces.length - 1 ? 'disabled' : ''}>▼</button>
            <button class="tb-ic del" data-tb-del="${i}" aria-label="Remove">✕</button>
          </span>
        </li>`;
      })
      .join('');

    const palette = PIECE_ORDER.map(
      (k) => `<button class="tb-add" data-tb-add="${k}" title="${esc(PIECE_SPECS[k].help)}" ${this.pieces.length >= MAX_PIECES ? 'disabled' : ''}><b>${PIECE_ICON[k]}</b>${esc(PIECE_SPECS[k].name)}</button>`
    ).join('');

    const drafts = readDrafts();
    const savedList = drafts.saved
      .map((d) => {
        const m = getZoneMeta(d.id as GeneratedZoneId);
        return `<li><button class="tb-load" data-tb-load="${esc(d.id)}">${esc(m.name)}<small>${esc(m.subtitle)}</small></button><button class="tb-ic del" data-tb-forget="${esc(d.id)}" aria-label="Delete">✕</button></li>`;
      })
      .join('');

    this.el.innerHTML = `
      <div class="tb-window" style="--zone:${THEME_ACCENTS[this.header.theme]}">
        <div class="panel-header tb-header">
          <div>
            <div class="panel-eyebrow">TRAIL BUILDER</div>
            <h2>${meta ? esc(meta.name) : 'New trail'}</h2>
          </div>
          <button class="btn ghost-close" data-tb-act="close">← Back</button>
        </div>
        <div class="tb-body">
          <div class="tb-left">
            <canvas class="tb-map" aria-label="Map and elevation profile"></canvas>
            <div class="tb-stats">
              <span><b>${finish} m</b> to the finish</span>
              <span>about <b>${est ? Math.round(est) : '—'} s</b></span>
              <span>difficulty <b>${customDifficulty(this.pieces)}/5</b></span>
              <span><b>${this.compiled?.tokens ?? 0}</b> cowbells</span>
            </div>
            <ul class="tb-warn">${warnings.map((w) => `<li class="${w.level}" ${w.piece >= 0 ? `data-tb-row="${w.piece}"` : ''}>${esc(w.text)}</li>`).join('') || '<li class="ok">Looks rideable.</li>'}</ul>
          </div>
          <div class="tb-right">
            <div class="tb-settings">
              <label>Scenery <select class="tb-sel" data-tb-h="theme">${THEME_LABELS.map((t, i) => `<option value="${i}"${i === this.header.theme ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
              <label>Width <select class="tb-sel" data-tb-h="width">${['Narrow', 'Normal', 'Wide'].map((t, i) => `<option value="${i}"${i === this.header.width ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
              <label>Hillside <select class="tb-sel" data-tb-h="slope">${['Flat', 'Some', 'Steep'].map((t, i) => `<option value="${i}"${i === this.header.slope ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
            </div>
            <ol class="tb-list">${rows || '<li class="tb-empty">No pieces yet. Add some below.</li>'}</ol>
            <div class="tb-palette-lbl">${this.selected >= 0 ? `Add after piece ${this.selected + 1}` : 'Add to the end'} · ${this.pieces.length}/${MAX_PIECES}</div>
            <div class="tb-palette">${palette}</div>
          </div>
        </div>
        ${this.showSaved ? `<div class="tb-saved"><div class="tb-saved-head">My trails <button class="tb-ic" data-tb-act="saved">✕</button></div><ul>${savedList || '<li class="tb-empty">Nothing saved yet.</li>'}</ul></div>` : ''}
        <div class="tb-foot">
          ${this.msg ? `<div class="tb-msg">${this.msg}</div>` : ''}
          <div class="tb-foot-btns">
            <button class="btn btn-sm" data-tb-act="new">New</button>
            <button class="btn btn-sm" data-tb-act="saved">My trails</button>
            <button class="btn btn-sm" data-tb-act="keep" ${id ? '' : 'disabled'}>Save copy</button>
            <button class="btn btn-sm" data-tb-act="copy" ${id ? '' : 'disabled'}>Copy link</button>
            ${typeof navigator !== 'undefined' && 'share' in navigator ? `<button class="btn btn-sm" data-tb-act="share" ${id ? '' : 'disabled'}>Share</button>` : ''}
            <button class="btn accent" data-tb-act="ride" ${id ? '' : 'disabled'} title="${errors ? 'Fix the red warnings for the best ride' : ''}">Test ride →</button>
          </div>
        </div>
      </div>`;
    const list = this.el.querySelector('.tb-list') as HTMLElement | null;
    if (list) list.scrollTop = listScroll;
    this.bind();
    this.drawMap();
  }

  private drawMap(): void {
    const c = this.el.querySelector('.tb-map') as HTMLCanvasElement | null;
    if (!c || !this.compiled) return;
    const span = this.selected >= 0 ? this.compiled.spans[this.selected] : null;
    const clashes = checkLayout(this.compiled.trail, 30).clashes.slice(0, 8);
    drawTrailMap(c, this.compiled.trail, { accent: THEME_ACCENTS[this.header.theme], highlight: span, clashes, profile: 0.28 });
  }

  private bind(): void {
    const q = <T extends Element = HTMLElement>(sel: string): T[] => Array.from(this.el.querySelectorAll(sel)) as T[];
    q('[data-tb-act]').forEach((b) =>
      b.addEventListener('click', () => {
        const act = (b as HTMLElement).dataset.tbAct;
        if (act === 'close') this.close();
        else if (act === 'ride') {
          const id = this.id;
          if (!id) return;
          this.save();
          this.close();
          this.o.testRide(id);
        } else if (act === 'copy') void this.copyLink();
        else if (act === 'share') void this.share();
        else if (act === 'new') {
          this.pieces = [];
          this.selected = -1;
          this.changed();
        } else if (act === 'saved') {
          this.showSaved = !this.showSaved;
          this.render();
        } else if (act === 'keep') {
          const id = this.id;
          if (!id) return;
          const d = readDrafts();
          d.saved = [{ id, at: Date.now() }, ...d.saved.filter((x) => x.id !== id)].slice(0, MAX_SAVED);
          writeDrafts(d);
          this.msg = `Saved to My trails (${d.saved.length}/${MAX_SAVED}).`;
          this.render();
        }
      })
    );
    q('[data-tb-add]').forEach((b) =>
      b.addEventListener('click', () => {
        if (this.pieces.length >= MAX_PIECES) return;
        const k = (b as HTMLElement).dataset.tbAdd as PieceKind;
        const at = this.selected >= 0 ? this.selected + 1 : this.pieces.length;
        this.pieces.splice(at, 0, defaultPiece(k));
        this.selected = at;
        this.changed();
        const row = this.el.querySelector(`[data-tb-row="${at}"]`);
        row?.scrollIntoView?.({ block: 'nearest' });
      })
    );
    const intAttr = (el: Element, name: string): number => Number((el as HTMLElement).dataset[name]);
    q('[data-tb-up]').forEach((b) => b.addEventListener('click', (ev) => (ev.stopPropagation(), this.move(intAttr(b, 'tbUp'), -1))));
    q('[data-tb-down]').forEach((b) => b.addEventListener('click', (ev) => (ev.stopPropagation(), this.move(intAttr(b, 'tbDown'), 1))));
    q('[data-tb-del]').forEach((b) =>
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const i = intAttr(b, 'tbDel');
        this.pieces.splice(i, 1);
        if (this.selected >= this.pieces.length) this.selected = this.pieces.length - 1;
        this.changed();
      })
    );
    q<HTMLSelectElement>('select[data-tb-a], select[data-tb-b]').forEach((s) => {
      s.addEventListener('click', (ev) => ev.stopPropagation());
      s.addEventListener('change', () => {
        const i = Number(s.dataset.tbI);
        const v = Number(s.value);
        const p = this.pieces[i];
        if (!p || !Number.isInteger(v)) return;
        if (s.hasAttribute('data-tb-a')) p.a = v;
        else p.b = v;
        this.selected = i;
        this.changed();
      });
    });
    q<HTMLSelectElement>('select[data-tb-h]').forEach((s) =>
      s.addEventListener('change', () => {
        const key = s.dataset.tbH as keyof TrailHeader;
        const v = Number(s.value);
        const max = key === 'theme' ? THEME_LABELS.length - 1 : 2;
        if (Number.isInteger(v) && v >= 0 && v <= max) this.header[key] = v;
        this.changed();
      })
    );
    q('[data-tb-row]').forEach((r) =>
      r.addEventListener('click', () => {
        const i = Number((r as HTMLElement).dataset.tbRow);
        this.selected = this.selected === i ? -1 : i;
        this.render();
      })
    );
    q('[data-tb-load]').forEach((b) =>
      b.addEventListener('click', () => {
        if (this.load((b as HTMLElement).dataset.tbLoad)) {
          this.showSaved = false;
          this.changed();
        }
      })
    );
    q('[data-tb-forget]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = (b as HTMLElement).dataset.tbForget;
        const d = readDrafts();
        d.saved = d.saved.filter((x) => x.id !== id);
        writeDrafts(d);
        this.render();
      })
    );
  }

  private move(i: number, dir: number): void {
    const j = i + dir;
    if (j < 0 || j >= this.pieces.length) return;
    [this.pieces[i], this.pieces[j]] = [this.pieces[j], this.pieces[i]];
    this.selected = j;
    this.changed();
  }

  private async copyLink(): Promise<void> {
    const id = this.id;
    if (!id) return;
    const link = trailLink(id);
    const ok = await copyText(link);
    this.msg = ok
      ? 'Link copied. Anyone who opens it gets this exact trail.'
      : `Copy this link: <input class="tb-link" readonly value="${esc(link)}" />`;
    this.render();
    (this.el.querySelector('.tb-link') as HTMLInputElement | null)?.select();
  }

  private async share(): Promise<void> {
    const id = this.id;
    if (!id) return;
    const meta = getZoneMeta(id);
    try {
      await navigator.share({ title: `Loamline: ${meta.name}`, text: `Ride my trail ${meta.name} in Loamline`, url: trailLink(id) });
    } catch {
      await this.copyLink();
    }
  }
}
