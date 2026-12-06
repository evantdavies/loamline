/**
 * Keyboard bindings: which keys do what while riding.
 *
 * Pure (no DOM, no three.js). InputManager reads the keys through these tables, the Controls page
 * (src/ui/ControlsUI.ts) edits them, and every line of text that names a key (HUD hints, the skills
 * park cards, the briefing, task lines) asks here for the rider's own key.
 *
 * Keys are `KeyboardEvent.code` values (where the key is on the keyboard, not what is printed on it),
 * up to two per action. The profile keeps the player's table as an optional settings field
 * (`settings.keyBindings`); absent means the defaults below.
 */

export type BindAction =
  | 'pedal'
  | 'brake'
  | 'steerLeft'
  | 'steerRight'
  | 'leanLeft'
  | 'leanRight'
  | 'manual'
  | 'stoppie'
  | 'hop'
  | 'pump'
  | 'barspin'
  | 'tabletop'
  | 'noHander'
  | 'camera'
  | 'rewind'
  | 'restart'
  | 'setMarker'
  | 'gotoMarker'
  | 'map'
  | 'bell';

export type KeyBindings = Record<BindAction, string[]>;

/** Keys per action. */
export const MAX_KEYS = 2;

/**
 * The default keys: the game's keys from before bindings could be changed. One line per action, so
 * a default (the brake, say) is changed here and nowhere else.
 */
export const DEFAULT_BINDINGS: Readonly<KeyBindings> = Object.freeze({
  pedal: ['KeyW'],
  brake: ['KeyS'],
  steerLeft: ['KeyA'],
  steerRight: ['KeyD'],
  leanLeft: ['ArrowLeft', 'KeyJ'],
  leanRight: ['ArrowRight', 'KeyL'],
  manual: ['ArrowDown', 'KeyK'],
  stoppie: ['ArrowUp', 'KeyI'],
  hop: ['Space'],
  pump: ['ShiftLeft', 'ShiftRight'],
  barspin: ['KeyF'],
  tabletop: ['KeyG'],
  noHander: ['KeyH'],
  camera: ['KeyC'],
  rewind: ['KeyR'],
  restart: ['Backspace'],
  setMarker: ['KeyT'],
  gotoMarker: ['KeyY'],
  map: ['KeyM'],
  bell: ['KeyB'],
});

export interface ActionInfo {
  id: BindAction;
  label: string;
  /** What it does, in a few words (shown under the label). */
  note: string;
  group: 'ride' | 'body' | 'tricks' | 'run';
}

/** Every action, in the order the Controls page lists them. */
export const BIND_ACTIONS: readonly ActionInfo[] = [
  { id: 'pedal', label: 'Pedal', note: 'Hold to pedal', group: 'ride' },
  { id: 'brake', label: 'Brake', note: 'Hold to brake', group: 'ride' },
  { id: 'steerLeft', label: 'Steer left', note: 'Turn the bars; in the air, bars for a whip', group: 'ride' },
  { id: 'steerRight', label: 'Steer right', note: 'Turn the bars; in the air, bars for a whip', group: 'ride' },
  { id: 'leanLeft', label: 'Lean / whip left', note: 'Carve on the ground; whip in the air', group: 'body' },
  { id: 'leanRight', label: 'Lean / whip right', note: 'Carve on the ground; whip in the air', group: 'body' },
  { id: 'manual', label: 'Manual · backflip', note: 'Lean back', group: 'body' },
  { id: 'stoppie', label: 'Stoppie · frontflip', note: 'Lean forward (with brake: stoppie)', group: 'body' },
  { id: 'hop', label: 'Bunny hop', note: 'Hold to crouch, let go to pop', group: 'body' },
  { id: 'pump', label: 'Pump · 360', note: 'Pump backsides; in the air with lean: 360', group: 'body' },
  { id: 'barspin', label: 'Barspin', note: 'Tap in the air', group: 'tricks' },
  { id: 'tabletop', label: 'Tabletop', note: 'Hold in the air', group: 'tricks' },
  { id: 'noHander', label: 'No-hander', note: 'Hold in the air', group: 'tricks' },
  { id: 'camera', label: 'Camera', note: 'Cycle the camera', group: 'run' },
  { id: 'rewind', label: 'Rewind', note: 'Back up the trail, rolling', group: 'run' },
  { id: 'restart', label: 'Restart run', note: 'From the top', group: 'run' },
  { id: 'setMarker', label: 'Set marker', note: 'Mark a spot to practise', group: 'run' },
  { id: 'gotoMarker', label: 'Back to marker', note: 'Warp to the marker', group: 'run' },
  { id: 'map', label: 'Course map', note: 'Show or hide the map', group: 'run' },
  { id: 'bell', label: 'Bell', note: 'Ring it (multiplayer)', group: 'run' },
];

const ACTION_IDS = new Set<string>(BIND_ACTIONS.map((a) => a.id));

export function actionInfo(id: BindAction): ActionInfo {
  return BIND_ACTIONS.find((a) => a.id === id)!;
}

/** A copy of the defaults (safe to edit). */
export function defaultBindings(): KeyBindings {
  const out = {} as KeyBindings;
  for (const a of BIND_ACTIONS) out[a.id] = [...DEFAULT_BINDINGS[a.id]];
  return out;
}

// ---- keys that cannot be bound -------------------------------------------------------------------

/** Menu keys: they open, close and work the menus, and pause the ride. */
const MENU_KEYS = new Set(['Escape', 'Tab', 'Enter', 'NumpadEnter', 'KeyP']);
/** Browser and system keys: a ride must never close the tab, reload, go back or open a menu. */
const SYSTEM_KEYS = new Set([
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'OSLeft',
  'OSRight',
  'ContextMenu',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Pause',
  'PrintScreen',
  'Fn',
  'FnLock',
  'Help',
  'Power',
  'Sleep',
  'WakeUp',
  'Eject',
]);

/**
 * Why `code` cannot be bound (pressed with these modifiers), or null if it can. Ctrl / Alt / ⌘
 * combinations are the browser's (Ctrl+W closes the tab), as are the function keys (F5 reloads).
 */
export function keyBlocked(code: string, mods: { ctrl?: boolean; alt?: boolean; meta?: boolean } = {}): string | null {
  if (!code || code === 'Unidentified') return 'That key cannot be read';
  if (code === 'Escape') return 'Esc opens the menu';
  if (code === 'KeyP') return 'P pauses the ride';
  if (MENU_KEYS.has(code)) return `${keyName(code)} works the menus`;
  if (SYSTEM_KEYS.has(code)) return `${keyName(code)} belongs to the browser or the system`;
  if (/^F\d{1,2}$/.test(code)) return 'Function keys belong to the browser';
  if (/^(Browser|Audio|Media|Launch|Lang|Intl(Ro|Yen)?$)/.test(code) && code !== 'IntlBackslash') return 'That key belongs to the browser or the system';
  if (mods.ctrl || mods.alt || mods.meta) return 'Ctrl, Alt and ⌘ combinations belong to the browser';
  return null;
}

// ---- names ---------------------------------------------------------------------------------------

const NAMES: Record<string, string> = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Space: 'Space',
  ShiftLeft: 'Shift',
  ShiftRight: 'R Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'R Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Alt Gr',
  MetaLeft: '⌘',
  MetaRight: '⌘',
  Backspace: 'Backspace',
  Enter: 'Enter',
  NumpadEnter: 'Num Enter',
  Escape: 'Esc',
  Tab: 'Tab',
  CapsLock: 'Caps Lock',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  IntlBackslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  Home: 'Home',
  End: 'End',
  Insert: 'Insert',
  Delete: 'Delete',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num -',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
  NumpadDecimal: 'Num .',
};

/** Printed names from the keyboard's own layout (an AZERTY KeyW is Z), where the browser says. */
let layoutNames: Map<string, string> | null = null;

/** Give names from the keyboard layout (`navigator.keyboard.getLayoutMap()`), code -> printed key. */
export function setLayoutNames(map: Map<string, string> | null): void {
  layoutNames = map;
}

/** What the key is called on screen. */
export function keyName(code: string): string {
  const named = NAMES[code];
  if (named) return named;
  const printed = layoutNames?.get(code);
  if (printed && printed.trim()) return printed.length === 1 ? printed.toUpperCase() : printed;
  let m = /^Key([A-Z])$/.exec(code);
  if (m) return m[1];
  m = /^Digit(\d)$/.exec(code);
  if (m) return m[1];
  m = /^Numpad(\d)$/.exec(code);
  if (m) return `Num ${m[1]}`;
  return code;
}

// ---- cleaning and editing ------------------------------------------------------------------------

const CODE_RE = /^[A-Za-z][A-Za-z0-9]{0,23}$/;

/**
 * A bindings table from anything (saved data): every action present, at most two keys each, only
 * keys that can be bound, no key on two actions (the first action listed keeps it). Missing or
 * unreadable entries get the defaults, unless a default key is already taken.
 */
export function cleanBindings(raw: unknown): KeyBindings {
  if (!raw || typeof raw !== 'object') return defaultBindings();
  const src = raw as Record<string, unknown>;
  const out = {} as KeyBindings;
  const used = new Set<string>();
  const take = (codes: unknown): string[] => {
    const list: string[] = [];
    if (!Array.isArray(codes)) return list;
    for (const c of codes) {
      if (list.length >= MAX_KEYS) break;
      if (typeof c !== 'string' || !CODE_RE.test(c) || keyBlocked(c) || used.has(c)) continue;
      used.add(c);
      list.push(c);
    }
    return list;
  };
  const missing: BindAction[] = [];
  for (const a of BIND_ACTIONS) {
    if (Object.prototype.hasOwnProperty.call(src, a.id) && Array.isArray(src[a.id])) out[a.id] = take(src[a.id]);
    else missing.push(a.id);
  }
  // Actions the saved table does not know (added since): their defaults, where still free.
  for (const id of missing) out[id] = take(DEFAULT_BINDINGS[id]);
  return out;
}

/** True when `b` is exactly the defaults. */
export function isDefault(b: KeyBindings): boolean {
  return BIND_ACTIONS.every((a) => {
    const x = b[a.id] ?? [];
    const d = DEFAULT_BINDINGS[a.id];
    return x.length === d.length && x.every((c, i) => c === d[i]);
  });
}

/** Which action (and slot) has `code`, if any. */
export function findKey(b: KeyBindings, code: string): { action: BindAction; slot: number } | null {
  for (const a of BIND_ACTIONS) {
    const i = (b[a.id] ?? []).indexOf(code);
    if (i >= 0) return { action: a.id, slot: i };
  }
  return null;
}

export interface AssignResult {
  bindings: KeyBindings;
  /** What happened, for the page to say (empty when nothing else changed). */
  note: string;
  /** Another action left with no key at all. */
  orphaned: BindAction | null;
}

/**
 * Put `code` in `action`'s `slot` (0 or 1). If another action had it, that action loses it; if that
 * leaves it with no key, it takes the key this slot had instead (a swap), so nothing is left
 * unbound that was bound. Returns a new table; `b` is not changed.
 */
export function assignKey(b: KeyBindings, action: BindAction, slot: number, code: string): AssignResult {
  const next = cloneBindings(b);
  const mine = next[action];
  const i = Math.max(0, Math.min(MAX_KEYS - 1, slot, mine.length));
  const old = mine[i] ?? null;
  const here = actionInfo(action).label;
  const keyN = keyName(code);
  const owner = findKey(next, code);
  if (owner && owner.action === action) {
    // Already this action's: just move it to the slot asked for.
    if (owner.slot !== i) {
      mine.splice(owner.slot, 1);
      mine.splice(Math.min(i, mine.length), 0, code);
    }
    return { bindings: next, note: '', orphaned: null };
  }
  let note = '';
  let orphaned: BindAction | null = null;
  if (owner) {
    const theirs = next[owner.action];
    const other = actionInfo(owner.action).label;
    if (theirs.length > 1) {
      theirs.splice(owner.slot, 1);
      note = `${keyN} moved from ${other} to ${here}. ${other} keeps ${keyName(theirs[0])}.`;
    } else if (old) {
      theirs[owner.slot] = old;
      note = `Swapped: ${keyN} is now ${here}, ${keyName(old)} is now ${other}.`;
    } else {
      theirs.splice(owner.slot, 1);
      note = `${keyN} moved from ${other} to ${here}. ${other} has no key now.`;
      orphaned = owner.action;
    }
  }
  if (i < mine.length) mine[i] = code;
  else mine.push(code);
  return { bindings: next, note, orphaned };
}

/** Take the key out of `action`'s `slot`. Returns a new table. */
export function clearKey(b: KeyBindings, action: BindAction, slot: number): KeyBindings {
  const next = cloneBindings(b);
  if (slot >= 0 && slot < next[action].length) next[action].splice(slot, 1);
  return next;
}

export function cloneBindings(b: KeyBindings): KeyBindings {
  const out = {} as KeyBindings;
  for (const a of BIND_ACTIONS) out[a.id] = [...(b[a.id] ?? [])];
  return out;
}

/** The table to save: absent when it is the defaults, so a later change of default reaches them. */
export function bindingsToSave(b: KeyBindings): KeyBindings | undefined {
  return isDefault(b) ? undefined : cloneBindings(b);
}

// ---- the rider's bindings, for text that names keys -----------------------------------------------

let active: KeyBindings = defaultBindings();

/** The bindings in use (set by InputManager and the Controls page). */
export function setActiveBindings(b: KeyBindings): void {
  active = b;
}

export function activeBindings(): KeyBindings {
  return active;
}

/** The rider's first key for `action`, by name ('—' when it has none). */
export function keyLabel(action: BindAction, b: KeyBindings = active): string {
  const k = b[action]?.[0];
  return k ? keyName(k) : '—';
}

/** `<kbd>` chip(s) for an action: its first key, or all of them. */
export function kbd(action: BindAction, all = false, b: KeyBindings = active): string {
  const keys = b[action] ?? [];
  if (!keys.length) return '<kbd class="kbd-unbound" title="No key: set one in Settings → Controls">—</kbd>';
  return (all ? keys : keys.slice(0, 1)).map((k) => `<kbd>${escapeHtml(keyName(k))}</kbd>`).join('');
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Text written with the default keys, as `<kbd>` chips (`<kbd>S</kbd>` brake, `<kbd>SHIFT</kbd>`
 * pump...), the way the coaching lines and the skills park cards are. Each name stands for its
 * action, whatever the defaults later become.
 */
const TEXT_TOKENS: Record<string, BindAction> = {
  W: 'pedal',
  S: 'brake',
  A: 'steerLeft',
  D: 'steerRight',
  '←': 'leanLeft',
  '→': 'leanRight',
  '↓': 'manual',
  '↑': 'stoppie',
  SPACE: 'hop',
  SHIFT: 'pump',
  F: 'barspin',
  G: 'tabletop',
  H: 'noHander',
  C: 'camera',
  R: 'rewind',
  BACKSPACE: 'restart',
  T: 'setMarker',
  Y: 'gotoMarker',
  M: 'map',
  B: 'bell',
};

const tokenAction = (token: string): BindAction | undefined => TEXT_TOKENS[token.length > 1 ? token.toUpperCase() : token];

function tokenName(token: string, action: BindAction, b: KeyBindings): string {
  const name = keyLabel(action, b);
  // Written in capitals (SPACE, SHIFT) stays in capitals.
  return token.length > 1 && token === token.toUpperCase() ? name.toUpperCase() : name;
}

/** Rewrite the `<kbd>` chips in keyboard text to the rider's own keys. */
export function keyHint(html: string, b: KeyBindings = active): string {
  if (!html) return html;
  return html.replace(/<kbd>([^<]{1,12})<\/kbd>/g, (whole, token: string) => {
    const action = tokenAction(token);
    return action ? `<kbd>${escapeHtml(tokenName(token, action, b))}</kbd>` : whole;
  });
}

/**
 * Rewrite the keys named in plain text (task lines: "hold Space", "feather ↓", "brake (S)", "lean ←
 * or →") to the rider's own keys.
 */
export function keyText(text: string, b: KeyBindings = active): string {
  if (!text) return text;
  const name = (token: string): string => {
    const action = tokenAction(token);
    return action ? tokenName(token, action, b) : token;
  };
  return text
    .replace(/\b(hold|Hold|feather|press|Press|tap|Tap|lean) (Space|Shift|[A-Z]|[←→↑↓])(?![\w])/g, (_w, verb: string, token: string) => `${verb} ${name(token)}`)
    .replace(/ or ([←→])/g, (_w, token: string) => ` or ${name(token)}`)
    .replace(/\((S)\)/g, () => `(${name('S')})`);
}
