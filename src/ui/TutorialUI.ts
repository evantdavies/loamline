/**
 * Skills-park screens: the station card while riding the park, the checklist (from the main menu
 * or the card), the "Skills Park" menu entry and the briefing's recommended-first-ride button.
 *
 * The card lives in its own layer on <body>, so UIManager's full re-renders never wipe it. It is
 * placed at the top-left (top-centre on a narrow phone) so it never covers the trail ahead.
 */
import { saveProfile } from '../data/storage';
import type { GameEngine } from '../engine/GameEngine';
import { SKILL_STATIONS, SkillStation, StationControls } from '../tutorial/SkillsPark';
import { MISSES_FOR_SKIP, readSkills, SKILLS_PARK_ID, skillsCount } from '../tutorial/Tutorial';
import { keyHint } from '../input/bindings';
import './tutorial.css';

type Device = keyof StationControls;

export interface TutorialUIHost {
  /** Redraw UIManager (after starting a run from the menu, for example). */
  render(): void;
  /** Are the on-screen touch controls in use? */
  touchActive(): boolean;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

export class TutorialUI {
  private layer: HTMLDivElement;
  private device: Device;
  private shownKey = '';
  private listOpen: 'menu' | 'ride' | null = null;
  private live: HTMLElement | null = null;
  private padSkipPrev = false;

  constructor(private engine: GameEngine, private host: TutorialUIHost) {
    this.layer = document.createElement('div');
    this.layer.className = 'tut-layer';
    document.body.appendChild(this.layer);
    this.device = host.touchActive() ? 'touch' : 'keyboard';

    window.addEventListener('keydown', (e) => {
      if (this.device !== 'keyboard') this.device = 'keyboard';
      if (e.code === 'Enter' && this.canSkip() && !this.listOpen) {
        e.preventDefault();
        this.engine.tutorial.skip();
      }
    });
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && this.host.touchActive()) this.device = 'touch';
      else if (e.pointerType === 'mouse' && this.device === 'touch') this.device = 'keyboard';
    });
    engine.events.onFrame(() => this.frame());
    engine.events.on((e) => {
      if (this.listOpen === 'ride' && ((e.type === 'mode' && e.mode !== 'riding') || (e.type === 'pause' && !e.paused))) {
        this.listOpen = null;
        document.body.classList.remove('tut-list');
      }
      if (e.type === 'mode' || e.type === 'pause' || e.type === 'run_begin' || e.type === 'finish') this.shownKey = '';
    });
  }

  // ==================== MENU HOOKS (called from UIManager) ====================

  /** The main-menu entry, placed under "Ride". */
  public menuNavHtml(): string {
    // In a room the multiplayer panel owns the menu; solo practice waits until you leave.
    if (this.engine.net.state.status !== 'idle') return '';
    const { learned, total } = skillsCount(this.engine.profile);
    const sub = learned === 0 ? 'Recommended first ride · learn the moves' : learned >= total ? `Skills ${learned}/${total} · all learned` : `Skills ${learned}/${total}`;
    return `
          <button class="nav-btn tut-nav" data-tut="open-list">
            <div class="nav-btn-main">
              <span class="nav-title">Skills Park</span>
              <span class="nav-sub">${sub}</span>
            </div>
            <span class="tut-nav-meter" aria-hidden="true"><i style="width:${Math.round((learned / total) * 100)}%"></i></span>
          </button>`;
  }

  /** The briefing's offer: the park as the recommended first ride. */
  public introButtonHtml(): string {
    return `<button class="btn lime tut-intro-park" data-tut="intro-park">Skills Park <small>recommended</small></button>`;
  }

  /** Bind the menu entry and the briefing button after UIManager drew the menu. */
  public mountMenu(root: HTMLElement): void {
    root.querySelector('[data-tut="open-list"]')?.addEventListener('click', () => {
      if (this.engine.net.state.status !== 'idle') return;
      this.listOpen = 'menu';
      this.shownKey = '';
      this.frame();
    });
    root.querySelector('[data-tut="intro-park"]')?.addEventListener('click', () => this.startPark(null));
  }

  /** Pause menu entry in the park, so the move list is reachable without the touch / mouse-only card button. */
  public pauseHtml(): string {
    return this.inPark() ? `<button class="btn" data-tut="pause-list">Moves &amp; Stations</button>` : '';
  }

  public bindPause(root: HTMLElement): void {
    root.querySelector('[data-tut="pause-list"]')?.addEventListener('click', () => {
      this.listOpen = 'ride';
      document.body.classList.add('tut-list');
      if (!this.engine.paused) this.engine.togglePause(true);
      this.shownKey = '';
      this.frame();
    });
  }

  private startPark(stationId: string | null): void {
    if (this.engine.net.state.status !== 'idle') return;
    this.listOpen = null;
    this.shownKey = '';
    // The park teaches everything the briefing does, so it counts as having seen it.
    if (!this.engine.profile.seenIntro) {
      this.engine.profile.seenIntro = true;
      saveProfile(this.engine.profile);
    }
    if (stationId) this.engine.tutorial.practice(stationId);
    if (this.engine.mode === 'riding' && this.engine.currentZoneId === SKILLS_PARK_ID) {
      if (this.engine.paused) this.engine.togglePause(false);
      if (!stationId) this.engine.restartRun();
      return;
    }
    this.engine.startZone(SKILLS_PARK_ID);
  }

  // ==================== PER-FRAME ====================

  private inPark(): boolean {
    const e = this.engine;
    return e.mode === 'riding' && e.currentZoneId === SKILLS_PARK_ID;
  }

  private canSkip(): boolean {
    const t = this.engine.tutorial;
    const st = t.station;
    return !!st && this.inPark() && !this.engine.paused && !t.pass.done && t.enforced(st) && t.missesAt(st.id) >= MISSES_FOR_SKIP;
  }

  private frame(): void {
    const e = this.engine;
    const park = this.inPark();
    document.body.classList.toggle('tut-park', park);
    if (e.input.getLastState().usingGamepad) this.device = 'gamepad';
    this.pollPadSkip();

    if (this.listOpen === 'menu' && e.mode !== 'menu') this.listOpen = null;
    const t = e.tutorial;
    const key = [
      this.listOpen ?? '',
      park ? 'p' : '',
      e.paused ? 'P' : '',
      this.device,
      t.version,
      t.current,
      this.flashFresh() ? 'f' : '',
    ].join('|');
    if (key !== this.shownKey) {
      this.shownKey = key;
      this.draw();
    }
    this.patchLive();
  }

  private flashSeenAt: number | null = null;
  private flashRef: unknown = null;

  /** Successes and misses stay up for a few seconds; info lines a little less. */
  private flashFresh(): boolean {
    const f = this.engine.tutorial.flash;
    if (!f) return false;
    if (f !== this.flashRef) {
      this.flashRef = f;
      this.flashSeenAt = performanceNow();
    }
    const life = f.kind === 'complete' ? 7000 : f.kind === 'info' ? 3500 : 4000;
    return performanceNow() - (this.flashSeenAt ?? 0) < life;
  }

  private pollPadSkip(): void {
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads).find((p) => p && p.connected && p.mapping === 'standard');
    const down = !!pad && Boolean(pad.buttons[8]?.pressed);
    if (down && !this.padSkipPrev && this.canSkip()) this.engine.tutorial.skip();
    if (pad && pad.buttons.some((b) => b?.pressed)) this.device = 'gamepad';
    this.padSkipPrev = down;
  }

  // ==================== DRAWING ====================

  private draw(): void {
    this.live = null;
    if (this.listOpen) {
      this.layer.innerHTML = this.listHtml();
      this.bindList();
      return;
    }
    const e = this.engine;
    if (!this.inPark() || e.paused) {
      this.layer.innerHTML = '';
      return;
    }
    const t = e.tutorial;
    if (t.finished) {
      this.layer.innerHTML = this.completeHtml();
      this.bindCard();
      return;
    }
    const st = t.station;
    this.layer.innerHTML = this.cardHtml(st);
    this.live = this.layer.querySelector('.tut-live');
    this.bindCard();
  }

  /** A station's controls for this device; keyboard lines name the rider's own keys. */
  private keysOf(c: StationControls): string {
    return this.device === 'keyboard' ? keyHint(c.keyboard) : c[this.device];
  }

  private head(): string {
    const { learned, total } = skillsCount(this.engine.profile);
    return `
      <div class="tut-head">
        <span class="tut-eyebrow">SKILLS ${learned}/${total}</span>
        <button class="tut-listbtn" data-tut="list" title="All moves">☰ <span>Moves</span></button>
      </div>`;
  }

  private cardHtml(st: SkillStation | null): string {
    const t = this.engine.tutorial;
    if (!st) {
      const fresh = this.flashFresh() ? t.flash : null;
      const nextIdx = SKILL_STATIONS.findIndex((s) => s.runIn > Math.max(0, this.engine.physics.state.trailS));
      const next = nextIdx >= 0 ? SKILL_STATIONS[nextIdx] : null;
      return `
        <div class="tut-card idle">
          ${this.head()}
          ${fresh ? this.flashHtml() : `<div class="tut-next">${next ? `Next: <b>${esc(next.name)}</b>` : 'Roll on to the finish'}</div>`}
        </div>`;
    }
    const learned = t.isLearned(st.id);
    const misses = t.missesAt(st.id);
    const showTip = misses >= MISSES_FOR_SKIP && t.enforced(st) && !t.pass.done;
    const fresh = this.flashFresh() ? t.flash : null;
    const tags = `${st.optional ? '<em class="tut-tag">Optional</em>' : ''}${learned ? '<em class="tut-tag ok">✓ Learned</em>' : ''}${t.focusId === st.id ? '<em class="tut-tag">Practice</em>' : ''}`;
    return `
      <div class="tut-card${t.pass.done ? ' done' : ''}${showTip ? ' tipping' : ''}">
        ${this.head()}
        <div class="tut-title">
          <span class="tut-num">${SKILL_STATIONS.indexOf(st) + 1}</span>
          <h3>${esc(st.name)}</h3>${tags}
        </div>
        <p class="tut-purpose">${esc(st.purpose)}</p>
        <div class="tut-keys">${this.keysOf(st.controls)}</div>
        <div class="tut-live"></div>
        ${fresh ? this.flashHtml() : ''}
        ${
          showTip
            ? `<div class="tut-tip"><b>Slower:</b> ${this.keysOf(st.tip)}</div>
               <div class="tut-skiprow"><span>${misses} tries</span><button class="btn btn-sm" data-tut="skip">Skip ${this.device === 'keyboard' ? '<kbd>Enter</kbd>' : this.device === 'gamepad' ? '<kbd>View</kbd>' : ''}</button></div>`
            : misses > 0 && !t.pass.done
              ? `<div class="tut-tries">Try ${misses + 1}</div>`
              : ''
        }
      </div>`;
  }

  private flashHtml(): string {
    const f = this.engine.tutorial.flash;
    if (!f) return '';
    if (f.kind === 'success' || f.kind === 'complete') {
      return `<div class="tut-flash ok"><span class="tut-tick">✓</span><span>${esc(f.text || 'Nailed it')}</span>${f.coins > 0 ? `<b class="tut-coins">+${f.coins} CR</b>` : ''}</div>`;
    }
    return `<div class="tut-flash ${f.kind}"><span>${esc(f.text)}</span></div>`;
  }

  private completeHtml(): string {
    const { learned, total } = skillsCount(this.engine.profile);
    const all = learned >= total;
    return `
      <div class="tut-card tut-complete pointer-auto">
        <div class="tut-eyebrow">SKILLS PARK</div>
        <h3>${all ? 'Every move learned' : 'End of the park'}</h3>
        <p class="tut-purpose">${all ? 'You know the bike. Time for a real trail: Honey Run is the gentlest.' : `${learned} of ${total} moves learned. Pick any move from the list to practise it.`}</p>
        <div class="tut-actions">
          <button class="btn btn-sm" data-tut="list">Moves</button>
          <button class="btn btn-sm" data-tut="again">Ride again</button>
          <button class="btn btn-sm" data-tut="menu" data-fnav-back>Menu</button>
          ${all ? '<button class="btn btn-sm lime" data-tut="honey">Honey Run →</button>' : ''}
        </div>
      </div>`;
  }

  private listHtml(): string {
    const prog = readSkills(this.engine.profile);
    const { learned, total } = skillsCount(this.engine.profile);
    const fromMenu = this.listOpen === 'menu';
    const rows = SKILL_STATIONS.map(
      (st, i) => `
        <div class="tut-row${prog.learned[st.id] ? ' learned' : ''}">
          <span class="tut-check">${prog.learned[st.id] ? '✓' : i + 1}</span>
          <div class="tut-row-main"><b>${esc(st.name)}${st.optional ? ' <em class="tut-tag">Optional</em>' : ''}</b><span>${esc(st.purpose)}</span></div>
          <button class="btn btn-sm" data-tut-go="${st.id}">${prog.learned[st.id] ? 'Replay' : 'Practise'}</button>
        </div>`
    ).join('');
    return `
      <div class="panel-backdrop pointer-auto tut-backdrop">
        <div class="panel-window tut-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">PRACTICE AREA · ${learned}/${total} MOVES</div>
              <h2>Skills Park</h2>
            </div>
            <button class="btn ghost-close" data-tut="close">${fromMenu ? '← Back' : 'Resume →'}</button>
          </div>
          <div class="tut-meter"><i style="width:${Math.round((learned / total) * 100)}%"></i></div>
          <div class="panel-body">
            <div class="tut-rows">${rows}</div>
          </div>
          <div class="tut-foot">
            <span>One move per station. Miss one and you go back for another try.${learned >= total ? '' : ` Learn all ${total} for a bonus.`}</span>
            <button class="btn lime" data-tut="start">${fromMenu ? 'Ride the park →' : 'Start over →'}</button>
          </div>
        </div>
      </div>`;
  }

  private bindList(): void {
    const close = (): void => {
      const wasRide = this.listOpen === 'ride';
      this.listOpen = null;
      document.body.classList.remove('tut-list');
      this.shownKey = '';
      if (wasRide && this.engine.paused) this.engine.togglePause(false);
      this.frame();
    };
    this.layer.querySelector('[data-tut="close"]')?.addEventListener('click', close);
    this.layer.querySelector('[data-tut="start"]')?.addEventListener('click', () => {
      document.body.classList.remove('tut-list');
      this.startPark(null);
    });
    this.layer.querySelectorAll<HTMLElement>('[data-tut-go]').forEach((el) =>
      el.addEventListener('click', () => {
        document.body.classList.remove('tut-list');
        this.startPark(el.dataset.tutGo ?? null);
      })
    );
  }

  private bindCard(): void {
    this.layer.querySelector('[data-tut="skip"]')?.addEventListener('click', () => this.engine.tutorial.skip());
    this.layer.querySelector('[data-tut="list"]')?.addEventListener('click', () => {
      // Hold the ride while the list is open; UIManager's own pause panel is hidden underneath.
      this.listOpen = 'ride';
      document.body.classList.add('tut-list');
      if (!this.engine.paused) this.engine.togglePause(true);
      this.shownKey = '';
      this.frame();
    });
    this.layer.querySelector('[data-tut="again"]')?.addEventListener('click', () => this.engine.restartRun());
    this.layer.querySelector('[data-tut="menu"]')?.addEventListener('click', () => this.engine.openMenu());
    this.layer.querySelector('[data-tut="honey"]')?.addEventListener('click', () => this.engine.startZone('honey_run'));
  }

  /** Live meters (manual seconds, pump count, speed) without rebuilding the card. */
  private patchLive(): void {
    const el = this.live;
    if (!el) return;
    const t = this.engine.tutorial;
    const st = t.station;
    const s = this.engine.physics.state;
    let txt = '';
    if (st && !t.pass.done) {
      const kmh = (v: number): number => Math.round(Math.abs(v) * 3.6);
      switch (st.goal.kind) {
        case 'pedal_brake':
          txt = t.pass.maxSpeed >= st.goal.speed ? `Now brake to a stop · ${kmh(s.speed)} km/h` : `Pedal up to ${kmh(st.goal.speed)} km/h · ${kmh(s.speed)}`;
          break;
        case 'pump':
          txt = `Pumps ${t.pass.pumps}/${st.goal.count}${t.pass.pumpGain > 0 ? ` · +${Math.round(t.pass.pumpGain)} km/h gained` : ''} · ${kmh(s.speed)} km/h`;
          break;
        case 'manual':
          txt = s.manualActive ? `Manual ${s.manualTime.toFixed(1)} / ${st.goal.time.toFixed(1)} s` : `Manual 0.0 / ${st.goal.time.toFixed(1)} s`;
          break;
        case 'stoppie':
          txt = s.stoppieActive ? `Stoppie ${s.stoppieTime.toFixed(1)} / ${st.goal.time.toFixed(1)} s` : `Stoppie 0.0 / ${st.goal.time.toFixed(1)} s`;
          break;
        case 'trick':
          txt = t.pass.trickPending ? `${t.pass.trickPending}! Now land it` : '';
          break;
        default:
          txt = '';
      }
    }
    if (el.textContent !== txt) el.textContent = txt;
  }
}

function performanceNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
