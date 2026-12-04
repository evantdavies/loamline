// In-game check of split lines through the real engine (dev server, software WebGL):
//   URL=http://127.0.0.1:5210/ ZONES=red_mesa node tests/lines/engine-check.mjs
//   GRID=1 ZONES=honey_run,... node tests/lines/engine-check.mjs   (multiplayer start-grid check only)
// For each zone: ride with the debugSim autopilot holding the hard lane, then the safe lane, and
// report time, crashes, medal, score and the 'line' events; then rewind from inside a split and
// check the bike lands on the trail before the split, not on the island.
import { createRequire } from 'module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const zones = (process.env.ZONES || 'red_mesa').split(',');
const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.goto(url);
  const ready = async (zone) => {
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
        await page.evaluate(() => { const e = window.loamline; e.profile.settings.postFx = false; e.profile.settings.shadows = false; e.applySettings(); });
        await page.evaluate((z) => window.loamline.startZone(z), zone);
        await page.waitForFunction((z) => window.loamline && window.loamline.world && window.loamline.mode === 'riding' && window.loamline.world.zoneId === z, zone, { timeout: 120000 });
        return;
      } catch (err) {
        console.log('retry', zone, String(err).slice(0, 100));
      }
    }
  };
  if (process.env.GRID) {
    // Multiplayer start grid: all eight slots on every trail on rideable ground, clear of any split.
    for (const zone of zones) {
      await ready(zone);
      const g = await page.evaluate(() => {
        const e = window.loamline;
        const w = e.world;
        const tr = w.trail;
        const firstSplit = tr.splits.length ? tr.splits[0].s0 : Infinity;
        const bad = [];
        let maxS = 0;
        for (let k = 0; k < 8; k++) {
          const p = e.gridSlotPose(k);
          const gi = w.sampleGround(p.x, p.z, 1e6);
          const loc = tr.locate(p.x, p.z, 20);
          maxS = Math.max(maxS, loc ? loc.s : 0);
          if (!(gi.onStructure || gi.onTrail)) bad.push(`slot ${k} off the trail`);
          if (!loc || tr.splitAt(loc.s) || loc.s > firstSplit - 20) bad.push(`slot ${k} at s=${loc && loc.s.toFixed(1)} near a split`);
          if (Math.abs(p.y - gi.height) > 0.1) bad.push(`slot ${k} not on the ground`);
        }
        return { firstSplit: Math.round(firstSplit), gridMaxS: +maxS.toFixed(1), bad };
      });
      console.log(zone, 'grid:', JSON.stringify(g));
    }
  }
  for (const zone of process.env.GRID ? [] : zones) {
    for (const lane of ['hard', 'safe']) {
      await ready(zone);
      const r = await page.evaluate((ln) => {
        const e = window.loamline;
        const lines = [];
        const off = e.events.on((ev) => { if (ev.type === 'line') lines.push(ev); });
        e.debugLane = ln;
        let guard = 0;
        while (!e.runStats.finished && guard++ < 160) e.debugSim(1, {}, 12);
        off();
        e.debugLane = 'safe';
        const rs = e.runStats;
        return { lane: ln, finished: rs.finished, time: +rs.finishTime.toFixed(2), crashes: rs.crashes, score: Math.round(rs.score), medal: e.lastMedal, linesRidden: rs.linesRidden ?? 0, hardLines: rs.hardLines ?? 0, lines: lines.map((l) => `${l.name}${l.hard ? '(hard)' : ''}${l.clean ? ' clean' : ''} +${l.points}`) };
      }, lane);
      console.log(zone, JSON.stringify(r));
    }
    await ready(zone);
    const rw = await page.evaluate(() => {
      const e = window.loamline;
      const tr = e.world.trail;
      const out = [];
      for (const sp of tr.splits) {
        e.debugWarp(sp.coreStart + (sp.coreEnd - sp.coreStart) / 2, 8);
        e.respawnAtCheckpoint();
        const s = e.physics.state;
        const loc = tr.locate(s.x, s.z, 20);
        out.push({ split: sp.index, s0: Math.round(sp.s0), respawnS: Math.round(loc.s), lat: +loc.lat.toFixed(2), island: tr.laneAt(loc.s, loc.lat)?.lane === 'island' });
      }
      return out;
    });
    console.log(zone, 'rewind from mid-split:', JSON.stringify(rw));
    // Riding hints through the first split, placed in each lane with placeAt (the engine's own hint code).
    await ready(zone);
    const hints = await page.evaluate(() => {
      const e = window.loamline;
      const sp = e.world.trail.splits[0];
      if (!sp) return null;
      e.runStarted = true;
      const out = {};
      for (const lane of ['safe', 'hard']) {
        const seen = [];
        for (let s = sp.s0 - 25; s < sp.coreEnd; s += 4) {
          e.placeAt(s, 12, lane);
          e.debugSim(0.02, {}, 0); // one physics step so trailS is current
          const h = e.computeHint(e.physics.state).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
          if (h && seen[seen.length - 1] !== h) seen.push(h);
        }
        out[lane] = seen;
      }
      return out;
    });
    console.log(zone, 'hints:', JSON.stringify(hints));
  }
  console.log(errors.length ? errors.slice(0, 10).join('\n') : 'no page errors');
} finally {
  await browser.close();
}
