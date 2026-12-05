/**
 * Generated trails in the menus: the trail-of-the-day card, random trails ("endless"), shared trail
 * links (?trail=<id>), the finish-screen "next trail" and daily reward, and the entry to the trail
 * builder (loaded on demand with a dynamic import).
 *
 * UIManager calls in through a handful of one-line hooks; everything else lives here.
 */
import './trails.css';
import { saveProfile } from '../data/storage';
import { getZoneMeta } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import type { GeneratedZoneId, ZoneId, ZoneMeta } from '../types';
import { GenOptions, idFromUserText, MAX_GEN_ID_LENGTH, parseGenId, STYLE_CHOICES } from '../world/gen/codec';
import { THEME_LABELS } from '../world/gen/pieces';
import { compileGen, dailyZoneId, formatYmd, genOptionsOf, genSeedCode, genToCustomId, isGenZoneId, isLegacyGenId, randomZoneId, utcYmd } from '../world/TrailGen';

/** One line on the card of a trail made before the realism overhaul (a `gen:1` id). */
const LEGACY_TRAIL_NOTE = 'Made for the old physics, before the trails were rebuilt: it rides the old layout, and its jumps were sized for pedalling speed.';
import { drawTrailMap } from './trailMap';
import { DAILY_REWARD, DAILY_STREAK_BONUS, DAILY_STREAK_BONUS_MAX, genState, liveStreak, recordDailyFinish, touchGenTrail } from './trailsStore';
import { dailyConditionHtml, endlessOptionHtml, pickerHtml } from './ConditionsUI';
import { bestAt, medalTimesAt, selectedLevel } from './levelsStore';

export interface TrailsHost {
  /** Redraw the whole UI. */
  render(): void;
  /** First ride ever: show the briefing, then start `zone` from it. */
  openIntro(zone: ZoneId): void;
  /** Rival ghosts and "Share my best" for a trail card (ghost-links feature). */
  rivalsHtml?(zone: ZoneId): string;
  /** Wire up the buttons from rivalsHtml inside `el`. */
  bindRivals?(el: HTMLElement): void;
  /** The world-record line for a trail card ('' when the trail has no world board). */
  worldHtml?(zone: ZoneId): string;
}

type MedalName = 'gold' | 'silver' | 'bronze';

const STYLE_NAMES: Record<string, string> = { f: 'Flow', j: 'Jumps', t: 'Technical', x: 'Mixed' };
const LENGTH_NAMES: Record<string, string> = { s: 'Short', m: 'Medium', l: 'Long' };

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function formatTime(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(2)}`;
}

/** Link that opens this trail's card in a fresh page. */
export function trailLink(id: string): string {
  const base = typeof location !== 'undefined' ? `${location.origin}${location.pathname}` : '';
  return `${base}?trail=${encodeURIComponent(id)}`;
}

/** Copy text, falling back to a hidden text field where the clipboard API is not allowed. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the old way
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export class TrailsUI {
  private engine: GameEngine;
  private host: TrailsHost;
  private endlessId: GeneratedZoneId;
  /** Next trail offered on the finish screen, per finished trail (stable across redraws). */
  private nextFor = new Map<string, GeneratedZoneId>();
  /** A trail opened from a link this session. */
  private linkId: GeneratedZoneId | null = null;
  private linkError = '';
  private linkVeil: HTMLElement | null = null;
  private lastDaily: { ymd: number; reward: number; streak: number } | null = null;
  private codeMsg = '';
  private countdownTimer = 0;
  /** Reopen the builder when the player comes back to the menu after a test ride. */
  private builderReturn: GeneratedZoneId | null = null;
  private builderMod: Promise<typeof import('./TrailBuilderUI')> | null = null;
  private lastDailyZone: ZoneId | null = null;

  constructor(engine: GameEngine, host: TrailsHost) {
    this.engine = engine;
    this.host = host;
    this.endlessId = randomZoneId(Math.random, this.options);
    engine.events.on((e) => {
      if (e.type === 'run_begin') {
        if (isGenZoneId(e.zoneId) && !e.race) {
          touchGenTrail(this.engine.profile, e.zoneId);
          saveProfile(this.engine.profile);
        }
        if (e.zoneId !== this.lastDailyZone) this.lastDaily = null;
        if (this.builderReturn && e.zoneId !== this.builderReturn) this.builderReturn = null;
        this.closeLinkVeil();
      } else if (e.type === 'finish' && !e.race) {
        this.onFinish(e.stats.zoneId);
      } else if (e.type === 'mode' && e.mode === 'menu' && this.builderReturn) {
        const id = this.builderReturn;
        this.builderReturn = null;
        void this.openBuilder(id);
      }
    });
  }

  private get options(): GenOptions {
    return genState(this.engine.profile).endless as GenOptions;
  }

  // ------------------------------------------------------------------ starting a ride

  /** Start a generated trail from a menu, the same way the trail cards do. */
  public ride(id: ZoneId): void {
    this.closeLinkVeil();
    if (this.engine.net.state.status !== 'idle') return;
    if (!this.engine.profile.seenIntro) {
      this.host.openIntro(id);
      return;
    }
    this.engine.startZone(id);
  }

  // ------------------------------------------------------------------ links

  /** Read ?trail= from the address. A room invite or a ghost link wins over a trail link. */
  public checkTrailLink(): void {
    let raw: string | null = null;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has('room') || window.location.hash.startsWith('#g=')) return;
      raw = params.get('trail');
    } catch {
      raw = null;
    }
    if (raw === null) return;
    const id = raw.length <= MAX_GEN_ID_LENGTH ? raw : '';
    if (isGenZoneId(id)) {
      this.linkId = id;
      this.linkError = '';
    } else {
      this.linkId = null;
      this.linkError = parseGenId(id) === null && /^gen:([3-9]|\d{2,})\./.test(id)
        ? 'That trail was made with a newer version of Loamline. Reload the page to update, then try the link again.'
        : 'That trail link is broken or incomplete. Ask for the link again.';
    }
    this.showLinkVeil();
  }

  private clearUrlTrail(): void {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has('trail')) return;
      url.searchParams.delete('trail');
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore
    }
  }

  private showLinkVeil(): void {
    this.closeLinkVeil();
    const veil = document.createElement('div');
    veil.className = 'tg-veil';
    if (this.linkId) {
      const id = this.linkId;
      const meta = getZoneMeta(id);
      const custom = parseGenId(id)?.kind === 'custom';
      veil.innerHTML = `
        <div class="tg-veil-card" style="--zone:${meta.accent}">
          <div class="tg-eyebrow">${custom ? 'A TRAIL BUILT BY A FRIEND' : 'SHARED TRAIL'}</div>
          ${this.cardBodyHtml(id, meta)}
          <div class="tg-actions">
            <button class="btn ghost-close" data-tg-act="dismiss">Not now</button>
            ${custom ? `<button class="btn" data-tg-act="edit">Open in builder</button>` : ''}
            <button class="btn accent" data-tg-act="ride">Ride →</button>
          </div>
        </div>`;
    } else {
      veil.innerHTML = `
        <div class="tg-veil-card">
          <div class="tg-eyebrow">SHARED TRAIL</div>
          <h3 class="tg-name">Can't open that trail</h3>
          <p class="tg-desc">${esc(this.linkError)}</p>
          <div class="tg-actions"><button class="btn lime" data-tg-act="dismiss">OK</button></div>
        </div>`;
    }
    document.body.appendChild(veil);
    this.linkVeil = veil;
    veil.querySelector('[data-tg-act="dismiss"]')?.addEventListener('click', () => {
      this.closeLinkVeil();
      this.clearUrlTrail();
    });
    veil.querySelector('[data-tg-act="ride"]')?.addEventListener('click', () => {
      if (!this.linkId) return;
      this.clearUrlTrail();
      this.ride(this.linkId);
    });
    veil.querySelector('[data-tg-act="edit"]')?.addEventListener('click', () => {
      if (!this.linkId) return;
      this.clearUrlTrail();
      const id = this.linkId;
      this.closeLinkVeil();
      void this.openBuilder(id);
    });
    this.host.bindRivals?.(veil);
    // Picking or removing a rival redraws the menu, not this card: redraw it too.
    veil.addEventListener('click', (e) => {
      const g = (e.target as HTMLElement | null)?.closest?.('[data-gs]') as HTMLElement | null;
      if (g && (g.dataset.gs === 'sel' || g.dataset.gs === 'del')) window.setTimeout(() => this.linkVeil === veil && this.showLinkVeil(), 0);
    }, true);
    this.drawMaps(veil);
  }

  private closeLinkVeil(): void {
    this.linkVeil?.remove();
    this.linkVeil = null;
  }

  // ------------------------------------------------------------------ trail select

  /** Daily, random and shared-trail cards for the top of the trail select screen. */
  public zonesHtml(): string {
    try {
      return `<div class="tg-wrap">${this.linkId ? this.linkCardHtml(this.linkId) : ''}${this.dailyCardHtml()}${this.endlessCardHtml()}</div>`;
    } catch (err) {
      console.error('trails card', err);
      return '';
    }
  }

  /** Medal at the picked rider level (src/ui/levelsStore.ts). */
  private medalOf(id: ZoneId, _meta: ZoneMeta): MedalName | null {
    return bestAt(this.engine.profile, id, selectedLevel(this.engine.profile)).medal;
  }

  private pips(d: number): string {
    const n = Math.max(0, Math.min(5, Math.round(d)));
    return `<div class="zone-diff" title="Difficulty ${n}/5">${Array.from({ length: 5 }, (_, i) => `<i class="diff-pip${i < n ? ' on' : ''}"></i>`).join('')}</div>`;
  }

  /** Name, subtitle, map and medal times: shared by every generated-trail card. */
  private cardBodyHtml(id: string, meta: ZoneMeta): string {
    const medal = this.medalOf(id as ZoneId, meta);
    const mt = medalTimesAt(id as ZoneId, selectedLevel(this.engine.profile));
    return `
      <div class="tg-head">
        <div class="tg-title">
          <div class="zone-sub"><i class="zone-dot"></i><span class="zone-sub-txt">${esc(meta.subtitle.replace(/^Trail of the day · /, ''))}</span></div>
          <h3 class="tg-name">${esc(meta.name)}</h3>
        </div>
        <div class="zone-head-right">
          ${medal ? `<span class="zone-medal-pill ${medal}">${medal}</span>` : ''}
          ${this.pips(meta.difficulty)}
        </div>
      </div>
      <canvas class="tg-map" data-tg-map="${esc(id)}" aria-label="Map of ${esc(meta.name)}"></canvas>
      <p class="tg-desc">${esc(meta.description)}</p>
      ${isLegacyGenId(id) ? `<p class="tg-old">${LEGACY_TRAIL_NOTE}</p>` : ''}
      <div class="tg-medals">
        <span><i class="h2-medal gold"></i>${formatTime(mt.gold)}</span>
        <span><i class="h2-medal silver"></i>${formatTime(mt.silver)}</span>
        <span><i class="h2-medal bronze"></i>${formatTime(mt.bronze)}</span>
      </div>
      ${this.rivals(id as ZoneId)}`;
  }

  private world(id: ZoneId): string {
    try {
      return this.host.worldHtml?.(id) ?? '';
    } catch {
      return '';
    }
  }

  private rivals(id: ZoneId): string {
    try {
      return this.host.rivalsHtml?.(id) ?? '';
    } catch {
      return '';
    }
  }

  private linkCardHtml(id: GeneratedZoneId): string {
    const meta = getZoneMeta(id);
    return `
      <div class="tg-card tg-shared" style="--zone:${meta.accent}">
        <div class="tg-eyebrow">SHARED WITH YOU</div>
        ${this.cardBodyHtml(id, meta)}
        ${pickerHtml(this.engine, id)}
        <div class="tg-actions"><button class="btn accent" data-tg-ride="${esc(id)}">Ride →</button></div>
      </div>`;
  }

  private dailyCardHtml(): string {
    const id = dailyZoneId();
    const meta = getZoneMeta(id);
    const today = utcYmd();
    const best = bestAt(this.engine.profile, id, selectedLevel(this.engine.profile)).best;
    const g = genState(this.engine.profile);
    const streak = liveStreak(this.engine.profile, today);
    const paid = g.rewardedDaily >= today;
    const bonus = DAILY_REWARD + DAILY_STREAK_BONUS * Math.min(DAILY_STREAK_BONUS_MAX, streak);
    return `
      <div class="tg-card tg-daily" style="--zone:${meta.accent}">
        <div class="tg-eyebrow">TRAIL OF THE DAY · ${esc(formatYmd(today).toUpperCase())}</div>
        ${this.cardBodyHtml(id, meta)}
        ${dailyConditionHtml(id)}
        ${this.world(id)}
        <div class="zone-stats tg-stats">
          <div><span>Best today</span><strong>${best !== undefined ? formatTime(best) : '—'}</strong></div>
          <div><span>Streak</span><strong>${streak} day${streak === 1 ? '' : 's'}</strong></div>
          <div><span>New trail in</span><strong data-tg-countdown>${this.countdown()}</strong></div>
        </div>
        <div class="tg-reward${paid ? ' done' : ''}">${paid ? `Today's reward collected · come back tomorrow to keep the streak` : `First finish today pays <b>+${bonus} CR</b>${streak > 0 ? ` (streak bonus included)` : ''}`}</div>
        <div class="tg-actions"><button class="btn accent" data-tg-ride="${esc(id)}">Ride today's trail →</button></div>
      </div>`;
  }

  private countdown(): string {
    const now = Date.now();
    const d = new Date(now);
    const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
    const mins = Math.max(0, Math.ceil((next - now) / 60000));
    const h = Math.floor(mins / 60);
    return h > 0 ? `${h}h ${mins % 60}m` : `${mins}m`;
  }

  private endlessCardHtml(): string {
    const o = this.options;
    const id = this.endlessId;
    const meta = getZoneMeta(id);
    const code = genSeedCode(id) ?? '';
    const seg = (name: string, value: string, label: string, on: boolean): string =>
      `<button class="tg-seg${on ? ' on' : ''}" data-tg-opt="${name}" data-tg-val="${value}" aria-pressed="${on}">${label}</button>`;
    return `
      <div class="tg-card tg-endless" style="--zone:${meta.accent}">
        <div class="tg-eyebrow">RANDOM TRAIL · ENDLESS</div>
        <div class="tg-opts">
          <div class="tg-opt"><span>Length</span><div class="tg-segs">${(['s', 'm', 'l'] as const).map((l) => seg('length', l, LENGTH_NAMES[l], o.length === l)).join('')}</div></div>
          <div class="tg-opt"><span>Difficulty</span><div class="tg-segs">${[1, 2, 3, 4, 5].map((n) => seg('difficulty', String(n), String(n), o.difficulty === n)).join('')}</div></div>
          <div class="tg-opt"><span>Style</span><div class="tg-segs">${STYLE_CHOICES.map((s) => seg('style', s, STYLE_NAMES[s], o.style === s)).join('')}</div></div>
          <div class="tg-opt"><span>Scenery</span>
            <select class="tg-select" data-tg-theme aria-label="Scenery">
              <option value="0"${o.theme === 0 ? ' selected' : ''}>Surprise me</option>
              ${THEME_LABELS.map((t, i) => `<option value="${i + 1}"${o.theme === i + 1 ? ' selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </div>
          ${endlessOptionHtml(this.engine)}
        </div>
        <div class="tg-preview">
          ${this.cardBodyHtml(id, meta)}
          <div class="tg-code-row">
            <span class="tg-code-lbl">Trail code</span>
            <code class="tg-code" data-tg-code>${esc(code)}</code>
            <button class="btn btn-sm" data-tg-act="copy-code">Copy</button>
            <button class="btn btn-sm" data-tg-act="copy-link">Link</button>
          </div>
        </div>
        <div class="tg-actions">
          <button class="btn" data-tg-act="reroll">New trail ↻</button>
          <button class="btn accent" data-tg-ride="${esc(id)}">Ride →</button>
        </div>
        <div class="tg-enter">
          <input class="tg-input" data-tg-input type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="1200" placeholder="Enter a code or paste a link" aria-label="Trail code or link" />
          <button class="btn btn-sm" data-tg-act="enter">Go</button>
        </div>
        ${this.codeMsg ? `<div class="tg-msg">${esc(this.codeMsg)}</div>` : ''}
        <div class="tg-build-row">
          <span>Make your own and send it to a friend.</span>
          <button class="btn lime btn-sm" data-tg-act="builder">Trail builder →</button>
          <button class="btn btn-sm" data-tg-act="remix" title="Open this random trail in the builder">Edit a copy</button>
        </div>
      </div>`;
  }

  /** Wire up the cards after UIManager drew the trail select screen. */
  public bind(root: HTMLElement, redraw = false): void {
    const wrap = root.querySelector('.tg-wrap') as HTMLElement | null;
    if (!wrap) return;
    // On a full redraw UIManager binds the rival buttons itself; after redrawing only our cards, we do.
    if (redraw) this.host.bindRivals?.(wrap);
    wrap.querySelectorAll('[data-tg-ride]').forEach((el) =>
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = (el as HTMLElement).dataset.tgRide ?? '';
        if (isGenZoneId(id)) this.ride(id);
      })
    );
    wrap.querySelectorAll('[data-tg-opt]').forEach((el) =>
      el.addEventListener('click', () => {
        const name = (el as HTMLElement).dataset.tgOpt as keyof GenOptions;
        const val = (el as HTMLElement).dataset.tgVal ?? '';
        const o = { ...this.options };
        if (name === 'difficulty') o.difficulty = Number(val);
        else if (name === 'length') o.length = val as GenOptions['length'];
        else if (name === 'style') o.style = val as GenOptions['style'];
        this.setOptions(o);
        this.rerender(root);
      })
    );
    wrap.querySelector('[data-tg-theme]')?.addEventListener('change', (ev) => {
      const v = Number((ev.target as HTMLSelectElement).value);
      this.setOptions({ ...this.options, theme: Number.isInteger(v) && v >= 0 && v <= 9 ? v : 0 });
      this.rerender(root);
    });
    const act = (name: string, fn: (el: HTMLElement) => void): void => {
      const el = wrap.querySelector(`[data-tg-act="${name}"]`) as HTMLElement | null;
      el?.addEventListener('click', () => fn(el));
    };
    act('reroll', () => {
      this.endlessId = randomZoneId(Math.random, this.options);
      this.codeMsg = '';
      this.rerender(root);
    });
    act('copy-code', (el) => void this.flashCopy(el, genSeedCode(this.endlessId) ?? ''));
    act('copy-link', (el) => void this.flashCopy(el, trailLink(this.endlessId)));
    const enter = (): void => {
      const input = wrap.querySelector('[data-tg-input]') as HTMLInputElement | null;
      const id = idFromUserText(input?.value ?? '');
      if (!id || !isGenZoneId(id)) {
        this.codeMsg = 'That code was not recognised. A code looks like K7MQXP-M3X0.';
        this.rerender(root);
        return;
      }
      const o = genOptionsOf(id);
      if (o && parseGenId(id)?.kind === 'seeded') {
        this.setOptions(o);
        this.endlessId = id;
        this.codeMsg = '';
      } else {
        this.linkId = id;
        this.codeMsg = '';
      }
      this.rerender(root);
    };
    act('enter', enter);
    wrap.querySelector('[data-tg-input]')?.addEventListener('keydown', (ev) => {
      if ((ev as KeyboardEvent).key === 'Enter') enter();
    });
    act('builder', () => void this.openBuilder());
    act('remix', () => void this.openBuilder(genToCustomId(this.endlessId) ?? undefined));
    this.drawMaps(wrap);
    this.startCountdown(wrap);
  }

  private setOptions(o: GenOptions): void {
    const g = genState(this.engine.profile);
    g.endless = { ...o };
    saveProfile(this.engine.profile);
    this.endlessId = randomZoneId(Math.random, o);
  }

  private rerender(root: HTMLElement): void {
    const wrap = root.querySelector('.tg-wrap');
    if (!wrap) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = this.zonesHtml();
    const next = tmp.firstElementChild;
    if (!next) return;
    wrap.replaceWith(next);
    this.bind(root, true);
  }

  private async flashCopy(el: HTMLElement, text: string): Promise<void> {
    const ok = await copyText(text);
    const old = el.textContent;
    el.textContent = ok ? 'Copied' : 'Copy failed';
    window.setTimeout(() => {
      if (el.isConnected) el.textContent = old;
    }, 1400);
  }

  private drawMaps(scope: HTMLElement): void {
    scope.querySelectorAll('canvas[data-tg-map]').forEach((c) => {
      const id = (c as HTMLCanvasElement).dataset.tgMap ?? '';
      if (!isGenZoneId(id)) return;
      try {
        const compiled = compileGen(id);
        if (compiled) drawTrailMap(c as HTMLCanvasElement, compiled.trail, { accent: getZoneMeta(id).accent, profile: 0.3 });
      } catch (err) {
        console.error('trail map', err);
      }
    });
  }

  private startCountdown(scope: HTMLElement): void {
    window.clearInterval(this.countdownTimer);
    const shownFor = dailyZoneId();
    this.countdownTimer = window.setInterval(() => {
      const el = scope.querySelector('[data-tg-countdown]');
      if (!el || !el.isConnected) {
        window.clearInterval(this.countdownTimer);
        return;
      }
      // A new day started while the screen was open: redraw with the new trail.
      if (dailyZoneId() !== shownFor) {
        const root = scope.parentElement?.closest('.panel-body') ?? scope.parentElement;
        if (root) this.rerender(root as HTMLElement);
        return;
      }
      el.textContent = this.countdown();
    }, 20000);
  }

  // ------------------------------------------------------------------ finish screen

  private onFinish(zoneId: ZoneId): void {
    if (!isGenZoneId(zoneId)) return;
    const p = parseGenId(zoneId);
    if (p?.kind !== 'daily') return;
    // The reward and streak are for the day's trail as set: a ride in another condition does not count.
    if (!this.engine.conditionHome) return;
    const res = recordDailyFinish(this.engine.profile, p.ymd, utcYmd());
    this.lastDaily = { ymd: p.ymd, reward: res.reward, streak: res.streak };
    this.lastDailyZone = zoneId;
    saveProfile(this.engine.profile);
    // The results card is already up: draw it again with the reward line.
    this.host.render();
  }

  /**
   * The trail the finish screen's "Next" button should offer after `zoneId`, or null to keep the
   * built-in order. After a random or daily trail it is another random trail with the same options.
   */
  public nextZoneAfter(zoneId: ZoneId): ZoneMeta | null {
    if (!isGenZoneId(zoneId)) return null;
    const p = parseGenId(zoneId);
    if (!p || p.kind === 'custom') return null;
    let next = this.nextFor.get(zoneId);
    if (!next) {
      next = randomZoneId(Math.random, p.options);
      this.nextFor.set(zoneId, next);
      if (this.nextFor.size > 20) this.nextFor.delete(this.nextFor.keys().next().value as string);
    }
    return getZoneMeta(next);
  }

  /** Extra lines and buttons for the finish screen of a generated trail. */
  public finishExtraHtml(zoneId: ZoneId): string {
    if (!isGenZoneId(zoneId)) return '';
    const p = parseGenId(zoneId);
    const days = (n: number): string => `${n} day${n === 1 ? '' : 's'}`;
    let text: string;
    let daily = false;
    if (p?.kind === 'daily' && this.lastDaily && this.lastDaily.ymd === p.ymd) {
      const d = this.lastDaily;
      daily = true;
      text = d.reward > 0
        ? `Trail of the day <b>+${d.reward} CR</b> · streak <b>${days(d.streak)}</b>`
        : `Trail of the day · streak <b>${days(d.streak)}</b> · reward already collected`;
    } else {
      const code = p?.kind === 'seeded' ? genSeedCode(zoneId) : null;
      text = code ? `Trail code <code>${esc(code)}</code>` : 'Send this trail to a friend';
    }
    // One compact row: the results card is already tall.
    return `<div class="tg-fin${daily ? ' daily' : ''}">
      <span class="tg-fin-txt">${text}</span>
      <span class="tg-fin-btns">
        ${p?.kind === 'custom' ? `<button class="btn btn-sm" data-tg-fin="builder">Back to builder</button>` : ''}
        <button class="btn btn-sm" data-tg-fin="link">Copy trail link</button>
      </span>
    </div>`;
  }

  public bindFinish(root: HTMLElement): void {
    const zoneId = this.engine.currentZoneId;
    root.querySelector('[data-tg-fin="link"]')?.addEventListener('click', (ev) => void this.flashCopy(ev.currentTarget as HTMLElement, trailLink(zoneId)));
    root.querySelector('[data-tg-fin="builder"]')?.addEventListener('click', () => {
      if (isGenZoneId(zoneId)) this.builderReturn = zoneId;
      this.engine.openMenu();
    });
  }

  // ------------------------------------------------------------------ builder

  /** Open the trail builder (loaded on first use). `initial` is a builder id to start from. */
  public async openBuilder(initial?: GeneratedZoneId): Promise<void> {
    try {
      this.builderMod ??= import('./TrailBuilderUI');
      const mod = await this.builderMod;
      mod.openTrailBuilder({
        engine: this.engine,
        initialId: initial,
        testRide: (id) => {
          this.builderReturn = id;
          this.ride(id);
        },
      });
    } catch (err) {
      this.builderMod = null;
      console.error('trail builder failed to load', err);
    }
  }
}
