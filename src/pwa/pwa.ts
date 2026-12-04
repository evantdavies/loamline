/**
 * Installable and offline (page side).
 *
 * - Registers sw.js (production builds, secure contexts only: on the plain-http LAN host it simply
 *   does not register). The worker itself is src/pwa/service-worker.js, built by tools/pwa/swPlugin.ts.
 * - Update notice: when a new worker takes over a page that was already running, a small
 *   "Updated: Reload" note appears, only in the menu and never in a ride or a multiplayer room.
 *   Nothing ever reloads by itself.
 * - Install: keeps the browser's install prompt (beforeinstallprompt) for a menu entry, shows a
 *   one-line Add to Home Screen hint on iOS Safari, and nothing once running installed.
 * - Kill switch: a build made with LOAMLINE_SW=off unregisters every worker and deletes the caches.
 */
import type { GameEngine } from '../engine/GameEngine';
import './pwa.css';

const BUILD = String(import.meta.env.VITE_LOAMLINE_BUILD || 'dev');
const KILLED = String(import.meta.env.VITE_LOAMLINE_SW || '').toLowerCase() === 'off';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let installEvent: InstallPromptEvent | null = null;
let rerender: () => void = () => {};

export function runningInstalled(): boolean {
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

function iosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

/** Main-menu entry: Install where the browser offers it, a hint on iOS Safari, nothing when installed. */
export function installNavHtml(): string {
  if (runningInstalled()) return '';
  if (installEvent) {
    return `
          <button class="nav-btn pwa-install" data-pwa="install">
            <div class="nav-btn-main">
              <span class="nav-title">Install</span>
              <span class="nav-sub">Home screen · full screen · rides offline</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>`;
  }
  if (iosSafari()) {
    return `
          <div class="nav-btn pwa-ios" role="note">
            <div class="nav-btn-main">
              <span class="nav-title">Add to Home Screen</span>
              <span class="nav-sub">In Safari tap Share <span aria-hidden="true">⎋</span>, then “Add to Home Screen”</span>
            </div>
          </div>`;
  }
  return '';
}

export function bindInstall(root: HTMLElement): void {
  root.querySelector('[data-pwa="install"]')?.addEventListener('click', () => {
    const ev = installEvent;
    if (!ev) return;
    installEvent = null;
    ev.prompt()
      .then(() => ev.userChoice)
      .catch(() => null)
      .finally(() => rerender());
  });
}

export function initPwa(engine: GameEngine, onChange: () => void): void {
  rerender = onChange;
  document.documentElement.dataset.build = BUILD;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e as InstallPromptEvent;
    rerender();
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    rerender();
  });

  // The build label in the menu corner (handy when a player reports a problem).
  const tag = document.createElement('div');
  tag.className = 'pwa-build';
  tag.setAttribute('aria-hidden', 'true');
  tag.textContent = `build ${BUILD}`;
  document.body.appendChild(tag);

  const notice = document.createElement('div');
  notice.className = 'pwa-update';
  notice.setAttribute('role', 'status');
  notice.setAttribute('data-fnav-extra', '');
  notice.innerHTML = `<span><b>Updated</b> · a new version is ready</span><button class="btn btn-sm lime" data-pwa="reload">Reload</button><button class="pwa-x" data-pwa="later" aria-label="Later">✕</button>`;
  document.body.appendChild(notice);
  let updateReady = false;
  let dismissed = false;
  const calm = (): boolean => engine.mode === 'menu' && engine.net.state.status === 'idle' && !engine.spectating;
  const sync = (): void => {
    const menu = engine.mode === 'menu';
    document.body.classList.toggle('pwa-menu', menu);
    notice.classList.toggle('on', updateReady && !dismissed && calm());
  };
  notice.querySelector('[data-pwa="reload"]')?.addEventListener('click', () => {
    if (calm()) window.location.reload();
  });
  notice.querySelector('[data-pwa="later"]')?.addEventListener('click', () => {
    dismissed = true;
    sync();
  });
  engine.events.on((e) => {
    if (e.type === 'mode') sync();
  });
  setInterval(sync, 2000);
  sync();

  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  const sw = navigator.serviceWorker;

  if (KILLED) {
    sw.getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('loamline-')).map((k) => caches.delete(k))))
        .catch(() => {});
    }
    return;
  }

  const hadController = !!sw.controller;
  sw.addEventListener('controllerchange', () => {
    // First install takes control of a fresh page: that is not an update.
    if (!hadController) return;
    updateReady = true;
    sync();
  });

  let reg: ServiceWorkerRegistration | null = null;
  let lastCheck = Date.now();
  const register = (): void => {
    sw.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((r) => {
        reg = r;
      })
      .catch((err) => console.warn('service worker not registered', err));
  };
  // After the page has loaded, or a few seconds in if something (a slow web font) holds up `load`.
  let registered = false;
  const once = (): void => {
    if (registered) return;
    registered = true;
    register();
  };
  if (document.readyState === 'complete') once();
  else {
    window.addEventListener('load', once, { once: true });
    window.setTimeout(once, 5000);
  }

  // A long-open tab still learns about new versions: check when it comes back after a while.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !reg || Date.now() - lastCheck < 30 * 60 * 1000) return;
    lastCheck = Date.now();
    reg.update().catch(() => {});
  });
}
