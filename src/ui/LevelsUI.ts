/**
 * Rider levels in the menus: the three-way picker on the trail select screen, the Settings row, the
 * host's pick in a multiplayer lobby, the small level tags (HUD, pause, results, rivals, replays,
 * share screen) and the one-time "Too easy? Try Normal" line on the results screen.
 *
 * Every control is a real <button> or <select> with a visible label (keyboard, pad and touch all
 * work through FocusNav). Clicks are handled by one delegated listener on the document, so redraws by
 * other UI code never lose a binding. Records and the ride level live in ./levelsStore.ts.
 */
import './levels.css';
import { saveProfile } from '../data/storage';
import { ZONES } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import { DIFFICULTIES, DIFFICULTY_BLURB, DIFFICULTY_LABEL, cleanDifficulty, isDifficulty, type Difficulty } from '../physics/Difficulty';
import type { GameSettings, RunStats } from '../types';
import { medalAt, selectedLevel, setSelectedLevel } from './levelsStore';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

/** A small tag naming a level; empty for Easy (and anything unreadable, which is Easy). */
export function levelTagHtml(level: unknown, cls = ''): string {
  const d = cleanDifficulty(level);
  if (d === 'easy') return '';
  return ` <em class="lvl-tag lvl-${d}${cls ? ` ${cls}` : ''}">${DIFFICULTY_LABEL[d]}</em>`;
}

/** The line under a ghost challenge: which level it was ridden at (empty for Easy). */
export function levelNoteHtml(level: unknown): string {
  const d = cleanDifficulty(level);
  if (d === 'easy') return '';
  return `<p class="lvl-note"><i class="lvl-ico lvl-${d}" aria-hidden="true"></i>Ridden at <b>${DIFFICULTY_LABEL[d]}</b>. Racing it puts you on ${DIFFICULTY_LABEL[d]} for that ride.</p>`;
}

function segsHtml(current: Difficulty, act: string, label: string): string {
  return `<div class="lvl-segs" role="group" aria-label="${esc(label)}">${DIFFICULTIES.map(
    (d) =>
      `<button class="lvl-seg lvl-${d}${d === current ? ' on' : ''}" data-lvl-act="${act}" data-lvl="${d}" aria-pressed="${d === current}">${DIFFICULTY_LABEL[d]}</button>`
  ).join('')}</div>`;
}

/** Trail select screen: the level for solo runs, with its one-line blurb. */
export function levelPickerHtml(engine: GameEngine): string {
  if (engine.net.state.status !== 'idle') return '';
  const cur = selectedLevel(engine.profile);
  return `
    <div class="lvl-bar" data-lvl-stop>
      <span class="lvl-lbl">Rider level</span>
      ${segsHtml(cur, 'pick', 'Rider level')}
      <span class="lvl-blurb">${esc(DIFFICULTY_BLURB[cur])}</span>
    </div>`;
}

/** Settings screen row. */
export function levelSettingRowHtml(s: GameSettings): string {
  const cur = cleanDifficulty(s.difficulty);
  return `
            <div class="setting-row">
              <div>
                <div class="setting-label">Rider Level</div>
                <div class="setting-sub" id="lvl-set-blurb">${esc(DIFFICULTY_BLURB[cur])} Applies from your next start.</div>
              </div>
              <select id="set-level" class="ui-select" aria-label="Rider level">
                ${DIFFICULTIES.map((d) => `<option value="${d}" ${d === cur ? 'selected' : ''}>${DIFFICULTY_LABEL[d]}</option>`).join('')}
              </select>
            </div>`;
}

export function bindLevelSetting(root: HTMLElement, engine: GameEngine): void {
  const sel = root.querySelector<HTMLSelectElement>('#set-level');
  if (!sel || sel.dataset.lvlBound) return;
  sel.dataset.lvlBound = '1';
  sel.addEventListener('change', () => {
    const d = setSelectedLevel(engine.profile, sel.value);
    saveProfile(engine.profile);
    const b = root.querySelector('#lvl-set-blurb');
    if (b) b.textContent = `${DIFFICULTY_BLURB[d]} Applies from your next start.`;
  });
}

/** Multiplayer lobby: the host picks, everyone else sees it. */
export function lobbyLevelHtml(engine: GameEngine): string {
  const st = engine.net.state;
  const cur = cleanDifficulty(st.level);
  if (st.isHost) {
    return `<div class="lvl-lobby" data-lvl-stop><div class="mp-sec-title lvl-lobby-title">Rider level</div>
      ${segsHtml(cur, 'room', 'Rider level for the race')}
      <p class="mp-note">${esc(DIFFICULTY_BLURB[cur])} Everyone rides it.</p></div>`;
  }
  return `<div class="lvl-lobby"><div class="mp-sec-title lvl-lobby-title">Rider level</div><p class="mp-note"><b>${DIFFICULTY_LABEL[cur]}</b> · ${esc(DIFFICULTY_BLURB[cur])}</p></div>`;
}

// ---------------------------------------------------------------------------------------------

export class LevelsUI {
  /** The finish the nudge was shown for (it stays on that results screen through redraws). */
  private nudgeStats: RunStats | null = null;
  private nudgeTaken = false;

  constructor(private engine: GameEngine, private redraw: () => void) {
    document.addEventListener('click', (e) => this.onClick(e));
  }

  private handled = new WeakSet<Event>();

  private onClick(e: Event): void {
    if (this.handled.has(e)) return;
    this.handled.add(e);
    const el = (e.target as HTMLElement | null)?.closest?.('[data-lvl-act]') as HTMLElement | null;
    if (!el) return;
    const act = el.dataset.lvlAct;
    const v = el.dataset.lvl;
    if (act === 'pick' && isDifficulty(v)) {
      e.stopPropagation();
      if (selectedLevel(this.engine.profile) === v) return;
      setSelectedLevel(this.engine.profile, v);
      saveProfile(this.engine.profile);
      this.redraw();
    } else if (act === 'room' && isDifficulty(v)) {
      const st = this.engine.net.state;
      if (st.isHost && st.level !== v) this.engine.net.setDifficulty?.(v);
    } else if (act === 'nudge') {
      setSelectedLevel(this.engine.profile, 'normal');
      saveProfile(this.engine.profile);
      this.nudgeTaken = true;
      this.redraw();
    }
  }

  /** Keep clicks in our blocks away from anything clickable around them. */
  public bind(root: HTMLElement): void {
    root.querySelectorAll<HTMLElement>('[data-lvl-stop]').forEach((el) => {
      if (el.dataset.lvlBound) return;
      el.dataset.lvlBound = '1';
      el.addEventListener('click', (e) => {
        this.onClick(e);
        e.stopPropagation();
      });
    });
  }

  /** Small tag beside the trail name in the riding HUD (empty on Easy). */
  public hudTagHtml(): string {
    return levelTagHtml(this.engine.difficulty, 'lvl-hud');
  }

  /** " · NORMAL" for the pause screen eyebrow (empty on Easy). */
  public pauseSuffix(): string {
    const d = this.engine.difficulty;
    return d === 'easy' ? '' : ` · ${DIFFICULTY_LABEL[d].toUpperCase()}`;
  }

  /** Results screen: a tag for the level ridden (empty on Easy). */
  public finishTagHtml(stats: RunStats): string {
    if (stats.zoneId !== this.engine.currentZoneId) return '';
    return levelTagHtml(this.engine.difficulty, 'lvl-fin');
  }

  /** "Too easy? Try Normal": once per profile, after an Easy gold on a built-in trail. */
  public nudgeHtml(stats: RunStats): string {
    const e = this.engine;
    if (e.net.state.status !== 'idle' || stats.zoneId !== e.currentZoneId || !e.conditionHome) return '';
    if (this.nudgeStats !== stats) {
      const builtin = ZONES.some((z) => z.id === stats.zoneId);
      const gold = medalAt(stats.zoneId, stats.finishTime, 'easy') === 'gold';
      if (e.difficulty !== 'easy' || !gold || !builtin || e.profile.levelNudged || selectedLevel(e.profile) !== 'easy') return '';
      this.nudgeStats = stats;
      this.nudgeTaken = false;
      e.profile.levelNudged = true;
      saveProfile(e.profile);
    }
    if (this.nudgeTaken) {
      return `<div class="lvl-nudge done"><span><b>Normal</b> is on from your next run. ${esc(DIFFICULTY_BLURB.normal)}</span></div>`;
    }
    return `<div class="lvl-nudge" data-lvl-stop><span><b>Too easy? Try Normal.</b> ${esc(DIFFICULTY_BLURB.normal)}</span><button class="btn btn-sm" data-lvl-act="nudge">Switch to Normal</button></div>`;
  }
}
