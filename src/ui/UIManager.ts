import { MiniMap, type MapDot } from './MiniMap';
import './minimap.css';
import { BIKES, getBikeById, getEffectiveBikeSpec, LIVERY_PRESETS, UPGRADE_COSTS } from '../data/bikes';
import { getBikeLivery, getBikeUpgrades, saveProfile } from '../data/storage';
import { getZoneMeta, ZONES } from '../data/zones';
import { EngineMode, GameEngine, ReplayCamMode } from '../engine/GameEngine';
import { SessionEvent } from '../net/types';
import { MultiplayerUI } from './MultiplayerUI';
import { TutorialUI } from './TutorialUI';
import { CaptureUI } from './CaptureUI';
import { GhostShareUI } from './GhostShareUI';
import { WorldBoardUI } from './WorldBoardUI';
import { TrailsUI } from './TrailsUI';
import { ConditionsUI, pickerHtml } from './ConditionsUI';
import { bindLevelSetting, LevelsUI, levelPickerHtml, levelSettingRowHtml, levelTagHtml } from './LevelsUI';
import { bestAt, medalTimesAt, selectedLevel } from './levelsStore';
import { bindMusicSetting, musicSettingRowHtml } from '../audio/MusicSettings';
import { bindInstall, installNavHtml } from '../pwa/pwa';
import { bindRebuildNotice, rebuildNoticeHtml } from './RebuildNotice';
import { LiveryPattern, RunStats, SavedReplay, ZoneId, ZoneMeta } from '../types';

type MenuSubView = 'home' | 'zones' | 'replays' | 'controls' | 'settings' | 'intro';
type GarageTab = 'bikes' | 'upgrades' | 'livery';

function formatTime(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(2)}`;
}

function countWord(n: number): string {
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  return words[n] ?? String(n);
}

type MedalName = 'gold' | 'silver' | 'bronze';
const MEDAL_ORDER: MedalName[] = ['gold', 'silver', 'bronze'];

export class UIManager {
  private root: HTMLElement;
  private engine: GameEngine;

  private menuSub: MenuSubView = 'home';
  private garageTab: GarageTab = 'bikes';
  private showPauseSettings = false;
  private pendingZone: ZoneId | null = null;
  private challengesExpanded = true;
  private finishModalData: { stats: RunStats; newRecord: boolean; coinsEarned: number } | null = null;

  private touchHud = false;
  /** Multiplayer screens (entry, lobby, race overlays). */
  private mp: MultiplayerUI;
  /** Skills park: station card, checklist, menu entry. */
  private tutorialUi: TutorialUI;
  /** Photo mode, clip export, highlights (buttons here, the rest loads on first use). */
  private capture: CaptureUI;
  /** Ghost links: challenge card, rival chips, share buttons, HUD gap (see GhostShareUI). */
  private ghostShare: GhostShareUI;
  /** World boards: finish row, trail-card records, the board panel, posting (see WorldBoardUI). */
  private boards: WorldBoardUI;
  /** Generated trails: daily, random, shared trail links, the builder (see TrailsUI). */
  private trails: TrailsUI;
  /** Riding conditions: trail-card pickers, finish block, HUD chip (see ConditionsUI). */
  private conditions: ConditionsUI;
  /** Rider levels: trail-select picker, settings row, tags, results nudge (see LevelsUI). */
  private levels: LevelsUI;
  private miniMap = new MiniMap();
  /** Last known distance down the trail, for the map while the rider is off it. */
  private mapLastS = 0;
  /** A trail is building behind the loading card: nothing may redraw over it. */
  private loading = false;
  // Cached HUD element refs; values are diffed so the DOM is only touched on change.
  private hudRefs: Record<string, HTMLElement | undefined> = {};
  private hudCache: Record<string, string> = {};

  private replayRefs: {
    timeLabel?: HTMLElement;
    scrubber?: HTMLInputElement;
    playBtn?: HTMLElement;
  } = {};

  constructor(root: HTMLElement, engine: GameEngine) {
    this.root = root;
    this.engine = engine;
    this.mp = new MultiplayerUI(engine, {
      render: () => this.render(),
      touchActive: () => this.touchActive(),
      openIntro: () => {
        this.menuSub = 'intro';
        if (this.engine.mode === 'menu') this.render();
      },
    });
    this.tutorialUi = new TutorialUI(engine, { render: () => this.render(), touchActive: () => this.touchActive() });
    this.capture = new CaptureUI(engine, root);
    this.ghostShare = new GhostShareUI(engine, {
      render: () => this.render(),
      startZone: (z) => {
        if (this.engine.profile.seenIntro) return this.engine.startZone(z);
        this.pendingZone = z;
        this.menuSub = 'intro';
        this.render();
      },
    });
    this.boards = new WorldBoardUI(engine, { race: (code) => this.ghostShare.raceCode(code) });
    this.trails = new TrailsUI(engine, {
      render: () => this.render(),
      worldHtml: (z) => this.boards.cardHtml(z),
      openIntro: (z) => {
        this.pendingZone = z;
        this.menuSub = 'intro';
        this.render();
      },
      rivalsHtml: (z) => this.ghostShare.zoneCardHtml(z),
      bindRivals: (el) => this.ghostShare.bind(el),
    });
    this.conditions = new ConditionsUI(engine, () => {
      if (this.engine.mode === 'menu') this.render();
    });
    this.levels = new LevelsUI(engine, () => this.render());
    // M shows or hides the course map while riding.
    window.addEventListener('keydown', (ev) => {
      if (ev.code !== 'KeyM' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (this.engine.mode !== 'riding' || this.engine.paused || this.finishModalData || this.loading) return;
      const t = ev.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const st = this.engine.profile.settings;
      st.miniMap = st.miniMap === false;
      this.engine.applySettings();
      this.render();
    });
    this.mp.checkInviteLink();
    // Trail first: it stands down while a ghost is in the address, and the ghost check then clears the address.
    this.trails.checkTrailLink();
    this.ghostShare.checkLink();
    this.render();
  }

  public onModeChange(mode: EngineMode): void {
    this.loading = false;
    this.finishModalData = null;
    this.showPauseSettings = false;
    // Only a pending multiplayer create/join keeps the briefing open across a mode change; a solo
    // run's briefing is done once the ride starts (as before multiplayer).
    if (mode === 'menu' && !(this.menuSub === 'intro' && this.mp.introPending())) {
      this.menuSub = 'home';
    }
    this.mp.onModeChange(mode);
    this.render();
  }

  public showLoading(zone: ZoneMeta): void {
    this.loading = true;
    this.root.innerHTML = `
      <div class="load-veil pointer-auto" style="--zone:${zone.accent}">
        <div class="load-card">
          <div class="load-sub">${zone.subtitle}</div>
          <div class="load-name">${zone.name}</div>
          <div class="load-bar"><i></i></div>
        </div>
      </div>
    `;
  }

  public onPauseChange(paused: boolean): void {
    this.showPauseSettings = false;
    this.mp.onPauseChange(paused);
    if (this.loading) return;
    this.render();
  }

  public onRunFinished(stats: RunStats, newRecord: boolean, coinsEarned: number): void {
    // In a room race the solo results card does not apply: show place, live standings and the closing clock.
    if (this.mp.onRunFinished(stats)) {
      this.render();
      return;
    }
    this.boards.onRunFinished();
    this.finishModalData = { stats, newRecord, coinsEarned };
    this.render();
  }

  /** Multiplayer room state changed. */
  public onNetChange(): void {
    if (this.loading) return;
    this.mp.onNetChange();
    if (this.engine.mode === 'riding' && this.engine.paused && this.engine.net.state.status !== 'in_room' && this.root.querySelector('.mp-pause')) {
      this.render();
    }
  }

  public onNetEvent(event: SessionEvent): void {
    this.mp.onEvent(event);
    if (this.loading) return;
    if (event.type === 'left_room' && this.engine.mode === 'menu') this.render();
    else this.mp.onNetChange();
  }

  public onDataChanged(): void {
    if (this.engine.mode !== 'riding' && this.engine.mode !== 'replay') {
      this.render();
    }
  }

  public updateHud(): void {
    if (this.loading) return;
    if (this.engine.mode === 'riding' && !this.engine.paused && !this.finishModalData) {
      this.patchRidingHud();
      this.mp.tick();
    } else if (this.engine.mode === 'riding') {
      this.mp.tick();
    } else if (this.engine.mode === 'replay') {
      this.patchReplayHud();
    }
  }

  public render(): void {
    this.loading = false;
    this.hudRefs = {};
    this.replayRefs = {};

    if (this.engine.mode === 'menu') {
      this.renderMenu();
      return;
    }
    if (this.engine.mode === 'garage') {
      this.renderGarage();
      return;
    }
    if (this.engine.mode === 'replay') {
      this.renderReplayViewer();
      return;
    }
    if (this.engine.mode === 'riding') {
      this.renderRidingShell();
      this.patchRidingHud();
    }
  }

  // ==================== MAIN MENU & SUB-MODALS ====================
  private renderMenu(): void {
    const profile = this.engine.profile;
    const activeBike = getBikeById(profile.selectedBikeId);
    const totalDone = Object.keys(profile.completedChallenges).filter((k) => profile.completedChallenges[k]).length;
    const totalChallenges = ZONES.reduce((sum, z) => sum + z.challenges.length, 0);

    // In a room (or opening one) the multiplayer panel owns the menu, so trail select and solo
    // starts are out of reach; only the first-run briefing may sit on top of it.
    if (this.mp.menuActive() && this.menuSub !== 'intro') this.menuSub = 'home';
    let subModalHtml = '';
    if (this.menuSub === 'zones') subModalHtml = this.buildZonesModalHtml();
    if (this.menuSub === 'replays') subModalHtml = this.buildReplaysModalHtml();
    if (this.menuSub === 'controls') subModalHtml = this.buildControlsModalHtml();
    if (this.menuSub === 'settings') subModalHtml = this.buildSettingsModalHtml(false);
    if (this.menuSub === 'intro') subModalHtml = this.buildIntroModalHtml();

    this.root.innerHTML = `
      <div class="menu-shell pointer-auto">
        <header class="menu-topbar">
          <div class="brand-block">
            <div class="brand-eyebrow"><span class="brand-dot"></span>DOWNHILL &amp; FREERIDE</div>
            <h1>Loamline</h1>
            <div class="brand-tagline">${countWord(ZONES.length)} handcrafted trails · Physics-driven MTB</div>
          </div>
          <div class="menu-status-group">
            <button class="bike-pill" data-action="open-garage" title="Open Garage">
              <span class="bike-pill-lbl">Bike</span>
              <strong>${activeBike.name}</strong>
              <span class="bike-pill-cat">${activeBike.category}</span>
            </button>
            <div class="coin-pill" title="Earn credits from tasks, medals and cowbells">
              <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
              <span>${profile.mudCoins.toLocaleString()}</span>
              <small>CR</small>
            </div>
          </div>
        </header>

        <nav class="menu-nav" aria-label="Main menu">
          ${rebuildNoticeHtml(profile)}
          <button class="nav-btn primary" data-action="open-zones">
            <div class="nav-btn-main">
              <span class="nav-title">Ride</span>
              <span class="nav-sub">${ZONES.length} trails · ${totalDone}/${totalChallenges} tasks</span>
            </div>
            <span class="nav-arrow" aria-hidden="true">→</span>
          </button>
          ${this.tutorialUi.menuNavHtml()}
          ${this.mp.menuNavHtml()}
          <button class="nav-btn" data-action="open-garage">
            <div class="nav-btn-main">
              <span class="nav-title">Garage</span>
              <span class="nav-sub">${profile.unlockedBikes.length}/${BIKES.length} bikes · upgrades &amp; paint</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-replays">
            <div class="nav-btn-main">
              <span class="nav-title">Replays</span>
              <span class="nav-sub">${this.engine.replays.length} saved</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-controls">
            <div class="nav-btn-main">
              <span class="nav-title">Controls</span>
              <span class="nav-sub">Keyboard · Pad · Touch</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-settings">
            <div class="nav-btn-main">
              <span class="nav-title">Settings</span>
              <span class="nav-sub">${profile.settings.cameraMode === 'first_person' ? 'Helmet POV' : profile.settings.cameraMode === 'chase' ? 'Chase Cam' : 'Low Cam'}</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          ${installNavHtml()}
        </nav>

        <footer class="menu-footer">
          <div class="menu-controls-strip">
            ${
              this.touchActive()
                ? '<span><b>Left stick</b> Steer, Manual &amp; Whip</span><span class="m-dot">·</span><span><b>Right pad</b> Pedal, Brake, Hop &amp; Pump</span>'
                : '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Ride &amp; Steer</span><span class="m-dot">·</span><span><kbd>←</kbd><kbd>→</kbd> Lean &amp; Whip</span><span class="m-dot">·</span><span><kbd>↓</kbd><kbd>↑</kbd> Manual / Flip</span><span class="m-dot">·</span><span><kbd>Space</kbd> Hop</span><span class="m-dot">·</span><span><kbd>Shift</kbd> Pump</span>'
            }
          </div>
        </footer>
      </div>
      ${subModalHtml}
      ${this.menuSub === 'intro' ? '' : this.mp.menuHostHtml()}
    `;

    this.bindMenuEvents();
    this.mp.mountMenu(this.root);
    this.tutorialUi.mountMenu(this.root);
    bindRebuildNotice(this.root, profile, () => this.render());
  }

  private buildZonesModalHtml(): string {
    const profile = this.engine.profile;
    const bellsIn = (zid: string): number => Object.keys(profile.collectedTags).filter((k) => profile.collectedTags[k] && k.startsWith(`${zid}_bell_`)).length;

    const medalCount: Record<MedalName, number> = { gold: 0, silver: 0, bronze: 0 };
    let tasksDone = 0;
    let tasksTotal = 0;
    let bellsFound = 0;
    let bellsTotal = 0;
    let ridden = 0;

    const level = selectedLevel(profile); // best times and medals shown at the picked rider level
    const cards = ZONES.map((z) => {
      const doneCount = z.challenges.filter((c) => profile.completedChallenges[c.id]).length;
      const pct = z.challenges.length ? Math.round((doneCount / z.challenges.length) * 100) : 0;
      const { best, medal } = bestAt(profile, z.id, level);
      const zMedals = medalTimesAt(z.id, level);
      const bells = Math.min(bellsIn(z.id), z.cargoTagCount);
      const diff = Math.max(0, Math.min(5, Math.round(z.difficulty)));
      const stars = '★'.repeat(diff) + '☆'.repeat(5 - diff);

      if (medal) medalCount[medal] += 1;
      if (best !== undefined) ridden += 1;
      tasksDone += doneCount;
      tasksTotal += z.challenges.length;
      bellsFound += bells;
      bellsTotal += z.cargoTagCount;

      // What to chase next on this trail: the first medal time not yet beaten.
      const nextMedal: MedalName | null = medal === 'gold' ? null : medal === 'silver' ? 'gold' : medal === 'bronze' ? 'silver' : 'bronze';
      const medalLabel = medal ? `${medal.toUpperCase()} MEDAL` : best !== undefined ? 'NO MEDAL YET' : 'NOT RIDDEN';
      const allDone = medal === 'gold' && doneCount === z.challenges.length && bells === z.cargoTagCount;

      const pips = Array.from({ length: 5 }, (_, i) => `<i class="diff-pip${i < diff ? ' on' : ''}"></i>`).join('');

      return `
        <div class="zone-card${allDone ? ' complete' : ''}" style="--zone:${z.accent}" data-start-zone="${z.id}">
          <div class="zone-card-head">
            <div class="zone-title">
              <div class="zone-sub"><i class="zone-dot"></i><span class="zone-sub-txt">${z.subtitle}</span></div>
              <h3>${z.name}</h3>
            </div>
            <div class="zone-head-right">
              ${medal ? `<span class="zone-medal-pill ${medal}" title="${medalLabel}">${medal}</span>` : ''}
              <div class="zone-diff" title="Difficulty ${diff}/5">${pips}</div>
            </div>
          </div>
          <p class="zone-desc">${z.description}</p>
          <div class="zone-foot">
            <div class="zone-stats">
              <div><span>Best</span><strong>${best !== undefined ? formatTime(best) : '—'}</strong></div>
              <div><span>${nextMedal ? `<i class="h2-medal ${nextMedal}"></i>Target` : 'Status'}</span><strong>${nextMedal ? formatTime(zMedals[nextMedal]) : 'Gold'}</strong></div>
              <div><span>Tasks</span><strong>${doneCount}/${z.challenges.length}</strong></div>
              ${z.cargoTagCount > 0 ? `<div><span>Bells</span><strong class="bells">${bells}/${z.cargoTagCount}</strong></div>` : ''}
            </div>
            <span class="btn accent zone-cta">Ride →</span>
          </div>
          ${this.boards.cardHtml(z.id)}
          ${this.ghostShare.zoneCardHtml(z.id)}
          ${pickerHtml(this.engine, z.id)}
          <div class="progress-track" title="Tasks ${doneCount}/${z.challenges.length}"><div class="progress-fill" style="width:${pct}%;background:${z.accent}"></div></div>
        </div>
      `;
    }).join('');

    const medalsEarned = medalCount.gold + medalCount.silver + medalCount.bronze;
    const summary = `
      <div class="zones-summary">
        <div class="zs-medals" title="Medals earned across all trails">
          ${MEDAL_ORDER.map((m) => `<span class="zs-medal${medalCount[m] ? '' : ' zero'}"><i class="h2-medal ${m}"></i>${medalCount[m]}</span>`).join('')}
          <span class="zs-lbl">${medalsEarned}/${ZONES.length} medals</span>
        </div>
        <div class="zs-item zs-ridden"><strong>${ridden}/${ZONES.length}</strong> ridden</div>
        <div class="zs-item"><strong>${tasksDone}/${tasksTotal}</strong> tasks</div>
        ${bellsTotal > 0 ? `<div class="zs-item"><strong>${bellsFound}/${bellsTotal}</strong> cowbells</div>` : ''}
        <label class="zs-tilt ui-switch-row">
          <span>Tilt steering</span>
          <span class="ui-switch"><input type="checkbox" id="quick-tilt-toggle" ${profile.settings.tiltSteering ? 'checked' : ''} /><i></i></span>
        </label>
      </div>`;

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window zones-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">NINE TRAILS</div>
              <h2>Select Trail</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          ${summary}
          ${levelPickerHtml(this.engine)}
          <div class="panel-body">
            ${this.trails.zonesHtml()}<div class="zones-grid">${cards}</div>
          </div>
        </div>
      </div>
    `;
  }

  /** Shown once, before the very first ride: the four things that are not obvious. */
  private buildIntroModalHtml(): string {
    const row = (keys: string, title: string, text: string): string => `
      <div class="intro-row">
        <div class="intro-keys">${keys}</div>
        <div><b>${title}</b><span>${text}</span></div>
      </div>`;
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(600px,94vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">QUICK BRIEFING</div>
              <h2>Before You Drop In</h2>
            </div>
          </div>
          <div class="panel-body">
            ${
              this.touchActive()
                ? row('<kbd>STICK</kbd>', 'Left thumb steers', 'Slide sideways to carve smoothly. Pull down to lift into a manual, push up while braking to stoppie. For a whip, slide it sideways as you leave a lip and let go at the top: the bike swings out and comes back before you land.') +
                  row('<kbd>PEDAL</kbd><kbd>BRAKE</kbd>', 'Right thumb rides', 'Rest your thumb on PEDAL. Slide between buttons without lifting.') +
                  row('<kbd>HOP</kbd>', 'Hop', 'Hold to crouch, release to pop — over logs, or off a lip for extra height.') +
                  row('<kbd>PUMP</kbd>', 'Pump', 'Hold down the back of rollers and landings for free speed.') +
                  row('<kbd>SPIN</kbd><kbd>TABLE</kbd><kbd>HANDS</kbd>', 'Mid-air tricks', 'Tap SPIN for a barspin, hold TABLE or HANDS for a tabletop or no-hander. Push the stick hard left or right to spin a 360.') +
                  row('<kbd>↺</kbd>', 'Rewind', 'Crashed, or want another hit at that jump? Rewind puts you back up the trail, rolling.')
                : row('<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>', 'Left hand rides the bike', 'Pedal, brake, and smoothly carve the bars.') +
                  row('<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>', 'Right hand moves your body', 'Lean into berms with ← →. Hold ↓ to manual, ↑ + S to stoppie. For a whip, lean ← or → as you leave a lip and let go at the top: the bike swings out and comes back before you land.') +
                  row('<kbd>Space</kbd>', 'Hop', 'Hold to crouch, release to pop — over logs, or off a lip for extra height.') +
                  row('<kbd>Shift</kbd>', 'Pump', 'Hold down the back of rollers and landings for free speed.') +
                  row('<kbd>F</kbd><kbd>G</kbd><kbd>H</kbd>', 'Mid-air tricks', 'F barspin, hold G tabletop, hold H no-hander. Steer + lean the same way (A + ← or D + →) to spin a 360.') +
                  row('<kbd>R</kbd>', 'Rewind', 'Crashed, or want that jump again? R puts you back up the trail, rolling.')
            }
            <div class="intro-foot${this.mp.introPending() ? ' mp-intro-foot' : ''}">
              ${
                this.mp.introPending()
                  ? this.mp.introFootHtml()
                  : `<span>Tips appear organically as you ride. ${this.touchActive() ? 'Keyboard &amp; gamepad work too.' : 'Gamepad &amp; touch supported.'}</span>
              ${this.tutorialUi.introButtonHtml()}
              <button class="btn lime" data-action="intro-go">Start Ride →</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private buildReplaysModalHtml(): string {
    const replays = this.engine.replays;
    const rows =
      replays.length === 0
        ? `<div class="empty-state">
             <div class="empty-title">No saved replays yet</div>
             <p>Finish any trail run — or choose <strong>Save Replay Clip</strong> from the Pause menu — to watch your lines from chase, orbit, helmet, and trackside cameras.</p>
           </div>`
        : replays
            .map(
              (r: SavedReplay) => `
            <div class="replay-list-row">
              <div>
                <div class="replay-list-title">
                  <span>${r.zoneName}</span>
                  <span class="status-tag ${r.finished ? 'ok' : 'clip'}">${r.finished ? 'Finished' : 'Clip'}</span>${levelTagHtml(r.level)}
                </div>
                <div class="replay-list-meta">
                  ${r.dateStr} · ${r.duration.toFixed(1)}s · ${r.score.toLocaleString()} pts · ${getBikeById(r.bikeId).name}
                </div>
              </div>
              <div class="replay-list-actions">
                <button class="btn accent" data-watch-replay="${r.id}">Watch →</button>
                <button class="btn danger" data-delete-replay="${r.id}">Delete</button>
              </div>
            </div>
          `
            )
            .join('');

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(720px,95vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">SAVED LINES</div>
              <h2>Replays</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          <div class="panel-body">${rows}</div>
        </div>
      </div>
    `;
  }

  private buildControlsModalHtml(): string {
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">INPUT &amp; TECHNIQUE</div>
              <h2>Controls</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          <div class="panel-body">
            <div class="controls-grid">
              <div class="control-card">
                <h3>Keyboard</h3>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">W</span></div>
                <div class="bind-row"><span>Brake (with ↑: stoppie)</span><span class="bind-key">S</span></div>
                <div class="bind-row"><span>Steer Left / Right</span><span class="bind-key">A / D</span></div>
                <div class="bind-row"><span>Manual (Ground) · Backflip (Air)</span><span class="bind-key">↓ / K</span></div>
                <div class="bind-row"><span>Stoppie (Ground) · Frontflip (Air)</span><span class="bind-key">↑ / I</span></div>
                <div class="bind-row"><span>Carve Lean · Whip (Off the Lip)</span><span class="bind-key">← → / J L</span></div>
                <div class="bind-row"><span>Bunny Hop (Hold &amp; Release)</span><span class="bind-key">Space</span></div>
                <div class="bind-row"><span>Pump Rollers / Crouch</span><span class="bind-key">Shift</span></div>
                <div class="bind-row"><span>Barspin (Mid-Air)</span><span class="bind-key">F</span></div>
                <div class="bind-row"><span>Tabletop (Hold Mid-Air)</span><span class="bind-key">G</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">H</span></div>
                <div class="bind-row"><span>360 Spin (Hold Both, Mid-Air)</span><span class="bind-key">A + ← / D + →</span></div>
                <div class="bind-row"><span>Cycle Camera</span><span class="bind-key">C</span></div>
                <div class="bind-row"><span>Course Map On / Off</span><span class="bind-key">M</span></div>
                <div class="bind-row"><span>Rewind · Restart Run</span><span class="bind-key">R / Backspace</span></div>
                <div class="bind-row"><span>Session Marker Set / Warp</span><span class="bind-key">T / Y</span></div>
              </div>

              <div class="control-card">
                <h3>Gamepad</h3>
                <div class="bind-row"><span>Steer Handlebars</span><span class="bind-key">Left Stick</span></div>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">RT / R2</span></div>
                <div class="bind-row"><span>Brake / Skid</span><span class="bind-key">LT / L2</span></div>
                <div class="bind-row"><span>Manual · Backflip</span><span class="bind-key">Right Stick ↓</span></div>
                <div class="bind-row"><span>Stoppie · Frontflip</span><span class="bind-key">Right Stick ↑</span></div>
                <div class="bind-row"><span>Carve · Whip</span><span class="bind-key">Right Stick ← →</span></div>
                <div class="bind-row"><span>Bunny Hop</span><span class="bind-key">A / Cross</span></div>
                <div class="bind-row"><span>Pump / Crouch</span><span class="bind-key">LB / L1</span></div>
                <div class="bind-row"><span>Barspin · Tabletop</span><span class="bind-key">X / B</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">L3 / R3</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Both Sticks</span></div>
                <div class="bind-row"><span>Camera · Rewind</span><span class="bind-key">Y / RB</span></div>
              </div>

              <div class="control-card">
                <h3>Touch &amp; Riding Guide</h3>
                <div class="bind-row"><span>Steer &amp; Whip</span><span class="bind-key">Left stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual · Stoppie · Flips</span><span class="bind-key">Left stick ▼ ▲</span></div>
                <div class="bind-row"><span>Pedal, Brake, Hop, Pump</span><span class="bind-key">Right pad</span></div>
                <div class="bind-row"><span>Barspin · Tabletop · Hands</span><span class="bind-key">SPIN / TABLE / HANDS</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Stick rim ◄ ►</span></div>
                <div class="bind-row"><span>Tilt Steering</span><span class="bind-key">Settings toggle</span></div>
                <div class="riding-guide-notes">
                  ${
                    this.touchActive()
                      ? `
                  <p><strong>Whips:</strong> Slide the stick sideways as you leave the lip. The bike swings out through the first half of the air; let go at the top and it comes back straight before you land. More air, bigger whip.</p>
                  <p><strong>Manual &amp; Stoppie:</strong> Pull <kbd>▼</kbd> to manual and feather the green zone; push <kbd>▲</kbd> + <kbd>BRAKE</kbd> for a rolling stoppie.</p>
                  <p><strong>Flow:</strong> Ease into berms, hold <kbd>PUMP</kbd> down backsides, and <kbd>HOP</kbd> off lips for extra air.</p>
                  `
                      : `
                  <p><strong>Whips:</strong> Lean <kbd>←</kbd> or <kbd>→</kbd> as you leave the lip. The bike swings out through the first half of the air; let go at the top and it comes back straight before you land. More air, bigger whip.</p>
                  <p><strong>Manual &amp; Stoppie:</strong> Hold <kbd>↓</kbd> and feather the balance zone; hold <kbd>↑</kbd> + <kbd>S</kbd> for rolling stoppies.</p>
                  <p><strong>Flow:</strong> Smoothly carve berms with <kbd>A</kbd>/<kbd>D</kbd> + <kbd>←</kbd>/<kbd>→</kbd>, hold <kbd>Shift</kbd> down backsides, and pop <kbd>Space</kbd> off lips.</p>
                  `
                  }
                </div>
              </div>

              <div class="control-card">
                <h3>Multiplayer</h3>
                <div class="bind-row"><span>Host a race</span><span class="bind-key">Multiplayer → Create room</span></div>
                <div class="bind-row"><span>Join a friend</span><span class="bind-key">5-letter code or link</span></div>
                <div class="bind-row"><span>Riders per room</span><span class="bind-key">Up to 8</span></div>
                <div class="bind-row"><span>Pause in a race</span><span class="bind-key">Clock keeps running</span></div>
                <div class="riding-guide-notes">
                  <p><strong>How it works:</strong> the host picks the trail and starts; everyone lines up, counts down together and races to the bottom. Riders pass straight through each other.</p>
                  <p><strong>Live standings</strong> sit top-left while you ride. Once someone finishes, the race closes after a short countdown and the results table shows times, gaps and scores.</p>
                  <p><strong>Pause</strong> to retire to the lobby or leave the room. Joined mid-race? You watch the standings and ride the next one.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private buildSettingsModalHtml(fromPause: boolean): string {
    const s = this.engine.profile.settings;
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(620px,95vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">PREFERENCES</div>
              <h2>Settings</h2>
            </div>
            <button class="btn lime" data-action="${fromPause ? 'close-pause-settings' : 'close-sub'}">Done</button>
          </div>
          <div class="panel-body settings-list">
${levelSettingRowHtml(s)}
            <div class="setting-row">
              <div>
                <div class="setting-label">Camera Perspective</div>
                <div class="setting-sub">Helmet POV is default; press C anytime while riding</div>
              </div>
              <select id="set-camera" class="ui-select">
                <option value="first_person" ${s.cameraMode === 'first_person' ? 'selected' : ''}>Helmet POV (1st Person)</option>
                <option value="chase" ${s.cameraMode === 'chase' ? 'selected' : ''}>Trail Chase (3rd Person)</option>
                <option value="action" ${s.cameraMode === 'action' ? 'selected' : ''}>Close Action Cam</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Steering Sensitivity <span class="setting-val" id="val-sens">${s.steeringSensitivity.toFixed(2)}×</span></div>
                <div class="setting-sub">Fine-tune bar rate across keyboard, controller, and touch</div>
              </div>
              <input id="set-sens" class="ui-range" type="range" min="0.5" max="1.8" step="0.05" value="${s.steeringSensitivity}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Field of View <span class="setting-val" id="val-fov">${s.fov}°</span></div>
                <div class="setting-sub">Wider FOV heightens downhill speed sensation</div>
              </div>
              <input id="set-fov" class="ui-range" type="range" min="65" max="95" step="1" value="${s.fov}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Audio Volume <span class="setting-val" id="val-vol">${Math.round(s.volume * 100)}%</span></div>
                <div class="setting-sub">Freehub buzz, surface tyres, cowbells &amp; ambience</div>
              </div>
              <input id="set-vol" class="ui-range" type="range" min="0" max="1" step="0.05" value="${s.volume}" />
            </div>
${musicSettingRowHtml(s)}

            <div class="setting-row">
              <div>
                <div class="setting-label">On-Screen Touch Controls</div>
                <div class="setting-sub">Virtual thumbstick and right-hand action pad</div>
              </div>
              <select id="set-touch" class="ui-select">
                <option value="auto" ${s.touchControls === 'auto' ? 'selected' : ''}>Auto (Touch Devices)</option>
                <option value="on" ${s.touchControls === 'on' ? 'selected' : ''}>Always On</option>
                <option value="off" ${s.touchControls === 'off' ? 'selected' : ''}>Off</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Speed Units</div>
                <div class="setting-sub">Telemetry display units</div>
              </div>
              <select id="set-units" class="ui-select">
                <option value="kmh" ${s.units === 'kmh' ? 'selected' : ''}>KM/H</option>
                <option value="mph" ${s.units === 'mph' ? 'selected' : ''}>MPH</option>
              </select>
            </div>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Ghost Rider</div>
                <div class="setting-sub">Race a translucent replay of your personal best on each trail</div>
              </div>
              <span class="ui-switch"><input id="set-ghost" type="checkbox" ${s.ghost ? 'checked' : ''} /><i></i></span>
            </label>
${this.boards.settingsRowHtml()}

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Cinematic Post-FX</div>
                <div class="setting-sub">Subtle bloom, colour grade, and high-speed peripheral motion</div>
              </div>
              <span class="ui-switch"><input id="set-postfx" type="checkbox" ${s.postFx ? 'checked' : ''} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Dynamic Shadows</div>
                <div class="setting-sub">Real-time sun shadows from trees, riders, and terrain</div>
              </div>
              <span class="ui-switch"><input id="set-shadows" type="checkbox" ${s.shadows ? 'checked' : ''} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">In-Ride Coaching Hints</div>
                <div class="setting-sub">Show contextual trail &amp; trick hints at bottom of HUD</div>
              </div>
              <span class="ui-switch"><input id="set-hints" type="checkbox" ${s.showKeyHints ? 'checked' : ''} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Course Map</div>
                <div class="setting-sub">Small map of the trail in the corner while riding (M)</div>
              </div>
              <span class="ui-switch"><input id="set-map" type="checkbox" ${s.miniMap !== false ? 'checked' : ''} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Tilt Steering (Mobile)</div>
                <div class="setting-sub">Steer by tilting phone in landscape; auto-calibrates each run</div>
              </div>
              <span class="ui-switch"><input id="set-tilt" type="checkbox" ${s.tiltSteering ? 'checked' : ''} /><i></i></span>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  private bindMenuEvents(): void {
    this.root.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = (el as HTMLElement).dataset.action;
        if (act === 'open-zones') {
          this.menuSub = 'zones';
          this.render();
        } else if (act === 'open-garage') {
          this.engine.openGarage();
        } else if (act === 'open-replays') {
          this.menuSub = 'replays';
          this.render();
        } else if (act === 'open-controls') {
          this.menuSub = 'controls';
          this.render();
        } else if (act === 'open-settings') {
          this.menuSub = 'settings';
          this.render();
        } else if (act === 'close-sub') {
          this.menuSub = 'home';
          this.render();
        } else if (act === 'open-mp') {
          this.menuSub = 'home';
          this.mp.openDialog();
          this.render();
        } else if (act === 'intro-cancel') {
          this.mp.cancelIntro();
          this.menuSub = 'home';
          this.render();
        }
      });
    });

    this.root.querySelectorAll('[data-start-zone]').forEach((el) => {
      el.addEventListener('click', () => {
        const z = (el as HTMLElement).dataset.startZone as ZoneId;
        // Never drop out of a room into a solo run by accident.
        if (this.engine.net.state.status !== 'idle') {
          this.menuSub = 'home';
          this.render();
          return;
        }
        if (!this.engine.profile.seenIntro) {
          this.pendingZone = z;
          this.menuSub = 'intro';
          this.render();
          return;
        }
        this.engine.startZone(z);
      });
    });

    const quickTilt = this.root.querySelector('#quick-tilt-toggle') as HTMLInputElement | null;
    if (quickTilt) {
      quickTilt.addEventListener('change', () => {
        this.engine.profile.settings.tiltSteering = quickTilt.checked;
        this.engine.applySettings();
      });
    }

    this.root.querySelectorAll('[data-watch-replay]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.watchReplay;
        const rep = this.engine.replays.find((r) => r.id === id);
        if (rep) this.engine.startReplay(rep);
      });
    });

    this.root.querySelectorAll('[data-delete-replay]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.deleteReplay!;
        this.engine.removeReplay(id);
        this.render();
      });
    });

    this.root.querySelector('[data-action="intro-go"]')?.addEventListener('click', () => {
      if (this.mp.introPending()) {
        this.menuSub = 'home';
        this.mp.runIntroAction(this.root);
        this.render();
        return;
      }
      if (this.engine.net.state.status !== 'idle') {
        this.menuSub = 'home';
        this.render();
        return;
      }
      this.engine.profile.seenIntro = true;
      saveProfile(this.engine.profile);
      this.engine.startZone(this.pendingZone ?? 'honey_run');
    });

    this.ghostShare.bind(this.root);
    this.trails.bind(this.root);
    this.conditions.bind(this.root);
    this.levels.bind(this.root);
    this.bindSettingsControls();
    bindInstall(this.root);
    if (this.menuSub === 'zones') this.boards.onTrailList();
  }

  private bindSettingsControls(): void {
    const s = this.engine.profile.settings;
    const camSel = this.root.querySelector('#set-camera') as HTMLSelectElement | null;
    const sens = this.root.querySelector('#set-sens') as HTMLInputElement | null;
    const tilt = this.root.querySelector('#set-tilt') as HTMLInputElement | null;
    const touch = this.root.querySelector('#set-touch') as HTMLSelectElement | null;
    const fov = this.root.querySelector('#set-fov') as HTMLInputElement | null;
    const shadows = this.root.querySelector('#set-shadows') as HTMLInputElement | null;
    const vol = this.root.querySelector('#set-vol') as HTMLInputElement | null;
    const units = this.root.querySelector('#set-units') as HTMLSelectElement | null;
    const hints = this.root.querySelector('#set-hints') as HTMLInputElement | null;

    if (camSel) {
      camSel.addEventListener('change', () => {
        s.cameraMode = camSel.value as typeof s.cameraMode;
        this.engine.applySettings();
      });
    }
    if (sens) {
      const lbl = this.root.querySelector('#val-sens');
      sens.addEventListener('input', () => {
        s.steeringSensitivity = parseFloat(sens.value);
        if (lbl) lbl.textContent = `${s.steeringSensitivity.toFixed(2)}×`;
        this.engine.applySettings();
      });
    }
    if (tilt) {
      tilt.addEventListener('change', () => {
        s.tiltSteering = tilt.checked;
        this.engine.applySettings();
      });
    }
    if (touch) {
      touch.addEventListener('change', () => {
        s.touchControls = touch.value as typeof s.touchControls;
        this.engine.applySettings();
      });
    }
    if (fov) {
      const lbl = this.root.querySelector('#val-fov');
      fov.addEventListener('input', () => {
        s.fov = parseInt(fov.value, 10);
        if (lbl) lbl.textContent = `${s.fov}°`;
        this.engine.applySettings();
      });
    }
    const ghost = this.root.querySelector<HTMLInputElement>('#set-ghost');
    if (ghost) {
      ghost.addEventListener('change', () => {
        s.ghost = ghost.checked;
        this.engine.applySettings();
      });
    }
    const postfx = this.root.querySelector<HTMLInputElement>('#set-postfx');
    if (postfx) {
      postfx.addEventListener('change', () => {
        s.postFx = postfx.checked;
        this.engine.applySettings();
      });
    }
    if (shadows) {
      shadows.addEventListener('change', () => {
        s.shadows = shadows.checked;
        this.engine.applySettings();
      });
    }
    if (vol) {
      const lbl = this.root.querySelector('#val-vol');
      vol.addEventListener('input', () => {
        s.volume = parseFloat(vol.value);
        if (lbl) lbl.textContent = `${Math.round(s.volume * 100)}%`;
        this.engine.applySettings();
      });
    }
    bindMusicSetting(this.root, this.engine);
    bindLevelSetting(this.root, this.engine);
    if (units) {
      units.addEventListener('change', () => {
        s.units = units.value as typeof s.units;
        this.engine.applySettings();
      });
    }
    if (hints) {
      hints.addEventListener('change', () => {
        s.showKeyHints = hints.checked;
        this.engine.applySettings();
      });
    }
    const map = this.root.querySelector<HTMLInputElement>('#set-map');
    if (map) {
      map.addEventListener('change', () => {
        s.miniMap = map.checked;
        this.engine.applySettings();
      });
    }
    this.boards.bindSettings(this.root);
  }

  // ==================== MY GARAGE (INTERACTIVE 3D!) ====================
  private renderGarage(): void {
    const profile = this.engine.profile;
    const bike = getBikeById(profile.selectedBikeId);
    const upg = getBikeUpgrades(profile, bike.id);
    const eff = getEffectiveBikeSpec(bike, upg);
    const liv = getBikeLivery(profile, bike.id);

    let tabBody = '';
    if (this.garageTab === 'bikes') {
      tabBody = BIKES.map((b) => {
        const owned = profile.unlockedBikes.includes(b.id);
        const selected = profile.selectedBikeId === b.id;
        return `
          <div class="bike-item ${selected ? 'selected' : ''}" data-select-bike="${b.id}">
            <div class="bike-item-head">
              <div>
                <div class="bike-item-name">${b.name}</div>
                <div class="bike-item-cat">${b.category}</div>
              </div>
              ${
                owned
                  ? selected
                    ? `<span class="status-tag ok">Equipped</span>`
                    : `<span class="status-tag">Owned</span>`
                  : `<button class="btn accent btn-sm" data-buy-bike="${b.id}" ${profile.mudCoins < b.cost ? 'disabled' : ''}>Buy · ${b.cost.toLocaleString()}</button>`
              }
            </div>
            <p class="bike-item-desc">${b.description}</p>
          </div>
        `;
      }).join('');
    } else if (this.garageTab === 'upgrades') {
      const parts: { key: keyof typeof upg; name: string; desc: string }[] = [
        { key: 'fork', name: 'Suspension Fork', desc: 'More pop, air agility & Kashima stanchions at Lv.3' },
        { key: 'shock', name: 'Rear Shock', desc: 'Plush drop landings & higher high-speed stability' },
        { key: 'tires', name: 'Knobby Mud Tyres', desc: 'Extra cornering grip, drive & rolling speed' },
        { key: 'brakes', name: '4-Piston Disc Brakes', desc: 'Stronger modulation & stoppie control' },
      ];

      tabBody =
        parts
          .map((p) => {
            const lvl = upg[p.key];
            const nextCost = UPGRADE_COSTS[lvl + 1];
            const pips = [1, 2, 3].map((i) => `<i class="lvl-pip${i <= lvl ? ' on' : ''}"></i>`).join('');
            return `
              <div class="upgrade-row">
                <div>
                  <div class="upgrade-title-row">
                    <span class="upgrade-name">${p.name}</span>
                    <span class="lvl-pips" title="Level ${lvl}/3">${pips}</span>
                  </div>
                  <div class="upgrade-desc">${p.desc}</div>
                </div>
                ${
                  lvl >= 3
                    ? `<span class="status-tag gold">Maxed</span>`
                    : `<button class="btn accent btn-sm" data-upgrade-part="${p.key}" ${profile.mudCoins < nextCost ? 'disabled' : ''}>${nextCost} CR</button>`
                }
              </div>
            `;
          })
          .join('') +
        `
          <div class="specs-card">
            <div class="specs-card-title">Performance Profile</div>
            ${this.statBarHtml('Speed', Math.min(100, Math.round((eff.maxSpeed / 18) * 100)))}
            ${this.statBarHtml('Bunny Pop', Math.min(100, Math.round((eff.hopPower / 10.5) * 100)))}
            ${this.statBarHtml('Trail Grip', Math.min(100, Math.round((eff.grip / 1.75) * 100)))}
            ${this.statBarHtml('Stability', Math.min(100, Math.round((eff.stability / 1.85) * 100)))}
            ${this.statBarHtml('Agility', Math.min(100, Math.round((eff.agility / 1.6) * 100)))}
          </div>
        `;
    } else {
      const patterns: LiveryPattern[] = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
      tabBody = `
        <div class="livery-section">
          <div class="livery-heading">Custom Paint &amp; Hardware</div>
          <div class="swatch-grid">
            <label class="color-field"><span>Frame</span><input type="color" id="liv-primary" value="${liv.primaryColor}" /></label>
            <label class="color-field"><span>Accents</span><input type="color" id="liv-accent" value="${liv.accentColor}" /></label>
            <label class="color-field"><span>Fork Lowers</span><input type="color" id="liv-fork" value="${liv.forkColor}" /></label>
            <label class="color-field"><span>Rims</span><input type="color" id="liv-rim" value="${liv.rimColor}" /></label>
          </div>
        </div>
        <div class="livery-section">
          <div class="livery-heading">Frame Pattern</div>
          <div class="pattern-pills">
            ${patterns
              .map(
                (pat) =>
                  `<button class="pill-btn ${liv.pattern === pat ? 'active' : ''}" data-pattern="${pat}">${pat}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="livery-section">
          <div class="livery-heading">Factory Presets</div>
          <div class="pattern-pills">
            ${LIVERY_PRESETS.map(
              (pr, i) => `<button class="pill-btn" data-preset="${i}"><i class="preset-dot" style="background:${pr.livery.primaryColor};border-color:${pr.livery.accentColor}"></i>${pr.name}</button>`
            ).join('')}
          </div>
        </div>
      `;
    }

    this.root.innerHTML = `
      <div class="garage-shell">
        <div class="garage-left-hint">
          <div class="garage-badge">
            <button class="btn ghost-close" data-garage-back>← Menu</button>
            <div class="garage-badge-meta">
              <div class="garage-badge-title">${bike.name}</div>
              <div class="garage-badge-sub">${bike.category} · Drag bike to orbit 360°</div>
            </div>
          </div>
          <div class="coin-pill pointer-auto">
            <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
            <span>${profile.mudCoins.toLocaleString()}</span>
            <small>CR</small>
          </div>
        </div>

        <aside class="garage-sidebar">
          <div class="garage-tabs-wrap">
            <div class="garage-tabs">
              <button class="garage-tab ${this.garageTab === 'bikes' ? 'active' : ''}" data-gtab="bikes">Bikes</button>
              <button class="garage-tab ${this.garageTab === 'upgrades' ? 'active' : ''}" data-gtab="upgrades">Upgrades</button>
              <button class="garage-tab ${this.garageTab === 'livery' ? 'active' : ''}" data-gtab="livery">Livery</button>
            </div>
          </div>
          <div class="garage-content">${tabBody}</div>
          <div class="garage-footer">
            <div class="garage-selected-lbl">Equipped <strong>${bike.name}</strong></div>
            <button class="btn lime" data-garage-ride>Ride →</button>
          </div>
        </aside>
      </div>
    `;

    this.bindGarageEvents();
  }

  private statBarHtml(label: string, val: number): string {
    return `
      <div class="stat-row" style="margin-bottom:5px">
        <span style="color:var(--text-dim)">${label}</span>
        <div class="progress-track"><div class="progress-fill" style="width:${val}%"></div></div>
        <span style="text-align:right;font-weight:700">${val}</span>
      </div>
    `;
  }

  private bindGarageEvents(): void {
    const profile = this.engine.profile;

    this.root.querySelector('[data-garage-back]')?.addEventListener('click', () => {
      this.engine.openMenu();
    });
    this.root.querySelector('[data-garage-ride]')?.addEventListener('click', () => {
      this.engine.openMenu();
      this.menuSub = 'zones';
      this.render();
    });

    this.root.querySelectorAll('[data-gtab]').forEach((el) => {
      el.addEventListener('click', () => {
        this.garageTab = (el as HTMLElement).dataset.gtab as GarageTab;
        this.renderGarage();
      });
    });

    this.root.querySelectorAll('[data-select-bike]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('[data-buy-bike]')) return;
        const id = (el as HTMLElement).dataset.selectBike!;
        if (profile.unlockedBikes.includes(id)) {
          profile.selectedBikeId = id;
          saveProfile(profile);
          this.engine.refreshBikeAppearance();
          this.renderGarage();
        }
      });
    });

    this.root.querySelectorAll('[data-buy-bike]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.buyBike!;
        const b = getBikeById(id);
        if (profile.mudCoins >= b.cost && !profile.unlockedBikes.includes(id)) {
          profile.mudCoins -= b.cost;
          profile.unlockedBikes.push(id);
          profile.selectedBikeId = id;
          saveProfile(profile);
          this.engine.sound.playChallengeComplete();
          this.engine.refreshBikeAppearance();
          this.renderGarage();
        }
      });
    });

    this.root.querySelectorAll('[data-upgrade-part]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = (el as HTMLElement).dataset.upgradePart as 'fork' | 'shock' | 'tires' | 'brakes';
        const upg = getBikeUpgrades(profile, profile.selectedBikeId);
        const cost = UPGRADE_COSTS[upg[key] + 1];
        if (cost && profile.mudCoins >= cost) {
          profile.mudCoins -= cost;
          upg[key] += 1;
          profile.upgrades[profile.selectedBikeId] = { ...upg };
          saveProfile(profile);
          this.engine.sound.playCheckpoint();
          this.engine.refreshBikeAppearance();
          this.renderGarage();
        }
      });
    });

    const updateLiv = (patch: Partial<ReturnType<typeof getBikeLivery>>) => {
      const cur = getBikeLivery(profile, profile.selectedBikeId);
      profile.liveries[profile.selectedBikeId] = { ...cur, ...patch };
      saveProfile(profile);
      this.engine.refreshBikeAppearance();
    };

    const pIn = this.root.querySelector('#liv-primary') as HTMLInputElement | null;
    const aIn = this.root.querySelector('#liv-accent') as HTMLInputElement | null;
    const fIn = this.root.querySelector('#liv-fork') as HTMLInputElement | null;
    const rIn = this.root.querySelector('#liv-rim') as HTMLInputElement | null;
    pIn?.addEventListener('input', () => updateLiv({ primaryColor: pIn.value }));
    aIn?.addEventListener('input', () => updateLiv({ accentColor: aIn.value }));
    fIn?.addEventListener('input', () => updateLiv({ forkColor: fIn.value }));
    rIn?.addEventListener('input', () => updateLiv({ rimColor: rIn.value }));

    this.root.querySelectorAll('[data-pattern]').forEach((el) => {
      el.addEventListener('click', () => {
        updateLiv({ pattern: (el as HTMLElement).dataset.pattern as LiveryPattern });
        this.renderGarage();
      });
    });

    this.root.querySelectorAll('[data-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = parseInt((el as HTMLElement).dataset.preset!, 10);
        const pr = LIVERY_PRESETS[idx];
        if (pr) {
          profile.liveries[profile.selectedBikeId] = { ...pr.livery };
          saveProfile(profile);
          this.engine.refreshBikeAppearance();
          this.renderGarage();
        }
      });
    });
  }

  // ==================== IN-RIDE HUD + PAUSE + FINISH ====================
  private renderRidingShell(): void {
    const meta = getZoneMeta(this.engine.currentZoneId);
    const settings = this.engine.profile.settings;
    const world = this.engine.world;
    const showTouch = this.touchActive();
    this.touchHud = showTouch;
    const inRace = this.mp.inRoom();
    const raceDone = inRace && this.mp.localFinished();

    let overlayHtml = '';
    if (this.finishModalData) {
      overlayHtml = this.buildFinishModalHtml();
    } else if (this.engine.paused) {
      overlayHtml = this.showPauseSettings ? this.buildSettingsModalHtml(true) : inRace ? this.mp.pauseHtml() + this.capture.raceNoteHtml() : this.buildPauseModalHtml();
    }

    const finishS = world ? world.checkpoints[world.checkpoints.length - 1].s : 1;
    const ticks = world
      ? world.checkpoints
          .filter((c) => !c.isFinish)
          .map((c) => `<i class="h2-tick" style="left:${((c.s / finishS) * 100).toFixed(1)}%"></i>`)
          .join('')
      : '';
    const { best, medal } = bestAt(this.engine.profile, this.engine.currentZoneId, this.engine.difficulty); // the run's rider level
    const next = medal === 'gold' ? null : medal === 'silver' ? 'gold' : medal === 'bronze' ? 'silver' : 'bronze';
    const lvMedals = medalTimesAt(this.engine.currentZoneId, this.engine.difficulty);
    const targetHtml = !this.engine.conditionHome ? this.conditions.hudTargetHtml() :
      (next ? `<span class="h2-medal ${next}"></span>${next.toUpperCase()} ${formatTime(lvMedals[next])}` : `<span class="h2-medal gold"></span>GOLD`) +
      (best !== undefined ? `<span class="h2-sep">·</span>BEST ${formatTime(best)}` : '');
    const showMap = settings.miniMap !== false && !!world;
    const camLabel = (): string => (settings.cameraMode === 'first_person' ? 'HELMET' : settings.cameraMode === 'chase' ? 'CHASE' : 'LOW');

    this.root.innerHTML = `
      <div class="h2-root${showTouch ? ' touch-on' : ''}${inRace ? ' mp-race' : ''}${showMap ? ' has-map' : ''}">
        <div class="h2-top">
          <div class="h2-left pointer-auto" id="h2-tasks-toggle">
            <div class="h2-zone" style="--zone:${meta.accent}">
              <span>${meta.name}</span>${this.levels.hudTagHtml()}
              <span class="h2-count" id="h2-taskcount"></span>
            </div>
            ${meta.cargoTagCount > 0 ? `<div class="h2-bells">COWBELLS <strong id="h2-bells"></strong></div>` : ''}
            <div id="h2-tasks" style="display:${this.challengesExpanded ? 'block' : 'none'}"></div>
          </div>

          <div class="h2-center">
            <div class="h2-timer"><span id="h2-time">0:00.00</span><span class="h2-delta" id="h2-delta"></span></div>
            <div class="h2-progress">
              <div class="h2-progress-fill" id="h2-prog"></div>
              ${ticks}
              ${this.mp.progressMarkersHtml()}
              <div class="h2-progress-dot" id="h2-dot"></div>
            </div>
            <div class="h2-target">${inRace ? this.mp.targetHtml() : targetHtml}</div>
            ${inRace ? '' : this.ghostShare.hudHtml()}
            <div class="h2-feed" id="h2-feed"></div>
          </div>

          <div class="h2-right pointer-auto">
            <button class="h2-btn" id="h2-cam" title="Switch camera (C)">${camLabel()}</button>
            <button class="h2-btn" id="h2-rewind" title="Rewind (R)">↺</button>
            <button class="h2-btn" id="h2-pause" title="Pause (Esc)">❚❚</button>
          </div>
        </div>

        <div class="h2-banner" id="h2-banner"></div>
        ${showMap ? this.miniMap.html() : ''}

        <div class="h2-bottom">
          <div class="h2-score">
            <div class="h2-score-num" id="h2-score">0</div>
            <div class="h2-lbl">SCORE</div>
            <div class="h2-combo" id="h2-combo"></div>
          </div>

          <div class="h2-mid">
            <div class="h2-balance" id="h2-balance">
              <div class="h2-balance-lbl" id="h2-ballbl"></div>
              <div class="h2-balance-track"><div class="h2-balance-needle" id="h2-needle"></div></div>
            </div>
            <div class="h2-hint" id="h2-hint"></div>
          </div>

          <div class="h2-speed">
            <div class="h2-hop" id="h2-hop"><i id="h2-hopfill"></i></div>
            <div class="h2-speed-num" id="h2-kmh">0</div>
            <div class="h2-lbl" id="h2-unit">${settings.units === 'mph' ? 'MPH' : 'KM/H'}</div>
            <div class="h2-surface" id="h2-surface"></div>
          </div>
        </div>
      </div>
      ${showTouch && !this.engine.paused && !this.finishModalData && !raceDone ? this.buildTouchControlsHtml() : ''}
      ${overlayHtml}
      ${this.mp.ridingLayerHtml()}
    `;

    const q = (sel: string) => this.root.querySelector<HTMLElement>(sel) ?? undefined;
    this.hudRefs = {
      timer: q('#h2-time'),
      delta: q('#h2-delta'),
      prog: q('#h2-prog'),
      dot: q('#h2-dot'),
      score: q('#h2-score'),
      combo: q('#h2-combo'),
      tags: q('#h2-bells'),
      taskCount: q('#h2-taskcount'),
      speedNum: q('#h2-kmh'),
      surface: q('#h2-surface'),
      balance: q('#h2-balance'),
      balanceLbl: q('#h2-ballbl'),
      needle: q('#h2-needle'),
      hop: q('#h2-hop'),
      hopFill: q('#h2-hopfill'),
      feed: q('#h2-feed'),
      tasks: q('#h2-tasks'),
      banner: q('#h2-banner'),
      hint: q('#h2-hint'),
      camBtn: q('#h2-cam'),
    };
    this.hudCache = {};

    this.root.querySelector('#h2-cam')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.cycleCamera();
      if (this.hudRefs.camBtn) this.hudRefs.camBtn.textContent = camLabel();
    });
    this.root.querySelector('#h2-rewind')?.addEventListener('click', () => this.engine.respawnAtCheckpoint());
    this.root.querySelector('#h2-pause')?.addEventListener('click', () => this.engine.togglePause(true));
    this.root.querySelector('#h2-tasks-toggle')?.addEventListener('click', () => {
      this.challengesExpanded = !this.challengesExpanded;
      if (this.hudRefs.tasks) this.hudRefs.tasks.style.display = this.challengesExpanded ? 'block' : 'none';
    });

    if (showTouch && !this.engine.paused && !this.finishModalData && !raceDone) this.bindTouchControls();
    this.bindPauseAndFinishEvents();
    this.ghostShare.bind(this.root);
    this.miniMap.bind(this.root, this.root, meta.accent);
    this.mp.bindRiding(this.root);
  }

  /** Only touch the DOM when a value actually changed. */
  private setText(key: string, el: HTMLElement | undefined, value: string): void {
    if (!el || this.hudCache[key] === value) return;
    this.hudCache[key] = value;
    el.textContent = value;
  }

  private setHtml(key: string, el: HTMLElement | undefined, value: string): void {
    if (!el || this.hudCache[key] === value) return;
    this.hudCache[key] = value;
    el.innerHTML = value;
  }

  private patchRidingHud(): void {
    const e = this.engine;
    const s = e.physics.state;
    const rs = e.runStats;
    const settings = e.profile.settings;
    const meta = getZoneMeta(e.currentZoneId);
    const r = this.hudRefs;

    this.setText('time', r.timer, formatTime(rs.elapsedTime));
    this.ghostShare.patchHud(this.root);
    if (r.timer) r.timer.classList.toggle('idle', !e.runStarted);

    // Split vs personal best.
    let deltaTxt = '';
    let deltaCls = '';
    // Splits against your own best mean nothing in a race against other riders.
    if (e.splitDelta && e.net.state.status !== 'in_room') {
      if (e.splitDelta.value === null) {
        deltaTxt = e.splitDelta.label;
      } else {
        deltaTxt = `${e.splitDelta.value <= 0 ? '−' : '+'}${Math.abs(e.splitDelta.value).toFixed(2)}`;
        deltaCls = e.splitDelta.value <= 0 ? 'ahead' : 'behind';
      }
    }
    this.setText('delta', r.delta, deltaTxt);
    if (r.delta && this.hudCache.deltaCls !== deltaCls) {
      this.hudCache.deltaCls = deltaCls;
      r.delta.className = `h2-delta ${deltaCls}`;
    }

    // Trail progress.
    const world = e.world;
    if (world && r.prog && r.dot) {
      const finishS = world.checkpoints[world.checkpoints.length - 1].s;
      const p = Math.max(0, Math.min(1, (s.trailS >= 0 ? s.trailS : 0) / finishS));
      if (s.trailS >= 0) {
        r.prog.style.width = `${(p * 100).toFixed(1)}%`;
        r.dot.style.left = `${(p * 100).toFixed(1)}%`;
      }
    }
    if (world && settings.miniMap !== false) {
      const dots: MapDot[] = [];
      if (e.net.state.status === 'in_room') {
        dots.push(...this.mp.mapRiders());
      } else {
        const ghost = e.ghostMapPos();
        if (ghost) dots.push({ ...ghost, color: '#cfeaff', ring: true });
        const rival = this.ghostShare.race.ghostPos();
        if (rival) dots.push({ ...rival, color: '#ffa23a' });
      }
      const finishS = world.checkpoints[world.checkpoints.length - 1].s;
      // Off the trail the ridden part stays where it was; past the line it is the whole trail.
      const mapS = e.runStats.finished ? finishS : s.trailS >= 0 ? s.trailS : this.mapLastS;
      this.mapLastS = mapS;
      this.miniMap.update(world.trail, finishS, { x: s.x, z: s.z, yaw: s.yaw, s: mapS }, dots);
    }

    this.setText('score', r.score, Math.round(rs.score).toLocaleString());
    this.setText(
      'combo',
      r.combo,
      rs.comboCount > 0 && rs.comboScore > 0 ? `${rs.comboTricks.slice(-3).join(' + ')}  ${rs.comboScore} ×${rs.comboCount}` : ''
    );

    const doneMap = e.profile.completedChallenges;
    const doneCount = meta.challenges.filter((c) => doneMap[c.id]).length;
    this.setText('taskCount', r.taskCount, `${doneCount}/${meta.challenges.length}`);
    if (r.tags && world) {
      const found = world.cargoTags.filter((t) => e.profile.collectedTags[t.id]).length;
      this.setText('tags', r.tags, `${found}/${world.cargoTags.length}`);
    }
    if (this.challengesExpanded) {
      const open = meta.challenges.filter((c) => !doneMap[c.id]).slice(0, 3);
      this.setHtml(
        'tasks',
        r.tasks,
        open.length
          ? open.map((c) => `<div class="h2-task"><b>${c.title}</b><span>${this.touchHud ? this.touchTask(c.description) : c.description}</span></div>`).join('')
          : `<div class="h2-task done"><b>All tasks complete</b><span>Chase the gold medal time.</span></div>`
      );
    }

    // Speed.
    const kmh = Math.abs(s.speed) * 3.6;
    this.setText('kmh', r.speedNum, String(Math.round(settings.units === 'mph' ? kmh * 0.621371 : kmh)));
    this.setText('surface', r.surface, s.crashed ? '' : s.grounded ? (s.onTrail ? s.surface.toUpperCase() : 'OFF TRAIL') : 'AIR');

    // Hop charge.
    if (r.hop && r.hopFill) {
      const show = s.hopCharge > 0.04 && s.grounded;
      if (this.hudCache.hopShow !== String(show)) {
        this.hudCache.hopShow = String(show);
        r.hop.classList.toggle('on', show);
      }
      if (show) r.hopFill.style.height = `${Math.round(s.hopCharge * 100)}%`;
    }

    // Balance meter for manuals and stoppies.
    if (r.balance && r.needle) {
      const manual = s.pivotMode === 'rear' && s.grounded && s.balance > 0.12;
      const stoppie = s.pivotMode === 'front' && s.grounded && s.balance < -0.12;
      const show = (manual || stoppie) && !s.crashed;
      if (this.hudCache.balShow !== String(show)) {
        this.hudCache.balShow = String(show);
        r.balance.classList.toggle('on', show);
      }
      if (show) {
        const pos = manual ? Math.min(1, s.balance / 2.5) : Math.min(1, -s.balance / 2.3);
        r.needle.style.left = `${(pos * 100).toFixed(1)}%`;
        const danger = pos > 0.72;
        if (this.hudCache.balDanger !== String(danger)) {
          this.hudCache.balDanger = String(danger);
          r.balance.classList.toggle('danger', danger);
        }
        this.setText('balLbl', r.balanceLbl, manual ? `MANUAL ${s.manualTime.toFixed(1)}s` : `STOPPIE ${s.stoppieTime.toFixed(1)}s`);
      }
    }

    // Trick feed + toasts.
    if (r.feed) {
      let html = '';
      for (const pop of e.trickPopups) {
        html += `<div class="h2-pop" style="--c:${pop.color};opacity:${Math.min(1, pop.timeLeft * 2).toFixed(2)}">${pop.text}${pop.points > 0 ? `<b>+${pop.points}</b>` : ''}</div>`;
      }
      for (const toast of e.toasts) {
        html += `<div class="h2-toast" style="--c:${toast.accent}"><b>${toast.title}</b><span>${toast.subtitle}</span></div>`;
      }
      this.setHtml('feed', r.feed, html);
    }

    // Banner: crash reason / wrong way / start prompt.
    let banner = '';
    let bannerCls = '';
    if (s.crashed) {
      banner = `${s.crashReason}<small>${this.touchHud ? 'Tap ↺ to rewind' : 'R to rewind'}</small>`;
      bannerCls = 'crash';
    } else if (e.wrongWay) {
      banner = 'WRONG WAY';
      bannerCls = 'crash';
    } else if (e.stuck.hint) {
      // Stuck rule (src/engine/StuckWatch.ts): the rewind key, then the automatic rewind countdown.
      const auto = e.stuck.rewindIn !== null ? ` · back up the trail in ${Math.ceil(e.stuck.rewindIn)}` : '';
      banner = `STUCK?<small>${this.touchHud ? 'Tap ↺ to rewind' : 'R to rewind'}${auto}</small>`;
    }
    this.setHtml('banner', r.banner, banner);
    if (r.banner && this.hudCache.bannerCls !== bannerCls) {
      this.hudCache.bannerCls = bannerCls;
      r.banner.className = `h2-banner ${bannerCls} ${banner ? 'on' : ''}`;
    } else if (r.banner) {
      r.banner.classList.toggle('on', Boolean(banner));
    }

    this.setHtml('hint', r.hint, settings.showKeyHints ? (this.touchHud ? this.touchHint(e.hint) : e.hint) : '');
  }

  private buildPauseModalHtml(): string {
    const meta = getZoneMeta(this.engine.currentZoneId);
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window pause-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">${meta.name.toUpperCase()}${this.levels.pauseSuffix()}</div>
              <h2>Paused</h2>
            </div>
            <button class="btn lime" data-pause-act="resume">Resume →</button>
          </div>
          <div class="panel-body pause-body">
            <div class="pause-actions-col">
              <button class="btn accent" data-pause-act="restart">Restart Run</button>
              ${this.tutorialUi.pauseHtml()}
              <button class="btn" data-pause-act="checkpoint">Rewind a Few Seconds</button>
              <button class="btn" data-pause-act="camera">Switch Camera</button>
              <button class="btn" data-pause-act="save-replay">Save Replay Clip</button>
              ${this.capture.pauseHtml()}
              <button class="btn" data-pause-act="settings">Settings</button>
              <button class="btn danger" data-pause-act="menu">Exit to Menu</button>
            </div>
            ${this.buildTrickListHtml()}
          </div>
        </div>
      </div>
    `;
  }

  /** Compact trick reference for the pause menu, worded for whatever the player is holding. */
  private buildTrickListHtml(): string {
    const touch = this.touchActive();
    const tricks: [string, string, string][] = [
      ['Whip', 'Lean ← or → off the lip, let go at the top', 'Stick ◄ ► off the lip, let go at the top'],
      ['Manual', '↓ on the ground, feather balance', 'Stick ▼ on the ground'],
      ['Stoppie', '↑ + S on the ground', 'Stick ▲ + BRAKE'],
      ['Barspin', 'F in the air', 'Tap SPIN in the air'],
      ['Tabletop', 'Hold G in the air', 'Hold TABLE in the air'],
      ['No-Hander', 'Hold H in the air', 'Hold HANDS in the air'],
      ['360 Spin', 'A + ← or D + → in the air', 'Stick hard ◄ or ► in the air'],
      ['Backflip', 'Hold ↓ off a big jump', 'Stick ▼ off a big jump'],
      ['Frontflip', 'Hold ↑ off a big jump', 'Stick ▲ off a big jump'],
    ];
    return `
      <div class="trick-list">
        <div class="trick-list-title">Trick Guide</div>
        ${tricks.map(([name, kb, tch]) => `<div class="trick-row"><b>${name}</b><span>${touch ? tch : kb}</span></div>`).join('')}
      </div>`;
  }

  private buildFinishModalHtml(): string {
    const data = this.finishModalData!;
    const st = data.stats;
    const meta = getZoneMeta(st.zoneId);
    const doneCount = meta.challenges.filter((c) => this.engine.profile.completedChallenges[c.id]).length;
    const curIdx = ZONES.findIndex((z) => z.id === st.zoneId);
    const nextZone = this.trails.nextZoneAfter(st.zoneId) ?? ZONES[(curIdx + 1) % ZONES.length];
    const offCond = this.conditions.offHome(st.zoneId); // another condition: its own record, no medal
    const finLevel = st.zoneId === this.engine.currentZoneId ? this.engine.difficulty : 'easy'; // medals at the rider level ridden
    const medal = offCond ? null : this.engine.getMedalFor(st.zoneId, st.finishTime, finLevel);
    const medalName = medal ? `${medal.charAt(0).toUpperCase() + medal.slice(1)} Medal` : 'Run Complete';
    const finMedals = medalTimesAt(st.zoneId, finLevel);
    const row = (m: MedalName): string =>
      `<div class="fin-target ${st.finishTime <= finMedals[m] ? 'hit' : ''}"><span class="h2-medal ${m}"></span><span>${m}</span><strong>${formatTime(finMedals[m])}</strong></div>`;

    const trickCounts: [number, string, string][] = [
      [st.backflips, 'backflip', 'backflips'],
      [st.frontflips, 'frontflip', 'frontflips'],
      [st.spins, 'spin', 'spins'],
      [st.noHanders, 'no-hander', 'no-handers'],
      [st.barspins, 'barspin', 'barspins'],
      [st.tabletops, 'tabletop', 'tabletops'],
      [st.whips, 'whip', 'whips'],
    ];
    const trickLine = trickCounts
      .filter(([n]) => n > 0)
      .map(([n, one, many]) => `<span class="fin-trick-chip"><b>${n}</b> ${n === 1 ? one : many}</span>`)
      .join('');

    const chase: MedalName | null = medal === 'gold' ? null : medal === 'silver' ? 'gold' : medal === 'bronze' ? 'silver' : 'bronze';
    const chaseHtml = chase
      ? `<span class="h2-medal ${chase}"></span><b>${Math.max(0.01, st.finishTime - finMedals[chase]).toFixed(2)}s</b> faster for ${chase}`
      : `<span class="h2-medal gold"></span>Gold time beaten — chase your personal ghost`;

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window fin fin-fit" style="width:min(580px,94vw)">
          <div class="fin-head" style="--zone:${meta.accent}">
            <div class="fin-medal ${medal ?? 'none'}">${medal ? medal.charAt(0).toUpperCase() : '✓'}</div>
            <div>
              <div class="fin-zone">${meta.name}</div>
              <div class="fin-time">${formatTime(st.finishTime)}</div>
              <div class="fin-sub">${medalName}${data.newRecord ? ' · New Personal Best' : ''}${this.levels.finishTagHtml(st)}</div>
            </div>
            <div class="coin-pill" style="margin-left:auto">
              <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
              <span>+${data.coinsEarned}</span>
              <small>CR</small>
            </div>
          </div>
          <div class="panel-body">
            ${offCond ? '' : `<div class="fin-targets">${row('gold')}${row('silver')}${row('bronze')}</div>
            <div class="fin-chase${chase ? '' : ' done'}">${chaseHtml}</div>`}
            ${this.boards.finishHtml()}
            ${this.conditions.finishHtml(st)}
            ${this.levels.nudgeHtml(st)}
            <div class="fin-grid">
              <div><span>Score</span><strong>${Math.round(st.score).toLocaleString()}</strong></div>
              <div><span>Top speed</span><strong>${this.engine.profile.settings.units === 'mph' ? `${Math.round(st.maxSpeedKmh * 0.621371)} mph` : `${Math.round(st.maxSpeedKmh)} km/h`}</strong></div>
              <div><span>Biggest air</span><strong>${st.maxAirHeight.toFixed(1)} m</strong></div>
              <div><span>Longest air</span><strong>${st.maxAirTime.toFixed(2)} s</strong></div>
              <div><span>Clean landings</span><strong>${st.cleanLandings}</strong></div>
              <div><span>Crashes</span><strong>${st.crashes}</strong></div>
              <div><span>Longest manual</span><strong>${st.maxManualTime.toFixed(1)} s</strong></div>
              <div><span>Tasks</span><strong>${doneCount}/${meta.challenges.length}</strong></div>
            </div>
            <div class="fin-tricks"><span class="fin-tricks-lbl">Tricks</span>${trickLine || '<span class="none">None — lean into a whip off the next lip</span>'}</div>
            ${this.ghostShare.finishHtml(st)}
            ${this.trails.finishExtraHtml(st.zoneId)}
          </div>
          <div class="fin-actions">
            ${this.engine.replays[0] ? `<button class="btn" data-finish-act="watch-replay">Replay</button>` : ''}
            ${this.capture.finishHtml()}
            <button class="btn" data-finish-act="menu">Menu</button>
            <button class="btn" data-finish-act="retry">Ride Again</button>
            <button class="btn lime" data-finish-act="next" data-next-zone="${nextZone.id}">Next: ${nextZone.name} →</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindPauseAndFinishEvents(): void {
    this.root.querySelectorAll('[data-pause-act]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = (el as HTMLElement).dataset.pauseAct;
        if (this.mp.handlePauseAction(act)) return;
        if (act === 'resume') this.engine.togglePause(false);
        if (act === 'restart' && this.engine.net.state.status !== 'in_room') this.engine.restartRun();
        if (act === 'checkpoint') {
          this.engine.togglePause(false);
          this.engine.respawnAtCheckpoint();
        }
        if (act === 'camera') {
          this.engine.cycleCamera();
          this.render();
        }
        if (act === 'save-replay') {
          this.engine.saveCurrentRunReplay();
          this.engine.togglePause(false);
        }
        if (act === 'settings') {
          this.showPauseSettings = true;
          this.render();
        }
        if (act === 'menu') this.engine.openMenu();
      });
    });

    this.root.querySelector('[data-action="close-pause-settings"]')?.addEventListener('click', () => {
      this.showPauseSettings = false;
      this.render();
    });

    this.bindSettingsControls();
    this.trails.bindFinish(this.root);
    this.boards.bindFinish(this.root);
    this.tutorialUi.bindPause(this.root);

    this.root.querySelectorAll('[data-finish-act]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = (el as HTMLElement).dataset.finishAct;
        if (act === 'retry') this.engine.restartRun();
        if (act === 'menu') this.engine.openMenu();
        if (act === 'watch-replay' && this.engine.replays[0]) {
          this.engine.startReplay(this.engine.replays[0]);
        }
        if (act === 'next') {
          const nz = (el as HTMLElement).dataset.nextZone as ZoneId;
          this.engine.startZone(nz);
        }
      });
    });
  }

  // ==================== TOUCH CONTROLS ====================
  /** Phones and tablets get the on-screen controls; a laptop that merely has a touchscreen does not. */
  private touchActive(): boolean {
    const mode = this.engine.profile.settings.touchControls;
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    return hasTouch && window.matchMedia('(pointer: coarse)').matches;
  }

  /** Coaching lines are written for a keyboard; reword them for the on-screen controls. */
  private touchHint(html: string): string {
    if (!html) return html;
    const k = (label: string): string => `<kbd>${label}</kbd>`;
    return html
      .replace('steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip', 'steer into it early and let the bank hold you')
      .replace(/<kbd>[AD]<\/kbd>\s*\+\s*<kbd>[←→]<\/kbd>\s*360/g, `${k('STICK')} hard over = 360`)
      .replace(/<kbd>H<\/kbd>/g, k('HANDS'))
      .replace(/<kbd>←<\/kbd><kbd>→<\/kbd>/g, k('STICK ◄ ►'))
      .replace(/<kbd>↓<\/kbd><kbd>↑<\/kbd>/g, k('STICK ▲ ▼'))
      .replace(/<kbd>A<\/kbd><kbd>D<\/kbd>/g, k('STICK'))
      .replace(/<kbd>↓<\/kbd>/g, k('STICK ▼'))
      .replace(/<kbd>↑<\/kbd>/g, k('STICK ▲'))
      .replace(/<kbd>W<\/kbd>/g, k('PEDAL'))
      .replace(/<kbd>S<\/kbd>/g, k('BRAKE'))
      .replace(/<kbd>SPACE<\/kbd>/g, k('HOP'))
      .replace(/<kbd>SHIFT<\/kbd>/g, k('PUMP'))
      .replace(/<kbd>F<\/kbd>/g, k('SPIN'))
      .replace(/<kbd>G<\/kbd>/g, k('TABLE'))
      .replace(/<kbd>R<\/kbd>/g, k('↺'));
  }

  /** Task descriptions name keys too. */
  private touchTask(text: string): string {
    return text
      .replace('Hold ↓ to lean back', 'Pull the stick down')
      .replace('feather ↓', 'feather the stick')
      .replace('Hold ↑ and brake (S)', 'Push the stick up and hold BRAKE')
      .replace('hold Space', 'hold HOP')
      .replace('hold Shift', 'hold PUMP')
      .replace('hold G', 'hold TABLE')
      .replace('hold H in the air', 'hold HANDS in the air')
      .replace('steer and lean the same way in the air: A + ← or D + →', 'push the stick hard left or right in the air')
      .replace('A + ← or D + →', 'stick hard left or right')
      .replace('hold ↓ in the air', 'stick down in the air')
      .replace('hold ↑ in the air', 'stick up in the air');
  }

  private buildTouchControlsHtml(): string {
    return `
      <div class="touch-layer">
        <div class="touch-joystick-zone" id="touch-joy">
          <span class="touch-joy-lbl up">STOPPIE</span>
          <span class="touch-joy-lbl down">MANUAL</span>
          <span class="touch-joy-lbl side left">360</span>
          <span class="touch-joy-lbl side right">360</span>
          <div class="touch-joystick-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-actions-pad" id="touch-pad">
          <div class="touch-row tricks">
            <div class="touch-btn small" data-tbtn="barspin">SPIN</div>
            <div class="touch-btn small" data-tbtn="tabletop">TABLE</div>
            <div class="touch-btn small" data-tbtn="nohand">HANDS</div>
            <div class="touch-btn small hop" data-tbtn="hop">HOP</div>
          </div>
          <div class="touch-row">
            <div class="touch-btn" data-tbtn="pump">PUMP</div>
            <div class="touch-btn" data-tbtn="brake">BRAKE</div>
            <div class="touch-btn pedal" data-tbtn="pedal">PEDAL</div>
          </div>
        </div>
      </div>
    `;
  }

  private bindTouchControls(): void {
    const joy = this.root.querySelector('#touch-joy') as HTMLElement | null;
    const knob = this.root.querySelector('#touch-joy-knob') as HTMLElement | null;
    const touch = this.engine.input.touch;
    // Start clean: a finger that was down when the HUD was rebuilt must not leave a control stuck on.
    touch.steer = touch.pitch = touch.lean = touch.throttle = touch.brake = 0;
    touch.hopHeld = touch.pumpHeld = touch.tabletopHeld = touch.noHandHeld = false;

    if (joy && knob) {
      let activeId: number | null = null;
      const PITCH_DEAD = 0.45;
      const SPIN_RIM = 0.9;
      const updateStick = (clientX: number, clientY: number) => {
        const rect = joy.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxR = rect.width * 0.36;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        const nx = dx / maxR;
        const ny = dy / maxR;
        // Sideways steers on the ground (and sets up a whip on a lip); in the air it swings the whip out.
        // Holding right against the outer rim starts a 360 spin when there is big air.
        const hardOver = Math.abs(nx) > SPIN_RIM;
        const airborne = !this.engine.physics.state.grounded;
        touch.steer = -nx;
        touch.lean = hardOver ? -Math.sign(nx) : airborne ? -nx : -nx * 0.45;
        joy.classList.toggle('spin-left', hardOver && nx < 0);
        joy.classList.toggle('spin-right', hardOver && nx > 0);
        // Up and down only count past a wide dead zone, so steering never lifts a wheel by accident.
        const a = Math.abs(ny);
        touch.pitch = a > PITCH_DEAD ? Math.sign(ny) * Math.min(1, (a - PITCH_DEAD) / (0.9 - PITCH_DEAD)) : 0;
        joy.classList.toggle('pitch-back', touch.pitch > 0);
        joy.classList.toggle('pitch-fwd', touch.pitch < 0);
      };

      joy.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        activeId = e.pointerId;
        joy.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      });
      joy.addEventListener('pointermove', (e) => {
        if (activeId === e.pointerId) updateStick(e.clientX, e.clientY);
      });
      const resetStick = (e: PointerEvent) => {
        if (activeId !== e.pointerId) return;
        activeId = null;
        knob.style.transform = 'translate(0,0)';
        touch.steer = 0;
        touch.lean = 0;
        touch.pitch = 0;
        joy.classList.remove('pitch-back', 'pitch-fwd', 'spin-left', 'spin-right');
      };
      joy.addEventListener('pointerup', resetStick);
      joy.addEventListener('pointercancel', resetStick);
      joy.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // Buttons are hit-tested per finger rather than bound one by one, so a thumb can roll from
    // PEDAL up to HOP and back without lifting, and two fingers can hold two buttons.
    const pad = this.root.querySelector('#touch-pad') as HTMLElement | null;
    if (!pad) return;
    const buttons = Array.from(pad.querySelectorAll<HTMLElement>('[data-tbtn]'));
    const fingers = new Map<number, string>();
    const buttonAt = (x: number, y: number): string | null => {
      let best: string | null = null;
      let bestD = 26; // forgiving edge: a touch just outside a button still counts
      for (const b of buttons) {
        const r = b.getBoundingClientRect();
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const d = Math.hypot(dx, dy);
        if (d < bestD) {
          bestD = d;
          best = b.dataset.tbtn ?? null;
        }
      }
      return best;
    };
    const apply = () => {
      const held = new Set(fingers.values());
      for (const b of buttons) b.classList.toggle('active', held.has(b.dataset.tbtn ?? ''));
      touch.throttle = held.has('pedal') ? 1 : 0;
      touch.brake = held.has('brake') ? 1 : 0;
      touch.hopHeld = held.has('hop');
      touch.pumpHeld = held.has('pump');
      touch.tabletopHeld = held.has('tabletop');
      touch.noHandHeld = held.has('nohand');
    };
    const track = (e: PointerEvent) => {
      const name = buttonAt(e.clientX, e.clientY);
      const prev = fingers.get(e.pointerId);
      if (name === prev) return;
      if (name) fingers.set(e.pointerId, name);
      else fingers.delete(e.pointerId);
      if (name === 'barspin') touch.barspinQueued = true;
      apply();
    };
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      track(e);
    });
    pad.addEventListener('pointermove', (e) => {
      if (pad.hasPointerCapture(e.pointerId)) track(e);
    });
    const release = (e: PointerEvent) => {
      fingers.delete(e.pointerId);
      apply();
    };
    // If the pad is torn down mid-press (pause, crash rebuild) nothing may stay held.
    pad.addEventListener('lostpointercapture', release);
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ==================== REPLAY VIEWER ====================
  private renderReplayViewer(): void {
    const rep = this.engine.activeReplay;
    if (!rep) {
      this.engine.openMenu();
      return;
    }
    const maxT = rep.frames.length > 0 ? rep.frames[rep.frames.length - 1].t : 1;
    const cams: { id: ReplayCamMode; label: string }[] = [
      { id: 'chase', label: 'CHASE' },
      { id: 'orbit', label: 'ORBIT' },
      { id: 'helmet', label: 'HELMET POV' },
      { id: 'trackside', label: 'TRACKSIDE' },
    ];
    const speeds = [0.25, 0.5, 1, 2];

    this.root.innerHTML = `
      <div class="hud-root">
        <div class="hud-top">
          <div class="garage-badge pointer-auto">
            <button class="btn ghost-close" id="rep-exit">← Exit Replay</button>
            <div class="garage-badge-meta">
              <div class="garage-badge-title">${rep.zoneName}</div>
              <div class="garage-badge-sub">${getBikeById(rep.bikeId).name} · Replay Viewer</div>
            </div>
          </div>
        </div>
      </div>

      <div class="replay-bar pointer-auto">
        <div class="replay-row">
          <input id="rep-scrub" class="ui-range" type="range" min="0" max="${maxT}" step="0.05" value="${this.engine.replayTime}" style="flex:1" />
          <span id="rep-time" class="replay-time-lbl">0.0s / ${maxT.toFixed(1)}s</span>
        </div>
        <div class="replay-row">
          <div style="display:flex;gap:6px">
            <button class="btn lime btn-sm" id="rep-play">${this.engine.replayPlaying ? 'Pause' : 'Play'}</button>
            ${speeds
              .map(
                (sp) =>
                  `<button class="pill-btn ${this.engine.replaySpeed === sp ? 'active' : ''}" data-rep-spd="${sp}">${sp}×</button>`
              )
              .join('')}
          </div>
          <div style="display:flex;gap:6px">
            ${cams
              .map(
                (c) =>
                  `<button class="pill-btn ${this.engine.replayCam === c.id ? 'active' : ''}" data-rep-cam="${c.id}">${c.label}</button>`
              )
              .join('')}
          </div>
          ${this.capture.replayHtml()}
        </div>
      </div>
    `;

    this.replayRefs = {
      timeLabel: this.root.querySelector<HTMLElement>('#rep-time') ?? undefined,
      scrubber: this.root.querySelector<HTMLInputElement>('#rep-scrub') ?? undefined,
      playBtn: this.root.querySelector<HTMLElement>('#rep-play') ?? undefined,
    };

    this.root.querySelector('#rep-exit')?.addEventListener('click', () => {
      this.engine.openMenu();
      this.menuSub = 'replays';
      this.render();
    });

    this.replayRefs.playBtn?.addEventListener('click', () => {
      this.engine.replayPlaying = !this.engine.replayPlaying;
      if (this.replayRefs.playBtn) {
        this.replayRefs.playBtn.textContent = this.engine.replayPlaying ? 'PAUSE' : 'PLAY';
      }
    });

    this.replayRefs.scrubber?.addEventListener('input', () => {
      if (this.replayRefs.scrubber) {
        this.engine.replayTime = parseFloat(this.replayRefs.scrubber.value);
      }
    });

    this.root.querySelectorAll('[data-rep-spd]').forEach((el) => {
      el.addEventListener('click', () => {
        this.engine.replaySpeed = parseFloat((el as HTMLElement).dataset.repSpd!);
        this.renderReplayViewer();
      });
    });

    this.root.querySelectorAll('[data-rep-cam]').forEach((el) => {
      el.addEventListener('click', () => {
        this.engine.setReplayCam((el as HTMLElement).dataset.repCam as ReplayCamMode);
        this.renderReplayViewer();
      });
    });
  }

  private patchReplayHud(): void {
    const rep = this.engine.activeReplay;
    if (!rep || rep.frames.length === 0) return;
    const maxT = rep.frames[rep.frames.length - 1].t;
    if (this.replayRefs.scrubber) {
      this.replayRefs.scrubber.value = String(this.engine.replayTime);
    }
    if (this.replayRefs.timeLabel) {
      this.replayRefs.timeLabel.textContent = `${this.engine.replayTime.toFixed(1)}s / ${maxT.toFixed(1)}s`;
    }
  }
}
