/**
 * Settings → Controls: the keyboard bindings, with the pad and touch layouts beside them.
 *
 * Every riding action takes up to two keys. Pick a slot (click, Enter, pad A, tap), then press a key;
 * Esc cancels and the prompt can also clear the slot. A key already in use moves to the new action,
 * and the action that had it keeps its other key or takes this slot's old one (a swap); the page
 * says which. Menu keys (Esc, P, Enter, Tab) and the browser's own keys and combinations cannot be
 * bound. "Reset to defaults" puts back the table in src/input/bindings.ts.
 *
 * The page is its own layer on top of whatever is showing (the main menu, the settings card, the
 * pause menu), mounted outside the UI root so the screens under it can redraw freely. Openers are
 * any element with `data-ctl-open`, handled by one delegated listener. The table is saved in the
 * profile (`settings.keyBindings`, absent = defaults).
 */
import './controls.css';
import type { GameEngine } from '../engine/GameEngine';
import {
  BIND_ACTIONS,
  MAX_KEYS,
  actionInfo,
  assignKey,
  bindingsToSave,
  cleanBindings,
  clearKey,
  defaultBindings,
  isDefault,
  kbd,
  keyBlocked,
  keyLabel,
  keyName,
  setActiveBindings,
  setLayoutNames,
  type ActionInfo,
  type BindAction,
  type KeyBindings,
} from '../input/bindings';

const GROUPS: { id: ActionInfo['group']; title: string }[] = [
  { id: 'ride', title: 'Ride' },
  { id: 'body', title: 'Body & whips' },
  { id: 'tricks', title: 'Air tricks' },
  { id: 'run', title: 'Run' },
];

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

export class ControlsUI {
  private host: HTMLElement | null = null;
  private binds: KeyBindings;
  private bindSrc: unknown;
  /** The slot waiting for a key, if any. */
  private listen: { action: BindAction; slot: number } | null = null;
  /** The last thing that happened, said under the title. */
  private note = '';
  private noteKind: 'info' | 'warn' = 'info';
  /** Focus to put back on the opener when the page closes. */
  private opener: HTMLElement | null = null;

  /** `onClose`: the screens under the page may name keys that just changed. */
  constructor(
    private engine: GameEngine,
    private onClose: () => void = () => {}
  ) {
    this.bindSrc = engine.profile.settings.keyBindings;
    this.binds = cleanBindings(this.bindSrc);
    setActiveBindings(this.binds);
    // Openers anywhere (main menu, settings card, pause settings): one listener, so redraws never lose it.
    document.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-ctl-open]');
      if (!t) return;
      e.preventDefault();
      this.open(t);
    });
    // Capture phase on the window: while a slot listens, the key is ours alone (not the menus', not the ride's).
    window.addEventListener('keydown', this.onKeyCapture, true);
    // Names from the keyboard's own layout where the browser offers them (an AZERTY KeyW reads Z).
    const kb = (navigator as unknown as { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard;
    kb?.getLayoutMap?.()
      .then((map) => {
        setLayoutNames(map);
        if (this.host) this.draw();
      })
      .catch(() => {});
  }

  /** True while the page is up. */
  public get isOpen(): boolean {
    return !!this.host;
  }

  /** The bindings in use; picks up a profile whose table changed under us. */
  public bindings(): KeyBindings {
    const src = this.engine.profile.settings.keyBindings;
    if (src !== this.bindSrc) {
      this.bindSrc = src;
      this.binds = cleanBindings(src);
      setActiveBindings(this.binds);
    }
    return this.binds;
  }

  public open(from: HTMLElement | null = null): void {
    this.bindings();
    this.opener = from;
    this.listen = null;
    this.note = '';
    if (!this.host) {
      this.host = document.createElement('div');
      this.host.className = 'ctl-host';
      document.body.appendChild(this.host);
    }
    this.draw();
  }

  public close(): void {
    if (!this.host) return;
    this.listen = null;
    this.host.remove();
    this.host = null;
    const back = this.opener;
    this.opener = null;
    this.onClose();
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- the briefing's keyboard rows

  /** The first-ride briefing's keyboard rows, in the rider's own keys. */
  public briefingRowsHtml(row: (keys: string, title: string, text: string) => string): string {
    this.bindings();
    const k = keyLabel;
    return (
      row(`${kbd('pedal')}${kbd('steerLeft')}${kbd('brake')}${kbd('steerRight')}`, 'Left hand rides the bike', 'Pedal, brake, and smoothly carve the bars.') +
      row(
        `${kbd('leanLeft')}${kbd('stoppie')}${kbd('manual')}${kbd('leanRight')}`,
        'Right hand moves your body',
        `Lean into berms with ${k('leanLeft')} ${k('leanRight')}. Hold ${k('manual')} to manual, ${k('stoppie')} + ${k('brake')} to stoppie. For a whip, lean ${k('leanLeft')} or ${k('leanRight')} as you leave a lip and turn the bars into it with ${k('steerLeft')} or ${k('steerRight')}; let go at the top and it comes back straight before you land.`
      ) +
      row(kbd('hop'), 'Hop', 'Hold to crouch, release to pop — over logs, or off a lip for extra height.') +
      row(kbd('pump'), 'Pump', 'Hold down the back of rollers and landings for free speed.') +
      row(
        `${kbd('barspin')}${kbd('tabletop')}${kbd('noHander')}`,
        'Mid-air tricks',
        `${k('barspin')} barspin, hold ${k('tabletop')} tabletop, hold ${k('noHander')} no-hander. Hold ${k('pump')} and lean ${k('leanLeft')} or ${k('leanRight')} to spin a 360.`
      ) +
      row(kbd('rewind'), 'Rewind', `Crashed, or want that jump again? ${k('rewind')} puts you back up the trail, rolling. Keys: Settings → Controls.`)
    );
  }

  // ---------------------------------------------------------------- drawing

  private draw(): void {
    if (!this.host) return;
    this.host.innerHTML = this.pageHtml();
    this.wire();
  }

  private slotHtml(a: ActionInfo, slot: number): string {
    const code = this.binds[a.id][slot];
    const listening = this.listen && this.listen.action === a.id && this.listen.slot === slot;
    const label = code ? esc(keyName(code)) : '+';
    const aria = `${a.label}, key ${slot + 1}: ${code ? keyName(code) : 'none'}. Press to change.`;
    // A second slot only once the first has a key: no gaps.
    const off = slot > this.binds[a.id].length;
    // (A fixed id: focus stays on the slot when the page redraws with its new key.)
    return `<button type="button" id="ctl-slot-${a.id}-${slot}" class="ctl-slot${code ? '' : ' empty'}${listening ? ' listening' : ''}" data-ctl-slot="${a.id}:${slot}" aria-label="${esc(aria)}"${off ? ' disabled' : ''}>${label}</button>`;
  }

  private rowsHtml(): string {
    return GROUPS.map((g) => {
      const rows = BIND_ACTIONS.filter((a) => a.group === g.id)
        .map(
          (a) => `
          <div class="ctl-row${this.binds[a.id].length ? '' : ' unbound'}">
            <div class="ctl-act"><b>${esc(a.label)}</b><span>${esc(a.note)}</span></div>
            <div class="ctl-slots">${Array.from({ length: MAX_KEYS }, (_, i) => this.slotHtml(a, i)).join('')}</div>
          </div>`
        )
        .join('');
      return `<section class="ctl-group"><h3>${g.title}</h3>${rows}</section>`;
    }).join('');
  }

  private pageHtml(): string {
    const dflt = isDefault(this.binds);
    const listen = this.listen;
    const prompt = listen
      ? `<div class="ctl-listen pointer-auto" data-fnav-layer role="dialog" aria-modal="true" aria-label="Press a key">
           <div class="ctl-listen-card">
             <div class="panel-eyebrow">${esc(actionInfo(listen.action).label)} · key ${listen.slot + 1}</div>
             <div class="ctl-listen-big">Press a key</div>
             <p>Esc cancels. Menu keys (Esc, P, Enter, Tab) and Ctrl / Alt / ⌘ combinations can't be used.</p>
             <div class="ctl-listen-acts">
               ${this.binds[listen.action][listen.slot] ? '<button type="button" class="btn" data-ctl="clear">Clear this key</button>' : ''}
               <button type="button" class="btn lime" data-ctl="cancel" data-fnav-back data-fnav-default>Cancel</button>
             </div>
           </div>
         </div>`
      : '';
    return `
      <div class="panel-backdrop pointer-auto ctl-veil" role="dialog" aria-modal="true" aria-label="Controls">
        <div class="panel-window ctl-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">SETTINGS · INPUT</div>
              <h2>Controls</h2>
            </div>
            <div class="ctl-head-acts">
              <button type="button" class="btn" data-ctl="reset"${dflt ? ' disabled' : ''}>Reset to defaults</button>
              <button type="button" class="btn ghost-close" data-ctl="close" data-fnav-back>← Back</button>
            </div>
          </div>
          <div class="ctl-note ${this.noteKind}" role="status" aria-live="polite">${this.note ? esc(this.note) : 'Pick a key slot, then press the key you want. Up to two keys per action.'}</div>
          <div class="panel-body ctl-body">
            <div class="ctl-keys">
              <div class="ctl-keys-head"><h3>Keyboard</h3><span>${dflt ? 'Default keys' : 'Your keys'}</span></div>
              ${this.rowsHtml()}
            </div>
            <div class="ctl-side">
              <div class="control-card">
                <h3>Whips and 360s</h3>
                <div class="riding-guide-notes ctl-guide">
                  <p><strong>Whip:</strong> lean ${kbd('leanLeft')} or ${kbd('leanRight')} as you leave the lip: the bike kicks out at once. Turn the bars the same way with ${kbd('steerLeft')} or ${kbd('steerRight')} and it goes further and quicker; turn them against it to bring it back. Let go by the top of the jump and it comes back straight for the landing. Held too long, you land sideways.</p>
                  <p><strong>360:</strong> hold ${kbd('pump')} and lean ${kbd('leanLeft')} or ${kbd('leanRight')} in the air, on a big jump.</p>
                </div>
              </div>
              <div class="control-card">
                <h3>Gamepad</h3>
                <div class="bind-row"><span>Pedal · Brake</span><span class="bind-key">RT · LT</span></div>
                <div class="bind-row"><span>Steer · bars in the air</span><span class="bind-key">Left stick</span></div>
                <div class="bind-row"><span>Carve · whip</span><span class="bind-key">Right stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual · stoppie · flips</span><span class="bind-key">Right stick ▼ ▲</span></div>
                <div class="bind-row"><span>Bunny hop</span><span class="bind-key">A / Cross</span></div>
                <div class="bind-row"><span>Pump</span><span class="bind-key">LB / L1</span></div>
                <div class="bind-row"><span>360 (in the air)</span><span class="bind-key">LB + right stick ◄ ►</span></div>
                <div class="bind-row"><span>Barspin · tabletop</span><span class="bind-key">X · B</span></div>
                <div class="bind-row"><span>No-hander</span><span class="bind-key">Click a stick</span></div>
                <div class="bind-row"><span>Camera · rewind</span><span class="bind-key">Y · RB</span></div>
                <div class="bind-row"><span>Pause · bell</span><span class="bind-key">Start · d-pad ▲</span></div>
              </div>
              <div class="control-card">
                <h3>Touch</h3>
                <div class="bind-row"><span>Steer · whip in the air</span><span class="bind-key">Stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual · stoppie · flips</span><span class="bind-key">Stick ▼ ▲</span></div>
                <div class="bind-row"><span>Pedal, brake, hop, pump</span><span class="bind-key">Right pad</span></div>
                <div class="bind-row"><span>360 (in the air)</span><span class="bind-key">PUMP + stick ◄ ►</span></div>
                <div class="bind-row"><span>Barspin · tabletop · no-hander</span><span class="bind-key">SPIN · TABLE · HANDS</span></div>
                <div class="bind-row"><span>Rewind</span><span class="bind-key">↺</span></div>
                <div class="bind-row"><span>Tilt steering</span><span class="bind-key">Settings toggle</span></div>
              </div>
              <div class="control-card">
                <h3>Always</h3>
                <div class="bind-row"><span>Pause · menus back</span><span class="bind-key">Esc · P</span></div>
                <div class="bind-row"><span>Menus: move · press</span><span class="bind-key">Arrows · Enter</span></div>
                <div class="bind-row"><span>Switch tabs</span><span class="bind-key">Q · E</span></div>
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${prompt}`;
  }

  private wire(): void {
    const host = this.host;
    if (!host) return;
    host.querySelectorAll<HTMLElement>('[data-ctl-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const [action, slot] = (el.dataset.ctlSlot ?? '').split(':');
        if (!BIND_ACTIONS.some((a) => a.id === action)) return;
        this.listen = { action: action as BindAction, slot: Number(slot) || 0 };
        this.draw();
      });
    });
    host.querySelectorAll<HTMLElement>('[data-ctl]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = el.dataset.ctl;
        if (act === 'close') this.close();
        else if (act === 'cancel') this.stopListening('');
        else if (act === 'clear') this.clearSlot();
        else if (act === 'reset') this.reset();
      });
    });
    // A tap on the dimmed page around the prompt cancels it.
    host.querySelector('.ctl-listen')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.stopListening('');
    });
  }

  // ---------------------------------------------------------------- editing

  private onKeyCapture = (e: KeyboardEvent): void => {
    if (!this.host || !this.listen) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') {
      this.stopListening('');
      return;
    }
    const why = keyBlocked(e.code, { ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey });
    if (why) {
      this.say(`${why}: pick another key, or Esc to cancel.`, 'warn');
      this.draw();
      return;
    }
    const { action, slot } = this.listen;
    const res = assignKey(this.binds, action, slot, e.code);
    this.listen = null;
    const label = actionInfo(action).label;
    if (res.orphaned) this.say(res.note, 'warn');
    else this.say(res.note || `${label}: ${keyName(e.code)}.`, 'info');
    this.store(res.bindings);
  };

  private stopListening(note: string): void {
    this.listen = null;
    this.note = note;
    this.draw();
  }

  private clearSlot(): void {
    if (!this.listen) return;
    const { action, slot } = this.listen;
    const had = this.binds[action][slot];
    this.listen = null;
    const next = clearKey(this.binds, action, slot);
    const left = next[action].length;
    this.say(`${actionInfo(action).label}: ${had ? keyName(had) : 'key'} cleared.${left ? '' : ' It has no key now.'}`, left ? 'info' : 'warn');
    this.store(next);
  }

  private reset(): void {
    this.listen = null;
    this.say('Every key is back to its default.', 'info');
    this.store(defaultBindings());
  }

  private say(note: string, kind: 'info' | 'warn'): void {
    this.note = note;
    this.noteKind = kind;
  }

  private store(next: KeyBindings): void {
    const st = this.engine.profile.settings;
    const saved = bindingsToSave(next);
    if (saved) st.keyBindings = saved;
    else delete st.keyBindings;
    this.bindSrc = st.keyBindings;
    this.binds = cleanBindings(st.keyBindings);
    setActiveBindings(this.binds);
    this.engine.input.syncBindings(st);
    this.engine.applySettings();
    this.draw();
  }
}
