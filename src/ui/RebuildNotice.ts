/**
 * The one-time "trails rebuilt" notice in the main menu (never mid-ride).
 *
 * `profile.rebuildNotice` is set by the saved-data migration (src/data/migration.ts) when a returning
 * player first loads the overhauled version. The card sits above the menu buttons until the player
 * dismisses it; dismissing clears the flag and saves the profile, so it is shown once.
 */
import './rebuildNotice.css';
import type { PlayerProfile } from '../types';
import { clearRebuildNotice, REBUILD_NOTICE_TEXT, REBUILD_NOTICE_TITLE, SINGLETRACK_NOTICE_TEXT, SINGLETRACK_NOTICE_TITLE } from '../data/migration';
import { saveProfile } from '../data/storage';

/** The card's HTML, or '' when there is nothing to say. */
export function rebuildNoticeHtml(profile: PlayerProfile): string {
  const n = profile.rebuildNotice;
  if (n !== true && n !== 'singletrack') return '';
  const title = n === true ? REBUILD_NOTICE_TITLE : SINGLETRACK_NOTICE_TITLE;
  const text = n === true ? REBUILD_NOTICE_TEXT : SINGLETRACK_NOTICE_TEXT;
  return `
          <div class="rb-notice" role="status">
            <div class="rb-notice-text">
              <strong>${title}</strong>
              <span>${text}</span>
            </div>
            <button class="btn rb-notice-ok" data-rebuild-ok>Got it</button>
          </div>`;
}

/** Bind the dismiss button after the menu was drawn; `rerender` redraws the menu without the card. */
export function bindRebuildNotice(root: HTMLElement, profile: PlayerProfile, rerender: () => void): void {
  root.querySelector('[data-rebuild-ok]')?.addEventListener('click', () => {
    clearRebuildNotice(profile);
    saveProfile(profile);
    rerender();
  });
}
