/**
 * Riding conditions in the menus and the HUD: the picker on each trail card, the random-trail
 * option, today's condition on the daily card, the host's pick in a multiplayer lobby, the
 * condition records on trail cards, the finish-card line, and a small HUD chip with a wind arrow.
 *
 * Every control is a real <button> or <select> with a visible label. Changes are handled by one
 * delegated listener on the document (so redraws by other UI code never lose a binding); clicks
 * inside our blocks are stopped from reaching the clickable trail card around them.
 */
import './conditions.css';
import { saveProfile } from '../data/storage';
import { getZoneMeta } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import type { RunStats, ZoneId } from '../types';
import {
  conditionOf,
  describeCondition,
  DIR_LABELS,
  FOG_LABELS,
  formatCondition,
  isConditionCode,
  isStandardCode,
  LIGHT_LABELS,
  shortCondition,
  STANDARD_CODE,
  WET_LABELS,
  WIND_LABELS,
  type Condition,
} from '../world/Conditions';
import {
  condPrefs,
  condRecord,
  condRecordsFor,
  fitCondition,
  homeCondition,
  isHome,
  lastConditionFinish,
  limitsFor,
  rideCondition,
  setPick,
  setSessionCondition,
  themeOfZone,
  type RandomCondMode,
} from './conditionsStore';
import { levelBest } from '../data/levelRecords';
import { DIFFICULTY_LABEL } from '../physics/Difficulty';
import { rideLevel } from './levelsStore';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${m}:${r < 10 ? '0' : ''}${r.toFixed(2)}`;
}

/** Presets offered in the pickers (each is fitted to the trail; duplicates dropped). */
const PRESETS: { code: string; label: string }[] = [
  { code: '100000', label: 'Standard' },
  { code: '110000', label: 'Damp' },
  { code: '120000', label: 'Wet' },
  { code: '101200', label: 'Breezy' },
  { code: '102200', label: 'Strong crosswind' },
  { code: '102000', label: 'Strong headwind' },
  { code: '102400', label: 'Strong tailwind' },
  { code: '100010', label: 'Dusk' },
  { code: '100020', label: 'Night' },
  { code: '100001', label: 'Hazy' },
  { code: '100002', label: 'Thick fog' },
  { code: '122200', label: 'Wet and windy' },
  { code: '120010', label: 'Rain at dusk' },
  { code: '110011', label: 'Damp, misty dusk' },
];

/** <option>s for a trail: presets that fit it, plus the current value if it is a custom one. */
function optionsHtml(zoneId: ZoneId | null, current: string): string {
  const seen = new Set<string>();
  let html = '';
  for (const p of PRESETS) {
    const code = zoneId ? fitCondition(zoneId, p.code) : p.code;
    if (seen.has(code)) continue;
    seen.add(code);
    html += `<option value="${code}"${code === current ? ' selected' : ''}>${esc(p.label)}</option>`;
  }
  if (!seen.has(current)) html += `<option value="${esc(current)}" selected>${esc(shortCondition(current))}</option>`;
  html += `<option value="custom">Custom…</option>`;
  return html;
}

/** The short line under a ghost challenge: which condition it was set in. */
export function conditionNoteHtml(code: string | undefined): string {
  if (!code || isStandardCode(code)) return '';
  return `<p class="cond-note"><i class="cond-ico" aria-hidden="true"></i>Set in <b>${esc(describeCondition(code))}</b>. Riding it puts you in the same conditions.</p>`;
}

/** The trail of the day's condition, for its card. */
export function dailyConditionHtml(zoneId: ZoneId): string {
  const code = homeCondition(zoneId);
  const snowy = themeOfZone(zoneId) === 'winter';
  return `<div class="cond-daily${isStandardCode(code) ? ' std' : ''}"><span class="cond-lbl">Today's conditions</span><b>${esc(describeCondition(code, snowy))}</b></div>`;
}

/** Random-trail option row (Conditions: standard / random / pick). */
export function endlessOptionHtml(engine: GameEngine): string {
  const p = condPrefs(engine.profile);
  const seg = (mode: RandomCondMode, label: string): string =>
    `<button class="tg-seg${p.random === mode ? ' on' : ''}" data-cond-act="random-mode" data-cond-val="${mode}" aria-pressed="${p.random === mode}">${label}</button>`;
  const pick =
    p.random === 'pick'
      ? `<label class="cond-pick"><span class="cond-sr">Conditions for random trails</span><select class="tg-select" data-cond-sel="random" aria-label="Conditions for random trails">${optionsHtml(null, p.randomPick)}</select></label>`
      : '';
  return `<div class="tg-opt cond-wrap" data-cond-stop><span>Conditions</span><div class="tg-segs">${seg('standard', 'Standard')}${seg('random', 'Random')}${seg('pick', 'Pick')}</div>${pick}</div>`;
}

/** Picker for one trail (built-in card, shared-trail card). */
export function pickerHtml(engine: GameEngine, zoneId: ZoneId): string {
  if (zoneId === 'skills_park' || engine.net.state.status !== 'idle') return '';
  const current = rideCondition(engine.profile, zoneId);
  const recs = condRecordsFor(engine.profile, zoneId, rideLevel(engine.profile, zoneId)).slice(0, 3); // at the rider level it will be ridden
  const recHtml = recs.length
    ? `<div class="cond-recs" aria-label="Best times in other conditions">${recs
        .map((r) => `<span class="cond-rec" title="${esc(describeCondition(r.code))}"><em>${esc(shortCondition(r.code))}</em> ${fmt(r.rec.t)}</span>`)
        .join('')}</div>`
    : '';
  return `
    <div class="cond-card" data-cond-stop>
      <label class="cond-row"><span class="cond-lbl">Conditions</span>
        <select class="tg-select cond-select" data-cond-sel="zone" data-cond-zone="${esc(zoneId)}" aria-label="Riding conditions on ${esc(getZoneMeta(zoneId).name)}">${optionsHtml(zoneId, current)}</select>
      </label>
      ${isStandardCode(current) ? '' : `<div class="cond-desc">${esc(describeCondition(current, themeOfZone(zoneId) === 'winter'))} · own records</div>`}
      ${recHtml}
    </div>`;
}

/** Multiplayer lobby: the host picks; everyone else sees it. */
export function lobbyConditionHtml(engine: GameEngine): string {
  const st = engine.net.state;
  const code = isConditionCode(st.cond) ? st.cond : STANDARD_CODE;
  const desc = describeCondition(code, themeOfZone(st.zoneId) === 'winter');
  if (st.isHost) {
    return `<div class="cond-lobby" data-cond-stop><label class="cond-row"><span class="mp-sec-title cond-lobby-title">Conditions</span>
      <select class="tg-select cond-select" data-cond-sel="room" aria-label="Riding conditions for the race">${optionsHtml(st.zoneId, code)}</select></label>
      <p class="mp-note">${esc(desc)}. Everyone rides it.</p></div>`;
  }
  return `<div class="cond-lobby"><div class="mp-sec-title cond-lobby-title">Conditions</div><p class="mp-note"><b>${esc(desc)}</b></p></div>`;
}

/** The room's condition after the host picks a new trail: the trail of the day brings its own; others keep the pick, fitted. */
export function roomConditionForZone(zoneId: ZoneId, current: string): string {
  if (zoneId.startsWith('gen:') && homeCondition(zoneId) !== STANDARD_CODE) return homeCondition(zoneId);
  return fitCondition(zoneId, current);
}

// ---------------------------------------------------------------------------------------------

export class ConditionsUI {
  private hud: HTMLElement | null = null;
  private hudArrow: HTMLElement | null = null;
  private hudSpeed: HTMLElement | null = null;
  private hudWind: HTMLElement | null = null;
  private hudAcc = 0;
  private hudCode = '';
  private custom: HTMLElement | null = null;

  constructor(private engine: GameEngine, private redraw: () => void) {
    document.addEventListener('change', (e) => this.onChange(e));
    document.addEventListener('click', (e) => this.onClick(e));
    engine.events.on((e) => {
      if (e.type === 'mode' || e.type === 'run_begin') this.hudCode = '';
    });
    engine.events.onFrame((dt) => this.frame(dt));
  }

  /** Keep clicks in our blocks away from the clickable card around them. */
  public bind(root: HTMLElement): void {
    root.querySelectorAll<HTMLElement>('[data-cond-stop]').forEach((el) => {
      if (el.dataset.condBound) return;
      el.dataset.condBound = '1';
      el.addEventListener('click', (e) => {
        this.onClick(e);
        e.stopPropagation();
      });
    });
  }

  private onChange(e: Event): void {
    const el = e.target as HTMLSelectElement | null;
    if (!el || el.tagName !== 'SELECT' || !el.dataset.condSel) return;
    const kind = el.dataset.condSel;
    const v = el.value;
    if (kind === 'zone') {
      const zoneId = (el.dataset.condZone ?? '') as ZoneId;
      if (!zoneId) return;
      if (v === 'custom') {
        el.value = rideCondition(this.engine.profile, zoneId);
        this.openCustom(zoneId, rideCondition(this.engine.profile, zoneId), (code) => this.pickZone(zoneId, code));
        return;
      }
      this.pickZone(zoneId, v);
    } else if (kind === 'random') {
      if (v === 'custom') {
        const p = condPrefs(this.engine.profile);
        el.value = p.randomPick;
        this.openCustom(null, p.randomPick, (code) => {
          condPrefs(this.engine.profile).randomPick = code;
          saveProfile(this.engine.profile);
          this.redraw();
        });
        return;
      }
      if (isConditionCode(v)) {
        condPrefs(this.engine.profile).randomPick = v;
        saveProfile(this.engine.profile);
        this.redraw();
      }
    } else if (kind === 'room') {
      const st = this.engine.net.state;
      if (!st.isHost) return;
      if (v === 'custom') {
        el.value = st.cond;
        this.openCustom(st.zoneId, st.cond, (code) => this.engine.net.setCondition?.(fitCondition(st.zoneId, code)));
        return;
      }
      if (isConditionCode(v)) this.engine.net.setCondition?.(fitCondition(st.zoneId, v));
    }
  }

  private handled = new WeakSet<Event>();

  private onClick(e: Event): void {
    if (this.handled.has(e)) return;
    this.handled.add(e);
    const el = (e.target as HTMLElement | null)?.closest?.('[data-cond-act]') as HTMLElement | null;
    if (!el) return;
    if (el.dataset.condAct === 'random-mode') {
      const v = el.dataset.condVal as RandomCondMode;
      if (v !== 'standard' && v !== 'random' && v !== 'pick') return;
      condPrefs(this.engine.profile).random = v;
      saveProfile(this.engine.profile);
      this.redraw();
    }
  }

  private pickZone(zoneId: ZoneId, code: string): void {
    if (!isConditionCode(code)) return;
    const fitted = fitCondition(zoneId, code);
    setPick(this.engine.profile, zoneId, fitted);
    setSessionCondition(zoneId, fitted);
    saveProfile(this.engine.profile);
    this.redraw();
  }

  // ------------------------------------------------------------------ custom dialog

  private openCustom(zoneId: ZoneId | null, current: string, done: (code: string) => void): void {
    this.custom?.remove();
    const c = conditionOf(current);
    const lim = zoneId ? limitsFor(zoneId) : { maxWet: 2, maxWind: 2, maxLight: 2, maxFog: 2 };
    const sel = (name: keyof Condition, label: string, labels: readonly string[], max: number): string =>
      `<label class="cond-field"><span>${label}</span><select class="tg-select" data-cust="${name}">${labels
        .map((l, i) => (i <= max ? `<option value="${i}"${c[name] === i ? ' selected' : ''}>${esc(l)}</option>` : ''))
        .join('')}</select></label>`;
    const veil = document.createElement('div');
    veil.className = 'tg-veil cond-veil';
    veil.setAttribute('role', 'dialog');
    veil.setAttribute('aria-modal', 'true');
    veil.setAttribute('aria-label', 'Custom conditions');
    veil.innerHTML = `
      <div class="tg-veil-card cond-custom">
        <div class="tg-eyebrow">CONDITIONS${zoneId ? ` · ${esc(getZoneMeta(zoneId).name.toUpperCase())}` : ''}</div>
        <div class="cond-fields">
          ${sel('wet', 'Ground', WET_LABELS, lim.maxWet)}
          ${sel('wind', 'Wind', WIND_LABELS, lim.maxWind)}
          ${sel('dir', 'Wind from', DIR_LABELS, 7)}
          ${sel('light', 'Light', LIGHT_LABELS, lim.maxLight)}
          ${sel('fog', 'Fog', FOG_LABELS, lim.maxFog)}
        </div>
        <p class="cond-desc" data-cust-desc></p>
        <div class="tg-actions">
          <button class="btn ghost-close" data-cust-act="cancel">Cancel</button>
          <button class="btn accent" data-cust-act="ok">Use these conditions</button>
        </div>
      </div>`;
    document.body.appendChild(veil);
    this.custom = veil;
    const read = (): string => {
      const v = (k: string): number => Number((veil.querySelector(`[data-cust="${k}"]`) as HTMLSelectElement | null)?.value ?? 0) | 0;
      const code = formatCondition({ wet: v('wet'), wind: v('wind'), dir: v('dir'), light: v('light'), fog: v('fog') } as Condition);
      return zoneId ? fitCondition(zoneId, code) : code;
    };
    const update = (): void => {
      const code = read();
      const d = veil.querySelector('[data-cust-desc]');
      if (d) d.textContent = describeCondition(code, zoneId ? themeOfZone(zoneId) === 'winter' : false);
      const dir = veil.querySelector('[data-cust="dir"]') as HTMLSelectElement | null;
      if (dir) dir.disabled = conditionOf(code).wind === 0;
    };
    const close = (): void => {
      veil.remove();
      if (this.custom === veil) this.custom = null;
    };
    veil.addEventListener('change', update);
    veil.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Escape') close();
      e.stopPropagation();
    });
    veil.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest?.('[data-cust-act]') as HTMLElement | null;
      if (e.target === veil) close();
      if (!a) return;
      if (a.dataset.custAct === 'ok') done(read());
      close();
    });
    update();
    (veil.querySelector('select') as HTMLSelectElement | null)?.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ finish card and HUD

  /** True when the run on screen is in another condition than its trail's home one. */
  public offHome(zoneId: ZoneId): boolean {
    return this.engine.currentZoneId === zoneId && !this.engine.conditionHome;
  }

  /** Finish card block: the condition the time was set in (empty for a plain standard run). */
  public finishHtml(stats: RunStats): string {
    const e = this.engine;
    const code = e.condition;
    if (e.net.state.status !== 'idle' || stats.zoneId !== e.currentZoneId || isStandardCode(code)) return '';
    const desc = esc(describeCondition(code, themeOfZone(stats.zoneId) === 'winter'));
    if (e.conditionHome) {
      return `<div class="cond-fin home"><i class="cond-ico" aria-hidden="true"></i><span>Ridden in <b>${desc}</b> · the trail of the day's own conditions</span></div>`;
    }
    const f = lastConditionFinish && lastConditionFinish.zoneId === stats.zoneId && lastConditionFinish.code === code ? lastConditionFinish : null;
    const rec = condRecord(e.profile, stats.zoneId, code, e.difficulty);
    const std = levelBest(e.profile, stats.zoneId, e.difficulty);
    const homeName = isHome(stats.zoneId, STANDARD_CODE) ? 'Standard' : "Today's";
    const lvName = e.difficulty === 'easy' ? '' : ` (${DIFFICULTY_LABEL[e.difficulty]})`;
    return `
      <div class="cond-fin">
        <div class="cond-fin-head"><i class="cond-ico" aria-hidden="true"></i><span>Time set in <b>${desc}</b></span></div>
        <div class="cond-fin-grid">
          <div><span>Best in these conditions${lvName}</span><strong>${rec ? fmt(rec.t) : '—'}${f?.newBest ? ' <em class="cond-new">New</em>' : ''}</strong></div>
          <div><span>${homeName} best${lvName} (not affected)</span><strong>${std !== undefined ? fmt(std) : '—'}</strong></div>
          <div><span>Weather bonus</span><strong>+${f ? f.bonus : 0} CR</strong></div>
        </div>
        <p class="cond-fin-note">Medals, tasks, splits and your ghost count in ${homeName.toLowerCase()} conditions only.</p>
      </div>`;
  }

  /** HUD target line in another condition: its own best instead of the medal chase. */
  public hudTargetHtml(): string {
    const e = this.engine;
    const rec = condRecord(e.profile, e.currentZoneId, e.condition, e.difficulty);
    return `<span class="cond-hud-tag">${esc(shortCondition(e.condition).toUpperCase())}</span>${rec ? `<span class="h2-sep">·</span>BEST ${fmt(rec.t)}` : '<span class="h2-sep">·</span>FIRST RUN'}`;
  }

  private ensureHud(): void {
    if (this.hud) return;
    const el = document.createElement('div');
    el.className = 'cond-hud';
    el.setAttribute('aria-live', 'off');
    el.innerHTML = `<span class="cond-hud-name" data-h="name"></span><span class="cond-hud-wind" data-h="wind"><i class="cond-arrow" data-h="arrow" aria-hidden="true"></i><b data-h="speed"></b></span>`;
    document.body.appendChild(el);
    this.hud = el;
    this.hudArrow = el.querySelector('[data-h="arrow"]');
    this.hudSpeed = el.querySelector('[data-h="speed"]');
    this.hudWind = el.querySelector('[data-h="wind"]');
  }

  /** HUD chip: the condition, and an arrow for the wind where it is more than a breeze. */
  private frame(dt: number): void {
    const e = this.engine;
    const show = e.mode === 'riding' && !isStandardCode(e.condition) && e.captureHold !== 'photo' && !e.spectating && !e.runStats.finished && !e.paused;
    if (!show) {
      if (this.hud && !this.hud.hidden) this.hud.hidden = true;
      return;
    }
    this.ensureHud();
    const hud = this.hud!;
    if (hud.hidden) hud.hidden = false;
    if (this.hudCode !== e.condition) {
      this.hudCode = e.condition;
      const n = hud.querySelector('[data-h="name"]');
      if (n) n.textContent = shortCondition(e.condition);
    }
    this.hudAcc += dt;
    if (this.hudAcc < 0.12) return;
    this.hudAcc = 0;
    const w = e.world?.wind;
    const s = e.physics.state;
    let strong = false;
    if (w) {
      w.sample(s.x, s.z, s.trailS);
      const v = Math.hypot(w.wx, w.wz);
      strong = v > 4.2;
      if (strong && this.hudArrow && this.hudSpeed) {
        // Arrow relative to where the rider faces: up = blowing the way you ride (tailwind).
        const cam = e.view.camera;
        const yaw = Math.atan2(-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[10]);
        const a = Math.atan2(w.wx, w.wz) - yaw;
        this.hudArrow.style.transform = `rotate(${(-a * 180) / Math.PI}deg)`;
        const kmh = v * 3.6;
        this.hudSpeed.textContent = e.profile.settings.units === 'mph' ? `${Math.round(kmh * 0.621)} mph` : `${Math.round(kmh)} km/h`;
      }
    }
    if (this.hudWind) this.hudWind.hidden = !strong;
  }
}
