// Shared helpers for the navigation tests: headless Chromium, a simulated standard gamepad, waits.
import { createRequire } from 'module';
const HOME = process.env.HOME;
const require = createRequire(`${HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');

export const CHROME = process.env.CHROME ||
  `${HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`;

// Software GL by default. LOAMLINE_GL=gpu renders on the machine's GPU through Vulkan instead (run
// under `sg render -c "sg video -c '...'"` on the RX 480 box), for when software GL is too slow under load.
const GL = process.env.LOAMLINE_GL === 'gpu'
  ? ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE', '--enable-gpu']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export async function launch(opts = {}) {
  return chromium.launch({
    executablePath: CHROME,
    args: [...GL, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(opts.args ?? [])],
  });
}

/** A fake standard-mapped pad driven from the test through window.__pad. */
export const PAD_INIT = () => {
  const btns = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
  const pad = { id: 'Test pad (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: btns, timestamp: 0 };
  window.__pad = pad;
  window.__padOn = false;
  navigator.getGamepads = () => (window.__padOn ? [pad, null, null, null] : [null, null, null, null]);
};

export const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

export function padApi(page) {
  const set = (i, v) => page.evaluate(([i, v]) => { window.__padOn = true; const b = window.__pad.buttons[i]; b.pressed = v; b.value = v ? 1 : 0; window.__pad.timestamp++; }, [i, v]);
  return {
    // A tap: held for two polls of the page, like a thumb on a real pad.
    async press(i) {
      await set(i, true);
      await waitFrames(page, 2, 0);
      await set(i, false);
      await waitFrames(page, 2, 0);
    },
    down: (i) => set(i, true),
    up: (i) => set(i, false),
    axis: (i, v) => page.evaluate(([i, v]) => { window.__padOn = true; window.__pad.axes[i] = v; window.__pad.timestamp++; }, [i, v]),
    on: () => page.evaluate(() => { window.__padOn = true; }),
  };
}

/** Wait until at least n animation frames AND ms milliseconds have passed (software GL is slow). */
export async function waitFrames(page, n = 2, ms = 0) {
  await page.evaluate(([n, ms]) => new Promise((res) => {
    const t0 = performance.now();
    let k = 0;
    const tick = () => { k++; if (k >= n && performance.now() - t0 >= ms) res(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), [n, ms]);
}

export async function waitReady(page) {
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world && !!window.loamlineNav, null, { timeout: 180000 });
}
