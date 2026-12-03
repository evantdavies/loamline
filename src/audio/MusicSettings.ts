/** The music volume row in the settings screen. UIManager places the row and calls the binder. */
import type { GameEngine } from '../engine/GameEngine';
import type { GameSettings } from '../types';
import { musicVolumeSetting } from './Music';

const label = (v: number): string => (v <= 0 ? 'Off' : `${Math.round(v * 100)}%`);

export function musicSettingRowHtml(s: GameSettings): string {
  const v = musicVolumeSetting(s.musicVolume);
  return `
            <div class="setting-row">
              <div>
                <div class="setting-label">Music Volume <span class="setting-val" id="val-music">${label(v)}</span></div>
                <div class="setting-sub">Generated score that follows your riding. 0 turns it off</div>
              </div>
              <input id="set-music" class="ui-range" type="range" min="0" max="1" step="0.05" value="${v}" aria-label="Music volume" />
            </div>`;
}

export function bindMusicSetting(root: ParentNode, engine: GameEngine): void {
  const input = root.querySelector<HTMLInputElement>('#set-music');
  if (!input) return;
  const lbl = root.querySelector('#val-music');
  input.addEventListener('input', () => {
    const v = musicVolumeSetting(parseFloat(input.value));
    engine.profile.settings.musicVolume = v;
    if (lbl) lbl.textContent = label(v);
    // A slider drag is a user gesture: make sure audio is unlocked so music can start right away.
    engine.sound.unlock();
    engine.applySettings();
  });
}
