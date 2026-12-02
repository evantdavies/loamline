import { BIKES, getBikeById, getEffectiveBikeSpec, LIVERY_PRESETS, UPGRADE_COSTS } from '../data/bikes';
import { getBikeLivery, getBikeUpgrades, saveProfile } from '../data/storage';
import { getZoneMeta, ZONES } from '../data/zones';
import { EngineMode, GameEngine, ReplayCamMode } from '../engine/GameEngine';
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
    this.render();
  }

  public onModeChange(mode: EngineMode): void {
    this.finishModalData = null;
    this.showPauseSettings = false;
    if (mode === 'menu') {
      this.menuSub = 'home';
    }
    this.render();
  }

  public showLoading(zone: ZoneMeta): void {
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

  public onPauseChange(_paused: boolean): void {
    this.showPauseSettings = false;
    this.render();
  }

  public onRunFinished(stats: RunStats, newRecord: boolean, coinsEarned: number): void {
    this.finishModalData = { stats, newRecord, coinsEarned };
    this.render();
  }

  public onDataChanged(): void {
    if (this.engine.mode !== 'riding' && this.engine.mode !== 'replay') {
      this.render();
    }
  }

  public updateHud(): void {
    if (this.engine.mode === 'riding' && !this.engine.paused && !this.finishModalData) {
      this.patchRidingHud();
    } else if (this.engine.mode === 'replay') {
      this.patchReplayHud();
    }
  }

  public render(): void {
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

    let subModalHtml = '';
    if (this.menuSub === 'zones') subModalHtml = this.buildZonesModalHtml();
    if (this.menuSub === 'replays') subModalHtml = this.buildReplaysModalHtml();
    if (this.menuSub === 'controls') subModalHtml = this.buildControlsModalHtml();
    if (this.menuSub === 'settings') subModalHtml = this.buildSettingsModalHtml(false);
    if (this.menuSub === 'intro') subModalHtml = this.buildIntroModalHtml();

    this.root.innerHTML = `
      <div class="menu-shell pointer-auto">
        <div class="menu-topbar">
          <div class="brand-block">
            <h1>LOAM<span>LINE</span></h1>
            <div class="brand-tagline">${countWord(ZONES.length)} trails · Gravity does the rest</div>
          </div>
          <div class="coin-pill" title="Earn credits from tasks, medals and cowbells">
            <span class="coin-dot"></span>
            <span>${profile.mudCoins.toLocaleString()} CREDITS</span>
          </div>
        </div>

        <nav class="menu-nav">
          <button class="nav-btn primary" data-action="open-zones">
            <span>RIDE</span>
            <span class="nav-sub">${ZONES.length} TRAILS · ${totalDone}/${totalChallenges} TASKS</span>
          </button>
          <button class="nav-btn" data-action="open-garage">
            <span>MY GARAGE</span>
            <span class="nav-sub">${profile.unlockedBikes.length}/${BIKES.length} BIKES</span>
          </button>
          <button class="nav-btn" data-action="open-replays">
            <span>REPLAYS</span>
            <span class="nav-sub">${this.engine.replays.length} SAVED</span>
          </button>
          <button class="nav-btn" data-action="open-controls">
            <span>CONTROLS</span>
            <span class="nav-sub">KB · PAD · TILT</span>
          </button>
          <button class="nav-btn" data-action="open-settings">
            <span>SETTINGS</span>
            <span class="nav-sub">${profile.settings.cameraMode === 'first_person' ? 'HELMET POV' : 'CHASE CAM'}</span>
          </button>
        </nav>

        <div class="menu-footer">
          <div class="active-bike-chip">
            <strong>ACTIVE BIKE:</strong>
            <span style="color:var(--accent)">${activeBike.name}</span>
            <span style="color:var(--text-dim)">(${activeBike.category})</span>
          </div>
          <div>${this.touchActive() ? 'Left thumb steers · stick down to manual, up + BRAKE to stoppie · right thumb pedals, hops and pumps' : 'W pedal · S brake · A/D steer · ←/→ lean · ↓ manual · ↑+S stoppie · SPACE hop · SHIFT pump · R rewind'}</div>
        </div>
      </div>
      ${subModalHtml}
    `;

    this.bindMenuEvents();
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

    const cards = ZONES.map((z) => {
      const doneCount = z.challenges.filter((c) => profile.completedChallenges[c.id]).length;
      const pct = z.challenges.length ? Math.round((doneCount / z.challenges.length) * 100) : 0;
      const best = profile.bestTimes[z.id];
      const medal = this.engine.getMedalFor(z.id, best);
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

      return `
        <div class="zone-card${allDone ? ' complete' : ''}" style="--zone:${z.accent}">
          <div class="zone-card-head">
            <div class="zone-medal ${medal ?? 'none'}" title="${medalLabel}">${medal ? medal.charAt(0).toUpperCase() : ''}</div>
            <div class="zone-title">
              <h3>${z.name}</h3>
              <div class="zone-sub">${z.subtitle}</div>
            </div>
            <div class="zone-stars" title="Difficulty ${diff}/5">${stars}</div>
          </div>
          <p class="zone-desc">${z.description}</p>
          <div class="zone-foot">
          <div class="zone-stats">
            <div><span>Best</span><strong>${best !== undefined ? formatTime(best) : '—'}</strong></div>
            <div><span>${nextMedal ? `<i class="h2-medal ${nextMedal}"></i>Next` : 'Medal'}</span><strong>${nextMedal ? formatTime(z.medals[nextMedal]) : 'GOLD'}</strong></div>
            <div><span>Tasks</span><strong>${doneCount}/${z.challenges.length}</strong></div>
            ${z.cargoTagCount > 0 ? `<div><span>Bells</span><strong class="bells">${bells}/${z.cargoTagCount}</strong></div>` : ''}
          </div>
            <button class="btn accent" data-start-zone="${z.id}">DROP IN</button>
          </div>
          <div class="progress-track" title="Tasks ${doneCount}/${z.challenges.length}"><div class="progress-fill" style="width:${pct}%;background:${z.accent}"></div></div>
        </div>
      `;
    }).join('');

    const medalsEarned = medalCount.gold + medalCount.silver + medalCount.bronze;
    const summary = `
      <div class="zones-summary">
        <div class="zs-medals" title="Medals earned across all trails">
          ${MEDAL_ORDER.map((m) => `<span class="zs-medal${medalCount[m] ? '' : ' zero'}"><i class="h2-medal ${m}"></i>${medalCount[m]}</span>`).join('')}
          <span class="zs-lbl">${medalsEarned}/${ZONES.length} MEDALS</span>
        </div>
        <div class="zs-item zs-ridden"><strong>${ridden}/${ZONES.length}</strong> RIDDEN</div>
        <div class="zs-item"><strong>${tasksDone}/${tasksTotal}</strong> TASKS</div>
        ${bellsTotal > 0 ? `<div class="zs-item"><strong>${bellsFound}/${bellsTotal}</strong> COWBELLS</div>` : ''}
        <label class="zs-tilt">
          <input type="checkbox" id="quick-tilt-toggle" ${profile.settings.tiltSteering ? 'checked' : ''} />
          <span>Tilt steering</span>
        </label>
      </div>`;

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window zones-window">
          <div class="panel-header">
            <h2>PICK A TRAIL</h2>
            <button class="btn" data-action="close-sub">BACK</button>
          </div>
          ${summary}
          <div class="panel-body">
            <div class="zones-grid">${cards}</div>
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
        <div class="panel-window" style="width:min(620px,94vw)">
          <div class="panel-header">
            <h2>BEFORE YOU DROP IN</h2>
          </div>
          <div class="panel-body">
            ${
              this.touchActive()
                ? row('<kbd>STICK</kbd>', 'Left thumb steers', 'Slide sideways to steer. Pull it down to lift the front wheel into a manual, push it up while braking to stoppie. In the air the same moves whip and flip.') +
                  row('<kbd>PEDAL</kbd><kbd>BRAKE</kbd>', 'Right thumb rides', 'Rest your thumb on PEDAL. You can slide between buttons without lifting.') +
                  row('<kbd>HOP</kbd>', 'Hop', 'Hold to crouch, let go to pop — over logs, or off a lip for extra height.') +
                  row('<kbd>PUMP</kbd>', 'Pump', 'Hold it down the back of rollers and landings for free speed.') +
                  row('<kbd>SPIN</kbd><kbd>TABLE</kbd><kbd>HANDS</kbd>', 'Tricks, in the air', 'Tap SPIN for a barspin, hold TABLE or HANDS for a tabletop or no-hander. Push the stick hard left or right to spin a 360.') +
                  row('<kbd>↺</kbd>', 'Rewind', 'Crashed, or just want that jump again? The arrow at the top puts you back up the trail, rolling.')
                : row('<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>', 'Left hand rides the bike', 'Pedal, brake and steer the bars.') +
                  row('<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>', 'Right hand moves your body', 'Lean into corners with ← →. Lean back with ↓ to manual, forward with ↑ (plus brake) to stoppie. In the air the same keys whip and flip.') +
                  row('<kbd>SPACE</kbd>', 'Hop', 'Hold to crouch, let go to pop — over logs, or off a lip for extra height.') +
                  row('<kbd>SHIFT</kbd>', 'Pump', 'Hold it down the back of rollers and landings for free speed.') +
                  row('<kbd>F</kbd><kbd>G</kbd><kbd>H</kbd>', 'Tricks, in the air', 'F barspin, hold G to tabletop, hold H for a no-hander. Steer and lean the same way (A + ← or D + →) to spin a 360.') +
                  row('<kbd>R</kbd>', 'Rewind', 'Crashed, or just want that jump again? R puts you back up the trail, rolling.')
            }
            <div class="intro-foot">
              <span>Tips pop up as you ride. ${this.touchActive() ? 'A keyboard or gamepad works too.' : 'Gamepad and touch work too — see Controls.'}</span>
              <button class="btn lime" data-action="intro-go">LET'S RIDE</button>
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
        ? `<div style="text-align:center;padding:42px 16px;color:var(--text-dim)">
             <p style="font-size:1.05rem;margin-bottom:8px">No saved replays yet!</p>
             <p style="font-size:0.86rem">Finish any zone run (or click <strong>Save Replay</strong> in the Pause menu) to record and watch your lines from multiple camera angles.</p>
           </div>`
        : replays
            .map(
              (r: SavedReplay) => `
            <div class="upgrade-row" style="margin-bottom:10px">
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1.05rem">
                  ${r.zoneName} ${r.finished ? '<span style="color:var(--accent-lime);font-size:0.75rem">FINISHED</span>' : '<span style="color:var(--accent-sky);font-size:0.75rem">CLIP</span>'}
                </div>
                <div style="font-size:0.78rem;color:var(--text-dim)">
                  ${r.dateStr} · ${r.duration.toFixed(1)}s · Score ${r.score.toLocaleString()} · ${getBikeById(r.bikeId).name}
                </div>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn accent" data-watch-replay="${r.id}">WATCH</button>
                <button class="btn danger" data-delete-replay="${r.id}">DELETE</button>
              </div>
            </div>
          `
            )
            .join('');

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(740px,95vw)">
          <div class="panel-header">
            <h2>REPLAYS</h2>
            <button class="btn" data-action="close-sub">BACK</button>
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
            <h2>CONTROLS GUIDE</h2>
            <button class="btn" data-action="close-sub">BACK</button>
          </div>
          <div class="panel-body">
            <div class="controls-grid">
              <div class="control-card">
                <h3>PC Keyboard</h3>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">W</span></div>
                <div class="bind-row"><span>Brake (with ↑: stoppie)</span><span class="bind-key">S</span></div>
                <div class="bind-row"><span>Steer Handlebars Left / Right</span><span class="bind-key">A / D</span></div>
                <div class="bind-row"><span>Manual (Ground) / Backflip (Air)</span><span class="bind-key">↓ / K</span></div>
                <div class="bind-row"><span>Stoppie (Ground) / Frontflip (Air)</span><span class="bind-key">↑ / I</span></div>
                <div class="bind-row"><span>Sideways Lean (Carve / Air Whip)</span><span class="bind-key">← → / J L</span></div>
                <div class="bind-row"><span>Bunny Hop (Hold Preload, Release Pop)</span><span class="bind-key">SPACE</span></div>
                <div class="bind-row"><span>Pump Rollers / Crouch</span><span class="bind-key">SHIFT</span></div>
                <div class="bind-row"><span>Barspin (Mid-Air)</span><span class="bind-key">F</span></div>
                <div class="bind-row"><span>Tabletop (Hold Mid-Air)</span><span class="bind-key">G</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">H</span></div>
                <div class="bind-row"><span>360 Spin (Hold Both, Mid-Air)</span><span class="bind-key">A + ← / D + →</span></div>
                <div class="bind-row"><span>Camera (helmet / chase / low)</span><span class="bind-key">C</span></div>
                <div class="bind-row"><span>Rewind / Restart run</span><span class="bind-key">R / BACKSPACE</span></div>
                <div class="bind-row"><span>Set / Warp Session Marker</span><span class="bind-key">T / Y</span></div>
              </div>

              <div class="control-card">
                <h3>External Gamepad / Controller</h3>
                <div class="bind-row"><span>Steer Handlebars</span><span class="bind-key">Left Stick</span></div>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">RT / R2</span></div>
                <div class="bind-row"><span>Brake / Skid</span><span class="bind-key">LT / L2</span></div>
                <div class="bind-row"><span>Manual / Backflip</span><span class="bind-key">Right Stick Down</span></div>
                <div class="bind-row"><span>Stoppie / Frontflip</span><span class="bind-key">Right Stick Up</span></div>
                <div class="bind-row"><span>Sideways Lean / Air Whip</span><span class="bind-key">Right Stick Left/Right</span></div>
                <div class="bind-row"><span>Bunny Hop</span><span class="bind-key">A / Cross</span></div>
                <div class="bind-row"><span>Pump / Crouch</span><span class="bind-key">LB / L1</span></div>
                <div class="bind-row"><span>Barspin / Tabletop</span><span class="bind-key">X / B</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">Click L3 / R3</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Both Sticks Same Way</span></div>
                <div class="bind-row"><span>Switch Camera / Checkpoint</span><span class="bind-key">Y / RB</span></div>
              </div>

              <div class="control-card">
                <h3>Mobile Touch &amp; Riding Tips</h3>
                <div class="bind-row"><span>Steer</span><span class="bind-key">Left stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual / Stoppie / Flips</span><span class="bind-key">Left stick ▼ ▲</span></div>
                <div class="bind-row"><span>Pedal, Brake, Hop, Pump</span><span class="bind-key">Right-thumb buttons</span></div>
                <div class="bind-row"><span>Barspin / Tabletop</span><span class="bind-key">SPIN / TABLE</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">HANDS</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Stick hard ◄ or ►</span></div>
                <div class="bind-row"><span>Tilt Steering</span><span class="bind-key">Toggle in Settings</span></div>
                <p style="font-size:0.81rem;color:#cbd5e1;line-height:1.5;margin-top:12px">
                  <strong>How it rides</strong><br/>
                  ${
                    this.touchActive()
                      ? `
                  • <strong>Manual:</strong> pull the left stick <kbd>▼</kbd> to lift the front wheel, then feather it to stay in the green balance zone. <kbd>BRAKE</kbd> drops the wheel if you go too far.<br/>
                  • <strong>Stoppie:</strong> push the stick <kbd>▲</kbd> and squeeze <kbd>BRAKE</kbd>. The faster you are going, the longer it lasts.<br/>
                  • <strong>Corners:</strong> ease the stick <kbd>◄</kbd>/<kbd>►</kbd> — the further you push, the harder you steer and lean. Berms hold far more speed than flat turns.<br/>
                  • <strong>Pump:</strong> hold <kbd>PUMP</kbd> on the way down rollers and landings, let go on the way up.<br/>
                  • <strong>Jumps:</strong> thumbs off and the bike lands itself. <kbd>HOP</kbd> on the lip adds height. Flips need big air — let go of the stick early.<br/>
                  • <strong>Tricks:</strong> tap <kbd>SPIN</kbd> for a barspin, hold <kbd>TABLE</kbd> or <kbd>HANDS</kbd> in the air. A 360 is the stick held hard <kbd>◄</kbd> or <kbd>►</kbd> off the lip; let go before you land. Chain them for a combo.<br/>
                  • <strong>Rewind:</strong> tap <kbd>↺</kbd> to go back a few seconds up the trail, rolling.
                  `
                      : `
                  • <strong>Manual:</strong> hold <kbd>↓</kbd> to lift the front wheel, then feather it to stay in the green balance zone. <kbd>S</kbd> drops the wheel if you go too far.<br/>
                  • <strong>Stoppie:</strong> hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>. The faster you are going, the longer it lasts.<br/>
                  • <strong>Corners:</strong> steer with <kbd>A</kbd>/<kbd>D</kbd> and lean <kbd>←</kbd>/<kbd>→</kbd> the same way for more grip. Berms hold far more speed than flat turns.<br/>
                  • <strong>Pump:</strong> hold <kbd>SHIFT</kbd> on the way down rollers and landings, let go on the way up.<br/>
                  • <strong>Jumps:</strong> hands off and the bike lands itself. <kbd>SPACE</kbd> on the lip adds height. Flips need big air — let go early.<br/>
                  • <strong>Tricks:</strong> <kbd>F</kbd> barspin, hold <kbd>G</kbd> tabletop, hold <kbd>H</kbd> no-hander. A 360 is <kbd>A</kbd>+<kbd>←</kbd> or <kbd>D</kbd>+<kbd>→</kbd> held together off the lip; let go before you land. Chain them for a combo.<br/>
                  • <strong>Rewind:</strong> <kbd>R</kbd> puts you back a few seconds up the trail, rolling.
                  `
                  }
                </p>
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
        <div class="panel-window" style="width:min(640px,95vw)">
          <div class="panel-header">
            <h2>SETTINGS</h2>
            <button class="btn" data-action="${fromPause ? 'close-pause-settings' : 'close-sub'}">DONE</button>
          </div>
          <div class="panel-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Camera Perspective</div>
                <div class="setting-sub">Helmet cam is the default; C cycles while riding</div>
              </div>
              <select id="set-camera" class="btn">
                <option value="first_person" ${s.cameraMode === 'first_person' ? 'selected' : ''}>Helmet POV (1st Person)</option>
                <option value="chase" ${s.cameraMode === 'chase' ? 'selected' : ''}>Trail Chase (3rd Person)</option>
                <option value="action" ${s.cameraMode === 'action' ? 'selected' : ''}>Close Action Cam</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Steering Sensitivity (${s.steeringSensitivity.toFixed(2)}x)</div>
                <div class="setting-sub">Adjust steering responsiveness for keyboard, pad, or tilt</div>
              </div>
              <input id="set-sens" type="range" min="0.5" max="1.8" step="0.05" value="${s.steeringSensitivity}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Tilt Steering (Mobile Landscape)</div>
                <div class="setting-sub">Hold phone sideways like a steering wheel; auto-calibrates each run</div>
              </div>
              <input id="set-tilt" type="checkbox" ${s.tiltSteering ? 'checked' : ''} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">On-Screen Touch Controls</div>
                <div class="setting-sub">Show virtual steering joystick &amp; MTB touch buttons</div>
              </div>
              <select id="set-touch" class="btn">
                <option value="auto" ${s.touchControls === 'auto' ? 'selected' : ''}>Auto (Touch Devices)</option>
                <option value="on" ${s.touchControls === 'on' ? 'selected' : ''}>Always On</option>
                <option value="off" ${s.touchControls === 'off' ? 'selected' : ''}>Off</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Field of View (${s.fov}°)</div>
                <div class="setting-sub">Wider FOV increases downhill speed sensation</div>
              </div>
              <input id="set-fov" type="range" min="65" max="95" step="1" value="${s.fov}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Ghost Rider</div>
                <div class="setting-sub">Race a see-through replay of your best run on each trail</div>
              </div>
              <input id="set-ghost" type="checkbox" ${s.ghost ? 'checked' : ''} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Cinematic Effects</div>
                <div class="setting-sub">Bloom, colour grade and speed blur. Turn off if the game runs slowly</div>
              </div>
              <input id="set-postfx" type="checkbox" ${s.postFx ? 'checked' : ''} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Dynamic Shadows</div>
                <div class="setting-sub">Disable on lower-end devices for extra framerate</div>
              </div>
              <input id="set-shadows" type="checkbox" ${s.shadows ? 'checked' : ''} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Audio Volume (${Math.round(s.volume * 100)}%)</div>
                <div class="setting-sub">Freehub buzz, tire surfaces, suspension &amp; effects</div>
              </div>
              <input id="set-vol" type="range" min="0" max="1" step="0.05" value="${s.volume}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Speed Units</div>
                <div class="setting-sub">Display telemetry in km/h or mph</div>
              </div>
              <select id="set-units" class="btn">
                <option value="kmh" ${s.units === 'kmh' ? 'selected' : ''}>KM/H</option>
                <option value="mph" ${s.units === 'mph' ? 'selected' : ''}>MPH</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">In-Ride Keybind Hints</div>
                <div class="setting-sub">Show compact control strip at bottom of screen</div>
              </div>
              <input id="set-hints" type="checkbox" ${s.showKeyHints ? 'checked' : ''} style="width:20px;height:20px" />
            </div>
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
        }
      });
    });

    this.root.querySelectorAll('[data-start-zone]').forEach((el) => {
      el.addEventListener('click', () => {
        const z = (el as HTMLElement).dataset.startZone as ZoneId;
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
      this.engine.profile.seenIntro = true;
      saveProfile(this.engine.profile);
      this.engine.startZone(this.pendingZone ?? 'honey_run');
    });

    this.bindSettingsControls();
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
      sens.addEventListener('input', () => {
        s.steeringSensitivity = parseFloat(sens.value);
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
      fov.addEventListener('input', () => {
        s.fov = parseInt(fov.value, 10);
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
      vol.addEventListener('input', () => {
        s.volume = parseFloat(vol.value);
        this.engine.applySettings();
      });
    }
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
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1.05rem">${b.name}</div>
                <div style="font-size:0.74rem;color:var(--accent)">${b.category}</div>
              </div>
              ${
                owned
                  ? selected
                    ? `<span style="color:var(--accent-lime);font-weight:700;font-size:0.76rem">EQUIPPED</span>`
                    : `<span style="color:#cbd5e1;font-size:0.76rem">OWNED</span>`
                  : `<button class="btn accent" style="padding:6px 10px;font-size:0.76rem" data-buy-bike="${b.id}" ${profile.mudCoins < b.cost ? 'disabled' : ''}>BUY ${b.cost}</button>`
              }
            </div>
            <p style="font-size:0.78rem;color:#cbd5e1;line-height:1.4">${b.description}</p>
          </div>
        `;
      }).join('');
    } else if (this.garageTab === 'upgrades') {
      const parts: { key: keyof typeof upg; name: string; desc: string }[] = [
        { key: 'fork', name: 'Suspension Fork', desc: 'More pop, air agility & gold Kashima stanchions at Lv.3' },
        { key: 'shock', name: 'Rear Shock', desc: 'Smoother drop landings & higher stability' },
        { key: 'tires', name: 'Knobby Mud Tires', desc: 'Extra mud grip, faster pedaling & top speed' },
        { key: 'brakes', name: '4-Piston Disc Brakes', desc: 'Sharper corner entry braking & control' },
      ];

      tabBody =
        parts
          .map((p) => {
            const lvl = upg[p.key];
            const nextCost = UPGRADE_COSTS[lvl + 1];
            return `
              <div class="upgrade-row">
                <div>
                  <div style="font-weight:700;font-size:0.9rem">${p.name} <span style="color:var(--accent-lime)">Lv.${lvl}/3</span></div>
                  <div style="font-size:0.74rem;color:var(--text-dim)">${p.desc}</div>
                </div>
                ${
                  lvl >= 3
                    ? `<span style="color:var(--accent-gold);font-family:var(--font-display);font-weight:700;font-size:0.8rem">MAXED</span>`
                    : `<button class="btn accent" style="padding:7px 11px;font-size:0.78rem" data-upgrade-part="${p.key}" ${profile.mudCoins < nextCost ? 'disabled' : ''}>${nextCost} CR</button>`
                }
              </div>
            `;
          })
          .join('') +
        `
          <div style="margin-top:8px;padding:12px;background:var(--bg-card);border-radius:10px;border:1px solid var(--border)">
            <div style="font-family:var(--font-display);font-size:0.82rem;color:var(--accent);margin-bottom:8px">CURRENT BIKE SPECS</div>
            ${this.statBarHtml('TOP SPEED', Math.min(100, Math.round((eff.maxSpeed / 31) * 100)))}
            ${this.statBarHtml('BUNNY POP', Math.min(100, Math.round((eff.hopPower / 10) * 100)))}
            ${this.statBarHtml('MUD GRIP', Math.min(100, Math.round((eff.grip / 1.75) * 100)))}
            ${this.statBarHtml('STABILITY', Math.min(100, Math.round((eff.stability / 1.8) * 100)))}
            ${this.statBarHtml('AGILITY', Math.min(100, Math.round((eff.agility / 1.6) * 100)))}
          </div>
        `;
    } else {
      const patterns: LiveryPattern[] = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
      tabBody = `
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">CUSTOM PAINT &amp; HARDWARE</div>
          <div class="swatch-grid">
            <label class="color-field"><span>Frame Paint</span><input type="color" id="liv-primary" value="${liv.primaryColor}" /></label>
            <label class="color-field"><span>Graphics / Grips</span><input type="color" id="liv-accent" value="${liv.accentColor}" /></label>
            <label class="color-field"><span>Fork Lowers</span><input type="color" id="liv-fork" value="${liv.forkColor}" /></label>
            <label class="color-field"><span>Alloy Rims</span><input type="color" id="liv-rim" value="${liv.rimColor}" /></label>
          </div>
        </div>
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">FRAME GRAPHIC PATTERN</div>
          <div class="pattern-pills">
            ${patterns
              .map(
                (pat) =>
                  `<button class="pill-btn ${liv.pattern === pat ? 'active' : ''}" data-pattern="${pat}">${pat}</button>`
              )
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">FACTORY LIVERY PRESETS</div>
          <div class="pattern-pills">
            ${LIVERY_PRESETS.map(
              (pr, i) => `<button class="pill-btn" data-preset="${i}">${pr.name}</button>`
            ).join('')}
          </div>
        </div>
      `;
    }

    this.root.innerHTML = `
      <div class="garage-shell">
        <div class="garage-left-hint">
          <div class="garage-badge">
            <button class="btn" data-garage-back>← MENU</button>
            <div>
              <div style="font-family:var(--font-display);font-weight:700;font-size:1.15rem">MY GARAGE</div>
              <div style="font-size:0.76rem;color:var(--text-dim)">Drag anywhere to orbit bike 360°</div>
            </div>
          </div>
          <div class="coin-pill pointer-auto">
            <span class="coin-dot"></span>
            <span>${profile.mudCoins.toLocaleString()} CREDITS</span>
          </div>
        </div>

        <aside class="garage-sidebar">
          <div class="garage-tabs">
            <button class="garage-tab ${this.garageTab === 'bikes' ? 'active' : ''}" data-gtab="bikes">BIKES</button>
            <button class="garage-tab ${this.garageTab === 'upgrades' ? 'active' : ''}" data-gtab="upgrades">UPGRADES</button>
            <button class="garage-tab ${this.garageTab === 'livery' ? 'active' : ''}" data-gtab="livery">LIVERY</button>
          </div>
          <div class="garage-content">${tabBody}</div>
          <div style="padding:12px 16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
            <div style="font-size:0.78rem;color:var(--text-dim)">Selected: <strong style="color:#fff">${bike.name}</strong></div>
            <button class="btn lime" data-garage-ride>RIDE NOW</button>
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

    let overlayHtml = '';
    if (this.finishModalData) {
      overlayHtml = this.buildFinishModalHtml();
    } else if (this.engine.paused) {
      overlayHtml = this.showPauseSettings ? this.buildSettingsModalHtml(true) : this.buildPauseModalHtml();
    }

    const finishS = world ? world.checkpoints[world.checkpoints.length - 1].s : 1;
    const ticks = world
      ? world.checkpoints
          .filter((c) => !c.isFinish)
          .map((c) => `<i class="h2-tick" style="left:${((c.s / finishS) * 100).toFixed(1)}%"></i>`)
          .join('')
      : '';
    const best = this.engine.profile.bestTimes[this.engine.currentZoneId];
    const medal = this.engine.getMedalFor(this.engine.currentZoneId, best);
    const next = medal === 'gold' ? null : medal === 'silver' ? 'gold' : medal === 'bronze' ? 'silver' : 'bronze';
    const targetHtml =
      (next ? `<span class="h2-medal ${next}"></span>${next.toUpperCase()} ${formatTime(meta.medals[next])}` : `<span class="h2-medal gold"></span>GOLD`) +
      (best !== undefined ? `<span class="h2-sep">·</span>BEST ${formatTime(best)}` : '');
    const camLabel = (): string => (settings.cameraMode === 'first_person' ? 'HELMET' : settings.cameraMode === 'chase' ? 'CHASE' : 'LOW');

    this.root.innerHTML = `
      <div class="h2-root${showTouch ? ' touch-on' : ''}">
        <div class="h2-top">
          <div class="h2-left pointer-auto" id="h2-tasks-toggle">
            <div class="h2-zone" style="--zone:${meta.accent}">
              <span>${meta.name}</span>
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
              <div class="h2-progress-dot" id="h2-dot"></div>
            </div>
            <div class="h2-target">${targetHtml}</div>
            <div class="h2-feed" id="h2-feed"></div>
          </div>

          <div class="h2-right pointer-auto">
            <button class="h2-btn" id="h2-cam" title="Switch camera (C)">${camLabel()}</button>
            <button class="h2-btn" id="h2-rewind" title="Rewind (R)">↺</button>
            <button class="h2-btn" id="h2-pause" title="Pause (Esc)">❚❚</button>
          </div>
        </div>

        <div class="h2-banner" id="h2-banner"></div>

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
      ${showTouch && !this.engine.paused && !this.finishModalData ? this.buildTouchControlsHtml() : ''}
      ${overlayHtml}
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

    if (showTouch && !this.engine.paused && !this.finishModalData) this.bindTouchControls();
    this.bindPauseAndFinishEvents();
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
    if (r.timer) r.timer.classList.toggle('idle', !e.runStarted);

    // Split vs personal best.
    let deltaTxt = '';
    let deltaCls = '';
    if (e.splitDelta) {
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
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window pause-window">
          <div class="panel-header">
            <h2>PAUSED</h2>
            <button class="btn lime" data-pause-act="resume">RESUME</button>
          </div>
          <div class="panel-body pause-body">
            <button class="btn accent" data-pause-act="restart">RESTART RUN</button>
            <button class="btn" data-pause-act="checkpoint">REWIND A FEW SECONDS</button>
            <button class="btn" data-pause-act="camera">SWITCH CAMERA</button>
            <button class="btn" data-pause-act="save-replay">SAVE REPLAY CLIP</button>
            <button class="btn" data-pause-act="settings">SETTINGS</button>
            <button class="btn danger" data-pause-act="menu">EXIT TO MENU</button>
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
      ['MANUAL', '↓ on the ground, feather it', 'Stick ▼ on the ground'],
      ['STOPPIE', '↑ + S on the ground', 'Stick ▲ + BRAKE'],
      ['WHIP', '← or → in the air', 'Stick ◄ ► in the air'],
      ['BARSPIN', 'F in the air', 'Tap SPIN in the air'],
      ['TABLETOP', 'Hold G in the air', 'Hold TABLE in the air'],
      ['NO-HANDER', 'Hold H in the air', 'Hold HANDS in the air'],
      ['360 SPIN', 'A + ← or D + → in the air', 'Stick hard ◄ or ► in the air'],
      ['BACKFLIP', 'Hold ↓ off a big jump', 'Stick ▼ off a big jump'],
      ['FRONTFLIP', 'Hold ↑ off a big jump', 'Stick ▲ off a big jump'],
    ];
    return `
      <div class="trick-list">
        <div class="trick-list-title">TRICKS</div>
        ${tricks.map(([name, kb, tch]) => `<div class="trick-row"><b>${name}</b><span>${touch ? tch : kb}</span></div>`).join('')}
      </div>`;
  }

  private buildFinishModalHtml(): string {
    const data = this.finishModalData!;
    const st = data.stats;
    const meta = getZoneMeta(st.zoneId);
    const doneCount = meta.challenges.filter((c) => this.engine.profile.completedChallenges[c.id]).length;
    const curIdx = ZONES.findIndex((z) => z.id === st.zoneId);
    const nextZone = ZONES[(curIdx + 1) % ZONES.length];
    const medal = this.engine.getMedalFor(st.zoneId, st.finishTime);
    const medalName = medal ? `${medal.toUpperCase()} MEDAL` : 'FINISHED';
    const row = (m: MedalName): string =>
      `<div class="fin-target ${st.finishTime <= meta.medals[m] ? 'hit' : ''}"><span class="h2-medal ${m}"></span>${formatTime(meta.medals[m])}</div>`;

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
      .map(([n, one, many]) => `<span><b>${n}</b> ${n === 1 ? one : many}</span>`)
      .join('');

    // The medal one step up from this run, and how far away it was.
    const chase: MedalName | null = medal === 'gold' ? null : medal === 'silver' ? 'gold' : medal === 'bronze' ? 'silver' : 'bronze';
    const chaseHtml = chase
      ? `<span class="h2-medal ${chase}"></span>Next medal: <b>${Math.max(0.01, st.finishTime - meta.medals[chase]).toFixed(2)} s faster</b> for ${chase}`
      : `<span class="h2-medal gold"></span>Gold in the bag. Nothing left to chase but your own time.`;

    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window fin" style="width:min(600px,94vw)">
          <div class="fin-head" style="--zone:${meta.accent}">
            <div class="fin-medal ${medal ?? 'none'}"></div>
            <div>
              <div class="fin-zone">${meta.name}</div>
              <div class="fin-time">${formatTime(st.finishTime)}</div>
              <div class="fin-sub">${medalName}${data.newRecord ? ' · NEW PERSONAL BEST' : ''}</div>
            </div>
            <div class="coin-pill" style="margin-left:auto"><span class="coin-dot"></span> +${data.coinsEarned}</div>
          </div>
          <div class="panel-body">
            <div class="fin-targets">${row('gold')}${row('silver')}${row('bronze')}</div>
            <div class="fin-chase${chase ? '' : ' done'}">${chaseHtml}</div>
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
            <div class="fin-tricks"><span class="fin-tricks-lbl">TRICKS THIS RUN</span>${trickLine || '<span class="none">None yet. Try a whip off the next lip.</span>'}</div>
            <div class="fin-actions">
              ${this.engine.replays[0] ? `<button class="btn" data-finish-act="watch-replay">WATCH REPLAY</button>` : ''}
              <button class="btn" data-finish-act="menu">MENU</button>
              <button class="btn accent" data-finish-act="next" data-next-zone="${nextZone.id}">NEXT: ${nextZone.name}</button>
              <button class="btn lime" data-finish-act="retry">RIDE AGAIN</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private bindPauseAndFinishEvents(): void {
    this.root.querySelectorAll('[data-pause-act]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = (el as HTMLElement).dataset.pauseAct;
        if (act === 'resume') this.engine.togglePause(false);
        if (act === 'restart') this.engine.restartRun();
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
        // Sideways steers, and the rider's body follows the bars a little (grip in berms, whips in the air).
        // Hard over against the rim is a deliberate full lean: in the air that is what starts a 360.
        const hardOver = Math.abs(nx) > SPIN_RIM;
        touch.steer = -nx;
        touch.lean = hardOver ? -Math.sign(nx) : -nx * 0.4;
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
          <div class="hud-card pointer-auto">
            <div class="hud-zone-label">REPLAY VIEWER</div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:1.15rem">${rep.zoneName} · ${getBikeById(rep.bikeId).name}</div>
          </div>
          <button class="btn danger pointer-auto" id="rep-exit">EXIT REPLAY</button>
        </div>
      </div>

      <div class="replay-bar pointer-auto">
        <div class="replay-row">
          <input id="rep-scrub" type="range" min="0" max="${maxT}" step="0.05" value="${this.engine.replayTime}" style="flex:1" />
          <span id="rep-time" style="font-family:var(--font-display);min-width:95px;text-align:right">0.0s / ${maxT.toFixed(1)}s</span>
        </div>
        <div class="replay-row">
          <div style="display:flex;gap:6px">
            <button class="btn accent" id="rep-play">${this.engine.replayPlaying ? 'PAUSE' : 'PLAY'}</button>
            ${speeds
              .map(
                (sp) =>
                  `<button class="pill-btn ${this.engine.replaySpeed === sp ? 'active' : ''}" data-rep-spd="${sp}">${sp}x</button>`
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
