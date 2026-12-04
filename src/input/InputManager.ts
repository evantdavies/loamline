import { GameSettings, InputState } from '../types';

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

/** Held riding keys that stay live when a menu hands input back to the ride. */
const CARRY_OVER_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight']);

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
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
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

  public poll(dt: number, settings: GameSettings): InputState {
    const s = this.createEmptyState();
    if (this.uiOwner?.()) {
      this.uiHadInput = true;
      this.justPressed.clear();
      this.lastState = s;
      return s;
    }
    if (this.uiHadInput) this.takeBackFromUi();
    const sens = settings.steeringSensitivity;

    // =========================================================================
    // EXACT REQUESTED CONTROLS:
    //   WASD       -> W = Pedal, S = Brake, A / D = Steer Left / Right
    //   Arrow Keys -> Down = Lean Back (Manual on ground / Backflip in air)
    //                 Up   = Lean Forward (Stoppie on ground / Frontflip in air)
    //                 Left / Right = Sideways Body Lean (Carve on ground / Whip & Roll in air)
    //   (I/J/K/L also mirrored as optional alternative to Arrow Keys!)
    //   Space      -> Bunny Hop (Hold preload, Release pop)
    //   Shift      -> Pump / Attack Crouch
    //   F          -> Barspin (in air)
    //   G          -> Tabletop (in air)
    // =========================================================================
    const keyThrottle = this.keys.has('KeyW') ? 1 : 0;
    const keyBrake = this.keys.has('KeyS') ? 1 : 0;
    const keySteerLeft = this.keys.has('KeyA') ? 1 : 0;
    const keySteerRight = this.keys.has('KeyD') ? 1 : 0;

    // Back / Forward = Manual & Stoppie on ground, Backflip & Frontflip in air
    const keyLeanBack = this.keys.has('ArrowDown') || this.keys.has('KeyK') ? 1 : 0;
    const keyLeanFwd = this.keys.has('ArrowUp') || this.keys.has('KeyI') ? 1 : 0;

    // Sideways = Body Lean Left / Right (carving on ground, 90° whip in air)
    const keyLeanLeft = this.keys.has('ArrowLeft') || this.keys.has('KeyJ') || this.keys.has('KeyQ') ? 1 : 0;
    const keyLeanRight = this.keys.has('ArrowRight') || this.keys.has('KeyL') || this.keys.has('KeyE') ? 1 : 0;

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
    const lRate = leanKeyTarget === 0 ? 8.5 : 7.0;
    this.keyLean += Math.max(-lRate * dt, Math.min(lRate * dt, leanKeyTarget - this.keyLean));
    let lean = this.keyLean;
    if (Math.abs(this.touch.lean) > Math.abs(lean)) {
      lean = this.touch.lean;
    }

    let hopHeld = this.keys.has('Space') || this.touch.hopHeld;
    let pumpHeld =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touch.pumpHeld;

    let barspinPressed = this.justPressed.has('KeyF') || this.touch.barspinQueued;
    this.touch.barspinQueued = false;

    let tabletopHeld = this.keys.has('KeyG') || this.touch.tabletopHeld;
    let noHandHeld = this.keys.has('KeyH') || this.touch.noHandHeld;

    s.cameraTogglePressed = this.justPressed.has('KeyC');
    s.checkpointPressed = this.justPressed.has('KeyR');
    s.restartPressed = this.justPressed.has('Backspace');
    s.setMarkerPressed = this.justPressed.has('KeyT');
    s.gotoMarkerPressed = this.justPressed.has('KeyY');
    s.pausePressed = this.justPressed.has('Escape') || this.justPressed.has('KeyP');
    s.bellPressed = this.justPressed.has('KeyB');

    // Gamepad API (Left Stick = Steer, RT/LT = Pedal/Brake, Right Stick = Pitch & Sideways Lean)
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
      if (CARRY_OVER_KEYS.has(k)) carry.add(k);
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
