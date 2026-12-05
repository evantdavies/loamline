// First, before any trail is built: the same Math on every browser, so world-board runs re-run
// exactly on the server (src/verify/detmath.ts).
import './verify/detmath';
import './style.css';
import { GameEngine } from './engine/GameEngine';
import { UIManager } from './ui/UIManager';
import { FocusNav } from './ui/FocusNav';
import { initPwa } from './pwa/pwa';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const visorMudEl = document.getElementById('visor-mud-layer');
const uiRoot = document.getElementById('ui-layer') as HTMLElement;

let ui: UIManager | null = null;

const engine = new GameEngine(canvas, visorMudEl, {
  onHudUpdate: () => ui?.updateHud(),
  onModeChange: (mode) => ui?.onModeChange(mode),
  onRunFinished: (stats, newRecord, coinsEarned) => ui?.onRunFinished(stats, newRecord, coinsEarned),
  onPauseChange: (paused) => ui?.onPauseChange(paused),
  onProfileChange: () => ui?.onDataChanged(),
  onReplaysChange: () => ui?.onDataChanged(),
  onLoading: (zone) => ui?.showLoading(zone),
  onNetChange: () => ui?.onNetChange(),
  onNetEvent: (event) => ui?.onNetEvent(event),
});

ui = new UIManager(uiRoot, engine);
// Pad and keyboard navigation for every screen (src/ui/FocusNav.ts).
new FocusNav(engine);
// Install, offline (service worker) and the update notice (src/pwa/pwa.ts).
initPwa(engine, () => ui?.onDataChanged());

// Cleanly expose for debugging if needed
(window as unknown as { loamline?: GameEngine }).loamline = engine;
(window as unknown as { loamlineUi?: UIManager }).loamlineUi = ui;
