// Key bindings (src/input/bindings.ts): the default table is the game's old keys, saved tables are
// cleaned, a key in use moves or swaps, menu and browser keys are refused, and text that names keys
// names the rider's own. (Here beside the whip tests: the whip and the 360 are what moved keys.)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BIND_ACTIONS,
  DEFAULT_BINDINGS,
  assignKey,
  bindingsToSave,
  cleanBindings,
  clearKey,
  defaultBindings,
  isDefault,
  keyBlocked,
  keyHint,
  keyName,
  keyText,
} from '../../src/input/bindings';
import { ZONES } from '../../src/data/zones';

test('the defaults are the keys the game always had', () => {
  const d = DEFAULT_BINDINGS;
  assert.deepEqual(d.pedal, ['KeyW']);
  assert.deepEqual(d.brake, ['KeyS']);
  assert.deepEqual([d.steerLeft, d.steerRight], [['KeyA'], ['KeyD']]);
  assert.deepEqual([d.leanLeft, d.leanRight], [['ArrowLeft', 'KeyJ'], ['ArrowRight', 'KeyL']]);
  assert.deepEqual([d.manual, d.stoppie], [['ArrowDown', 'KeyK'], ['ArrowUp', 'KeyI']]);
  assert.deepEqual([d.hop, d.pump], [['Space'], ['ShiftLeft', 'ShiftRight']]);
  assert.deepEqual([d.barspin, d.tabletop, d.noHander], [['KeyF'], ['KeyG'], ['KeyH']]);
  assert.deepEqual([d.camera, d.rewind, d.restart, d.setMarker, d.gotoMarker, d.map, d.bell], [['KeyC'], ['KeyR'], ['Backspace'], ['KeyT'], ['KeyY'], ['KeyM'], ['KeyB']]);
  // Every action listed, no key twice, none refused.
  const all = BIND_ACTIONS.flatMap((a) => d[a.id]);
  assert.equal(new Set(all).size, all.length);
  for (const k of all) assert.equal(keyBlocked(k), null, k);
  assert.ok(isDefault(defaultBindings()));
  assert.equal(bindingsToSave(defaultBindings()), undefined, 'the defaults are not saved');
});

test('saved tables are cleaned: junk dropped, missing actions get their defaults, no key twice', () => {
  for (const junk of [null, 5, 'x', [], { brake: 'KeyS' }, { brake: [7, null] }]) assert.ok(cleanBindings(junk).pedal.length === 1);
  const b = cleanBindings({ brake: ['Space', 'KeyX', 'KeyZ'], hop: ['Space'], pedal: ['Escape', 'ControlLeft', 'F5', 'KeyW'], camera: [] });
  assert.deepEqual(b.brake, ['Space', 'KeyX'], 'two keys at most');
  assert.deepEqual(b.hop, [], 'Space went to brake first');
  assert.deepEqual(b.pedal, ['KeyW'], 'menu and browser keys dropped');
  assert.deepEqual(b.camera, [], 'an action saved with no key stays unbound');
  assert.deepEqual(b.steerLeft, ['KeyA'], 'not in the saved table: the default');
});

test('a key in use moves, or swaps when the other action would be left with none', () => {
  const d = defaultBindings();
  const swap = assignKey(d, 'brake', 0, 'Space');
  assert.deepEqual([swap.bindings.brake, swap.bindings.hop], [['Space'], ['KeyS']]);
  assert.match(swap.note, /Swapped: Space is now Brake, S is now Bunny hop/);
  const move = assignKey(d, 'pedal', 1, 'ArrowUp');
  assert.deepEqual([move.bindings.pedal, move.bindings.stoppie], [['KeyW', 'ArrowUp'], ['KeyI']]);
  assert.match(move.note, /keeps I/);
  const orphan = assignKey(d, 'pedal', 1, 'Space');
  assert.deepEqual([orphan.bindings.pedal, orphan.bindings.hop, orphan.orphaned], [['KeyW', 'Space'], [], 'hop']);
  assert.deepEqual(d, defaultBindings(), 'the table passed in is not changed');
  assert.deepEqual(clearKey(d, 'leanLeft', 1).leanLeft, ['ArrowLeft']);
  assert.deepEqual(assignKey(d, 'leanLeft', 0, 'KeyJ').bindings.leanLeft, ['KeyJ', 'ArrowLeft'], 'its own key moves slot');
});

test('menu keys, browser keys and combinations are refused', () => {
  for (const k of ['Escape', 'Tab', 'Enter', 'KeyP', 'ControlLeft', 'MetaRight', 'AltLeft', 'F5', 'F11', 'ContextMenu', 'BrowserBack', 'CapsLock']) assert.ok(keyBlocked(k), k);
  assert.ok(keyBlocked('KeyW', { ctrl: true }), 'Ctrl+W');
  for (const k of ['KeyQ', 'Slash', 'Numpad4', 'Backspace', 'ShiftRight', 'IntlBackslash']) assert.equal(keyBlocked(k), null, k);
  assert.deepEqual(['ArrowLeft', 'Space', 'ShiftLeft', 'KeyQ', 'Digit3', 'Numpad4', 'Slash'].map(keyName), ['←', 'Space', 'Shift', 'Q', '3', 'Num 4', '/']);
});

test('text that names keys names the rider\'s own', () => {
  const b = cleanBindings({ brake: ['KeyX'], hop: ['KeyV'], pump: ['KeyZ'], leanLeft: ['KeyQ'], leanRight: ['KeyE'], manual: ['KeyK'], stoppie: ['KeyO'], tabletop: ['KeyN'], noHander: ['KeyU'] });
  assert.equal(
    keyHint('<kbd>W</kbd> pedal <kbd>S</kbd> brake <kbd>SHIFT</kbd>+<kbd>←</kbd> 360 <kbd>Space</kbd> hop <kbd>Enter</kbd>', b),
    '<kbd>W</kbd> pedal <kbd>X</kbd> brake <kbd>Z</kbd>+<kbd>Q</kbd> 360 <kbd>V</kbd> hop <kbd>Enter</kbd>'
  );
  assert.equal(keyHint('<kbd>W</kbd><kbd>S</kbd>', defaultBindings()), '<kbd>W</kbd><kbd>S</kbd>');
  assert.equal(keyText('Spin a 360 (hold Shift and lean ← or → in the air)', b), 'Spin a 360 (hold Z and lean Q or E in the air)');
  assert.equal(keyText('Hold ↑ and brake (S) to stoppie for 1 second', b), 'Hold O and brake (X) to stoppie for 1 second');
  assert.equal(keyText('Manual for 5 seconds — feather ↓ to stay in the sweet spot', b), 'Manual for 5 seconds — feather K to stay in the sweet spot');
  // Every task line that names a key is one keyText knows.
  const named = ZONES.flatMap((z) => z.challenges).map((c) => c.description).filter((t) => /\b(hold|Hold|feather) (Space|Shift|[A-Z↑↓←→])\b|\(S\)| or [←→]/.test(t));
  assert.ok(named.length >= 8);
  for (const t of named) assert.notEqual(keyText(t, b), t, t);
  assert.ok(!ZONES.flatMap((z) => z.challenges).some((c) => /A \+ ←|D \+ →/.test(c.description)), 'no task teaches the old 360');
});
