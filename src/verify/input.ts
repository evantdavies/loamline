/**
 * The rider's input as the physics reads it, quantised so a run can be recorded exactly and replayed
 * by the server (src/verify/verify.ts). Pure.
 *
 * Right before every physics step the engine rounds the controls the physics reads: throttle, brake
 * and hop charge to k/255, steer, pitch and lean to k/127 (clamped to -1..1); the buttons stay as
 * they are. That is far finer than any hand or stick (the feel does not change), and it makes the
 * step's input seven bytes that mean exactly the same thing on every machine.
 */
import type { InputState } from '../types';

/** Bytes per step: throttle, brake, hop charge (0..255), steer, pitch, lean (0..254 = -127..127), buttons. */
export const INPUT_BYTES = 7;

const HOP_HELD = 1;
const HOP_RELEASED = 2;
const PUMP = 4;
const BARSPIN = 8;
const TABLETOP = 16;
const NO_HANDS = 32;
const ALL_BUTTONS = 63;

const unit = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0); // NaN -> 0
const signed = (v: number): number => (v > -1 ? (v < 1 ? v : 1) : v <= -1 ? -1 : 0);
const code255 = (v: number): number => Math.round(unit(v) * 255);
const code127 = (v: number): number => Math.round(signed(v) * 127);

/** Round the controls the physics reads, in place. Quantising twice changes nothing. */
export function quantiseInput(inp: InputState): void {
  inp.throttle = code255(inp.throttle) / 255;
  inp.brake = code255(inp.brake) / 255;
  inp.hopCharge = code255(inp.hopCharge) / 255;
  inp.steer = code127(inp.steer) / 127;
  inp.pitch = code127(inp.pitch) / 127;
  inp.lean = code127(inp.lean) / 127;
  inp.hopHeld = !!inp.hopHeld;
  inp.hopJustReleased = !!inp.hopJustReleased;
  inp.pumpHeld = !!inp.pumpHeld;
  inp.barspinPressed = !!inp.barspinPressed;
  inp.tabletopHeld = !!inp.tabletopHeld;
  inp.noHandHeld = !!inp.noHandHeld;
}

/** Write a (quantised) input as INPUT_BYTES bytes at `o`. */
export function packInput(inp: InputState, out: Uint8Array, o: number): void {
  out[o] = code255(inp.throttle);
  out[o + 1] = code255(inp.brake);
  out[o + 2] = code255(inp.hopCharge);
  out[o + 3] = code127(inp.steer) + 127;
  out[o + 4] = code127(inp.pitch) + 127;
  out[o + 5] = code127(inp.lean) + 127;
  out[o + 6] =
    (inp.hopHeld ? HOP_HELD : 0) |
    (inp.hopJustReleased ? HOP_RELEASED : 0) |
    (inp.pumpHeld ? PUMP : 0) |
    (inp.barspinPressed ? BARSPIN : 0) |
    (inp.tabletopHeld ? TABLETOP : 0) |
    (inp.noHandHeld ? NO_HANDS : 0);
}

/** True when the INPUT_BYTES at `o` are a step input this game could have recorded. */
export function inputBytesValid(b: Uint8Array, o: number): boolean {
  return b[o + 3] <= 254 && b[o + 4] <= 254 && b[o + 5] <= 254 && (b[o + 6] & ~ALL_BUTTONS) === 0;
}

/** Read the input at `o` into `out` (the physics fields; the rest are left alone). */
export function unpackInput(b: Uint8Array, o: number, out: InputState): void {
  out.throttle = b[o] / 255;
  out.brake = b[o + 1] / 255;
  out.hopCharge = b[o + 2] / 255;
  out.steer = (b[o + 3] - 127) / 127;
  out.pitch = (b[o + 4] - 127) / 127;
  out.lean = (b[o + 5] - 127) / 127;
  const f = b[o + 6];
  out.hopHeld = (f & HOP_HELD) !== 0;
  out.hopJustReleased = (f & HOP_RELEASED) !== 0;
  out.pumpHeld = (f & PUMP) !== 0;
  out.barspinPressed = (f & BARSPIN) !== 0;
  out.tabletopHeld = (f & TABLETOP) !== 0;
  out.noHandHeld = (f & NO_HANDS) !== 0;
}

/** No controls touched. */
export function blankInput(): InputState {
  return {
    throttle: 0,
    brake: 0,
    steer: 0,
    pitch: 0,
    lean: 0,
    hopHeld: false,
    hopJustReleased: false,
    hopCharge: 0,
    pumpHeld: false,
    barspinPressed: false,
    tabletopHeld: false,
    noHandHeld: false,
    cameraTogglePressed: false,
    checkpointPressed: false,
    restartPressed: false,
    setMarkerPressed: false,
    gotoMarkerPressed: false,
    pausePressed: false,
    usingGamepad: false,
    tiltAngleDeg: 0,
  };
}
