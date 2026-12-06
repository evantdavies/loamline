import { GameSettings, InputState } from '../types';
import { BIND_ACTIONS, cleanBindings, setActiveBindings, type BindAction, type KeyBindings } from './bindings';

export interface TouchInputState {
  steer: number;
  throttle: number;
  brake: number;
  pitch: number;
  lean: number;
  hopHeld: boolean;
  pumpHeld: boolean;
  barspinQueued: boolean;
  tabletopHeld: boolean;
  noHandHeld: boolean;
}

/** Held riding actions whose keys stay live when a menu hands input back to the ride. */
const CARRY_OVER: readonly BindAction[] = ['pedal', 'brake', 'steerLeft', 'steerRight', 'pump'];
/** Keys whose browser default (scrolling the page) is never wanted, in the menus or on the bike. */
const ALWAYS_PREVENT = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export class InputManager {
  private keys = new Set<string>();
  private justPressed = new Set<string>();
  private hopCharge = 0;
  private prevHopHeld = false;
  private prevGamepadButtons: boolean[] = [];
  private prevRightStickDown = false;
  private rightStickDownCharge = 0;
  private keySteer = 0;
  private keyLean = 0;
  // Keyboard bindings (src/input/bindings.ts), cleaned from the settings whenever they change.
  private bindSrc: unknown = null;
  private binds: KeyBindings = cleanBindings(null);
  private boundCodes = new Set<string>(BIND_ACTIONS.flatMap((a) => this.binds[a.id]));
  private carryCodes = new Set<string>(CARRY_OVER.flatMap((a) => this.binds[a]));

  // Tilt steering
  private tiltEnabled = false;
  private tiltBaseline: number | null = null;
  private currentTiltRaw = 0;
  private currentTiltSteer = 0;

  public touch: TouchInputState = {
    steer: 0,
    throttle: 0,
    brake: 0,
    pitch: 0,
    lean: 0,
    hopHeld: false,
    pumpHeld: false,
    barspinQueued: false,
    tabletopHeld: false,
    noHandHeld: false,
  };

  private lastState: InputState;

  // Menu hand-over (src/ui/FocusNav.ts): while the owner says a menu is up, the pad and the keys
  // belong to the menus and riding input reads idle. Whatever is still held when the ride takes
  // them back (the press that resumed) is ignored until released, so it never also hops.
  private uiOwner: (() => boolean) | null = null;
  private uiHadInput = true;
  private keysHeldOver = new Set<string>();
  private padHeldOver = new Set<number>();

  constructor() {
    this.lastState = this.createEmptyState();
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('deviceorientation', this.onDeviceOrientation);
  }

  private createEmptyState(): InputState {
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

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    // Typing in a text box (rider name, room code, trail code…) is not riding input.
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
      return;
    }
    // (A key bound to riding, say '/' or an apostrophe, must not also open the browser's quick find.)
    const riding = !this.uiOwner?.();
    if (ALWAYS_PREVENT.has(code) || (riding && this.boundCodes.has(code) && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      if (document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
      }
    }
    if (this.keysHeldOver.has(code)) return;
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    this.keysHeldOver.delete(e.code);
  };

  /** Forget key presses made before a run began (in the menus), so they don't fire on its first frame. */
  public clearPresses(): void {
    this.justPressed.clear();
  }

  private onBlur = (): void => {
    this.keySteer = 0;
    this.keyLean = 0;
    this.keys.clear();
    // Otherwise a hop held when focus was lost fires by itself on return.
    this.prevHopHeld = false;
    this.hopCharge = 0;
    this.justPressed.clear();
  };

  private onDeviceOrientation = (e: DeviceOrientationEvent): void => {
    if (e.beta === null && e.gamma === null) return;
    const isLandscape = window.innerWidth >= window.innerHeight;
    const raw = isLandscape ? (e.beta ?? 0) : (e.gamma ?? 0);
    this.currentTiltRaw = raw;
    if (this.tiltBaseline === null) {
      this.tiltBaseline = raw;
    }
    const delta = raw - this.tiltBaseline;
    this.currentTiltSteer = Math.max(-1, Math.min(1, -delta / 26));
  };

  public calibrateTilt(): void {
    this.tiltBaseline = this.currentTiltRaw;
  }

  public setTiltEnabled(enabled: boolean): void {
    this.tiltEnabled = enabled;
    if (enabled) {
      this.calibrateTilt();
      const devOrient = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof devOrient?.requestPermission === 'function') {
        devOrient.requestPermission().catch(() => {});
      }
    }
  }

  public getLastState(): InputState {
    return this.lastState;
  }

  /** The keyboard bindings in use (cleaned from `settings.keyBindings`). */
  public get bindings(): KeyBindings {
    return this.binds;
  }

  /** Read the bindings again if the settings hold a different table. */
  public syncBindings(settings: GameSettings): void {
    if (settings.keyBindings === this.bindSrc && this.boundCodes.size) return;
    this.bindSrc = settings.keyBindings;
    this.binds = cleanBindings(settings.keyBindings);
    this.boundCodes = new Set(BIND_ACTIONS.flatMap((a) => this.binds[a.id]));
    this.carryCodes = new Set(CARRY_OVER.flatMap((a) => this.binds[a]));
    setActiveBindings(this.binds);
  }

  /** Is any key of `action` held? */
  private held(action: BindAction): boolean {
    for (const k of this.binds[action]) if (this.keys.has(k)) return true;
    return false;
  }

  /** Was a key of `action` pressed since the last poll? */
  private pressed(action: BindAction): boolean {
    for (const k of this.binds[action]) if (this.justPressed.has(k)) return true;
    return false;
  }

  public poll(dt: number, settings: GameSettings): InputState {
    this.syncBindings(settings);
    const s = this.createEmptyState();
    if (this.uiOwner?.()) {
      this.uiHadInput = true;
      this.justPressed.clear();
      this.lastState = s;
      return s;
    }
    if (this.uiHadInput) this.takeBackFromUi();
    const sens = settings.steeringSensitivity;

    // Keyboard, through the rider's bindings (src/input/bindings.ts; defaults in brackets):
    //   pedal / brake [W / S], steer [A / D]: the bars (carving on the ground, the whip's bars in the air)
    //   lean left / right [← → or J L]: the body (carving on the ground, the whip itself in the air)
    //   manual / stoppie [↓ ↑ or K I]: lean back / forward (backflip / frontflip in the air)
    //   hop [Space] (hold to preload, release to pop), pump [Shift] (with lean in the air: a 360),
    //   barspin [F], tabletop [G], no-hander [H]
    const keyThrottle = this.held('pedal') ? 1 : 0;
    const keyBrake = this.held('brake') ? 1 : 0;
    const keySteerLeft = this.held('steerLeft') ? 1 : 0;
    const keySteerRight = this.held('steerRight') ? 1 : 0;

    // Back / Forward = Manual & Stoppie on ground, Backflip & Frontflip in air
    const keyLeanBack = this.held('manual') ? 1 : 0;
    const keyLeanFwd = this.held('stoppie') ? 1 : 0;

    // Sideways = Body Lean Left / Right (carving on ground, the whip in the air)
    const keyLeanLeft = this.held('leanLeft') ? 1 : 0;
    const keyLeanRight = this.held('leanRight') ? 1 : 0;

    let throttle = Math.max(keyThrottle, this.touch.throttle);
    let brake = Math.max(keyBrake, this.touch.brake);
    // Keys are all-or-nothing, so ease them in progressively: a quick tap is a subtle line trim,
    // while holding into a berm builds smoothly into a full carve without snapping across center.
    const steerKeyTarget = keySteerLeft - keySteerRight;
    const sRate =
      steerKeyTarget === 0
        ? 5.2
        : Math.sign(steerKeyTarget) !== Math.sign(this.keySteer) && this.keySteer !== 0
          ? 6.2
          : 2.85;
    this.keySteer += Math.max(-sRate * dt, Math.min(sRate * dt, steerKeyTarget - this.keySteer));
    const absKeySteer = Math.abs(this.keySteer);
    let steer = Math.sign(this.keySteer) * (0.36 * absKeySteer + 0.64 * absKeySteer * absKeySteer);
    const absTouchSteer = Math.abs(this.touch.steer);
    const shapedTouchSteer = Math.sign(this.touch.steer) * (0.52 * absTouchSteer + 0.48 * absTouchSteer * absTouchSteer);
    if (Math.abs(shapedTouchSteer) > Math.abs(steer)) {
      steer = shapedTouchSteer;
    }
    if (this.tiltEnabled && settings.tiltSteering && Math.abs(this.currentTiltSteer) > 0.05) {
      const at = Math.abs(this.currentTiltSteer);
      steer = Math.sign(this.currentTiltSteer) * (0.52 * at + 0.48 * at * at);
    }

    let pitch = keyLeanBack - keyLeanFwd; // +1 = Back (Manual/Backflip), -1 = Forward (Stoppie/Frontflip)
    if (Math.abs(this.touch.pitch) > Math.abs(pitch)) {
      pitch = this.touch.pitch;
    }

    const leanKeyTarget = keyLeanLeft - keyLeanRight; // +1 = Lean Left, -1 = Lean Right
    // Leaning in is quick (a whip has to answer the key within a frame or two); the body still
    // eases across rather than snapping.
    const lRate = leanKeyTarget === 0 ? 8.5 : 20.0;
    this.keyLean += Math.max(-lRate * dt, Math.min(lRate * dt, leanKeyTarget - this.keyLean));
    let lean = this.keyLean;
    if (Math.abs(this.touch.lean) > Math.abs(lean)) {
      lean = this.touch.lean;
    }

    let hopHeld = this.held('hop') || this.touch.hopHeld;
    let pumpHeld = this.held('pump') || this.touch.pumpHeld;

    let barspinPressed = this.pressed('barspin') || this.touch.barspinQueued;
    this.touch.barspinQueued = false;

    let tabletopHeld = this.held('tabletop') || this.touch.tabletopHeld;
    let noHandHeld = this.held('noHander') || this.touch.noHandHeld;

    s.cameraTogglePressed = this.pressed('camera');
    s.checkpointPressed = this.pressed('rewind');
    s.restartPressed = this.pressed('restart');
    s.setMarkerPressed = this.pressed('setMarker');
    s.gotoMarkerPressed = this.pressed('gotoMarker');
    // (Esc and P are the menu keys: they cannot be bound, so they always pause.)
    s.pausePressed = this.justPressed.has('Escape') || this.justPressed.has('KeyP');
    s.bellPressed = this.pressed('bell');

    // Gamepad API (Left Stick = Steer / the bars, RT/LT = Pedal/Brake, Right Stick = Pitch & Sideways
    // Lean / the whip, LB = Pump, and LB + right stick sideways in the air = 360)
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    // Only standard-mapped pads: on anything else the axes can be triggers resting at -1.
    const pad = pads.find((p) => p && p.connected && p.mapping === 'standard');
    if (pad) {
      const deadzone = (v: number, dz = 0.14) =>
        Math.abs(v) < dz ? 0 : Math.sign(v) * ((Math.abs(v) - dz) / (1 - dz));

      const lx = deadzone(pad.axes[0] ?? 0);
      const rx = deadzone(pad.axes[2] ?? 0);
      const ry = deadzone(pad.axes[3] ?? 0);
      const rt = pad.buttons[7]?.value ?? 0;
      const lt = pad.buttons[6]?.value ?? 0;

      for (const i of Array.from(this.padHeldOver)) if (!pad.buttons[i]?.pressed) this.padHeldOver.delete(i);
      const btnDown = (idx: number) => Boolean(pad.buttons[idx]?.pressed) && !this.padHeldOver.has(idx);
      const btnJust = (idx: number) =>
        btnDown(idx) && !(this.prevGamepadButtons[idx] ?? false);

      if (Math.abs(lx) > 0.01 || rt > 0.05 || lt > 0.05 || Math.abs(rx) > 0.01 || Math.abs(ry) > 0.01) {
        s.usingGamepad = true;
      }

      if (rt > throttle) throttle = rt;
      if (lt > brake) brake = lt;
      const shapedLx = -Math.sign(lx) * (0.52 * Math.abs(lx) + 0.48 * lx * lx);
      if (Math.abs(shapedLx) > Math.abs(steer)) steer = shapedLx;
      if (Math.abs(ry) > Math.abs(pitch)) pitch = ry; // pull down = Manual/Backflip, push up = Stoppie/Frontflip
      if (Math.abs(rx) > Math.abs(lean)) lean = -rx;  // stick left/right = sideways lean

      // Right-stick quick flick up for bunny hop
      if (ry > 0.6) {
        this.rightStickDownCharge = Math.min(1, this.rightStickDownCharge + dt * 2.4);
        this.prevRightStickDown = true;
      } else if (this.prevRightStickDown && ry < -0.35) {
        s.hopJustReleased = true;
        s.hopCharge = Math.max(0.45, this.rightStickDownCharge);
        this.prevRightStickDown = false;
        this.rightStickDownCharge = 0;
      } else if (Math.abs(ry) < 0.25) {
        this.rightStickDownCharge = Math.max(0, this.rightStickDownCharge - dt * 3);
        if (this.rightStickDownCharge <= 0) this.prevRightStickDown = false;
      }

      if (btnDown(0)) hopHeld = true;
      if (btnDown(4)) pumpHeld = true;
      if (btnJust(2)) barspinPressed = true;
      if (btnDown(1)) tabletopHeld = true;
      if (btnDown(10) || btnDown(11)) noHandHeld = true;
      if (btnJust(3)) s.cameraTogglePressed = true;
      if (btnJust(5)) s.checkpointPressed = true;
      if (btnJust(9)) s.pausePressed = true;
      if (btnJust(12)) s.bellPressed = true; // d-pad up: multiplayer bell

      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }

    // Bunny Hop preload & release pop
    if (hopHeld) {
      this.hopCharge = Math.min(1, this.hopCharge + dt * 2.6);
    } else if (this.prevHopHeld) {
      s.hopJustReleased = true;
      s.hopCharge = Math.max(0.35, this.hopCharge);
      this.hopCharge = 0;
    } else {
      this.hopCharge = Math.max(0, this.hopCharge - dt * 5);
    }
    this.prevHopHeld = hopHeld;

    s.throttle = Math.max(0, Math.min(1, throttle));
    s.brake = Math.max(0, Math.min(1, brake));
    s.steer = Math.max(-1, Math.min(1, steer * sens));
    s.pitch = Math.max(-1, Math.min(1, pitch));
    s.lean = Math.max(-1, Math.min(1, lean));
    s.hopHeld = hopHeld;
    if (!s.hopJustReleased) {
      s.hopCharge = this.hopCharge;
    }
    s.pumpHeld = pumpHeld;
    s.barspinPressed = barspinPressed;
    s.tabletopHeld = tabletopHeld;
    s.noHandHeld = noHandHeld;
    s.tiltAngleDeg = this.tiltBaseline !== null ? this.currentTiltRaw - this.tiltBaseline : 0;

    this.justPressed.clear();
    this.lastState = s;
    return s;
  }

  /** FocusNav: report whether a menu owns the pad and keys right now. */
  public setUiOwner(owner: (() => boolean) | null): void {
    this.uiOwner = owner;
  }

  /** FocusNav: a menu just acted on a press; the ride must not see it when it takes input back. */
  public noteUiInput(): void {
    this.uiHadInput = true;
  }

  private takeBackFromUi(): void {
    this.uiHadInput = false;
    // Keys that act once per press, or that also drive the menus (arrows, Space, Enter…), must be released
    // before the ride sees them. Held riding keys (pedal, brake, steer, pump) carry straight over: a rider
    // holding W through the loading screen or a pause should not have to let go and press again.
    const carry = new Set<string>();
    for (const k of this.keys) {
      if (this.carryCodes.has(k)) carry.add(k);
      else this.keysHeldOver.add(k);
    }
    this.keys.clear();
    for (const k of carry) this.keys.add(k);
    this.justPressed.clear();
    this.padHeldOver.clear();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads ?? []).find((p) => p && p.connected && p.mapping === 'standard');
    pad?.buttons.forEach((b, i) => {
      if (b?.pressed) this.padHeldOver.add(i);
    });
    this.prevGamepadButtons = pad ? pad.buttons.map((b) => Boolean(b?.pressed)) : [];
    this.prevHopHeld = false;
    this.hopCharge = 0;
    this.prevRightStickDown = false;
    this.rightStickDownCharge = 0;
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('deviceorientation', this.onDeviceOrientation);
  }
}
