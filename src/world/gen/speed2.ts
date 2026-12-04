/**
 * Rolling-speed estimate for generated trails, version 2 (the realism overhaul).
 *
 * A hand-built trail sizes its pieces with the trailcheck `fit` loop (ride, measure, rebuild). A
 * generated trail is built on the player's device from its id and cannot ride itself first, so the
 * compiler walks the trail as it lays it with this one-dimensional model of a rider coasting off
 * the brakes (the `rolling` reference rider): gravity along the ground, rolling resistance by
 * surface, air drag, braking to what a technical piece was built for, a little lost on landings.
 *
 * The numbers are FROZEN copies of the physics at the time `gen:2` was made (Sprout, stock parts:
 * `airDragOf`, `rollCoef` in src/physics/BikePhysics.ts) so that a `gen:2` id keeps building exactly
 * the same trail even if the physics is retuned later. tests/trailgen checks they still agree with
 * the live physics; if they drift, make a `gen:3` rather than changing these.
 *
 * Pure arithmetic (sqrt, exp, atan, sin, cos, rounded), no randomness.
 */

export const GEN2_SPEED = {
  gravity: 9.81,
  /** Air drag of the first bike (1/m): deceleration = k v^2. */
  drag: 0.005456,
  /** Rolling resistance by surface. */
  roll: { dirt: 0.035, wood: 0.026, rock: 0.044, grass: 0.0755, mud: 0.1205 } as Record<string, number>,
  /** Extra resistance of rough ground per metre of boulder / root height (fitted to the rough-ground table). */
  rough: 0.62,
  /** Speed at the end of the start deck (pedalling out of the gate). */
  gate: 4.5,
  /** Share of v^2 kept through a jump's landing at the design speed (the rest goes into the ground). */
  landKeep: 0.8,
  /** Speed the suspension soaks up on a jump's take-off, beyond what the ground says (m/s). */
  lipLoss: 0.4,
  /** The same for a drop (it lands about as hard as its face is tall). */
  dropKeep: 0.78,
  /** Share of v^2 kept round a berm (tyre scrub and the line up the wall). */
  bermKeep: 0.985,
  /** Lowest and highest speed any piece is sized for (m/s). */
  minV: 4,
  maxV: 16.5,
} as const;

/** Speed rounded to 0.05 m/s: what pieces are sized from, so every device builds the same numbers. */
export const q05 = (v: number): number => Math.round(v * 20) / 20;

export class RollEstimate {
  /** Speed now (m/s). */
  public v: number;
  /** Seconds since the gate. */
  public t = 0;
  /** Distance walked (m). */
  public s = 0;

  constructor(v0: number = GEN2_SPEED.gate) {
    this.v = v0;
  }

  /** Coast `len` metres (horizontal) of constant `grade` on `surface`, plus optional extra resistance. */
  public seg(len: number, grade: number, surface = 'dirt', extra = 0): this {
    const P = GEN2_SPEED;
    if (!(len > 0)) return this;
    const th = Math.atan(-grade);
    const crr = (P.roll[surface] ?? P.roll.dirt) + extra;
    const along = Math.sqrt(1 + grade * grade);
    const A = P.gravity * (Math.sin(th) - crr * Math.cos(th));
    const steps = Math.max(1, Math.ceil(len / 2));
    const dl = (len / steps) * along;
    const decay = Math.exp(-2 * P.drag * dl);
    for (let i = 0; i < steps; i++) {
      const v0 = this.v;
      const term = A / P.drag;
      let v2 = term + (v0 * v0 - term) * decay;
      if (v2 < 0.25) v2 = 0.25;
      const v1 = Math.sqrt(v2);
      this.t += dl / Math.max(0.5, (v0 + v1) / 2);
      this.v = v1;
    }
    this.s += len;
    return this;
  }

  /** Coast along a height profile `h(d)` (horizontal distance d from `from` to `to`). */
  public profile(h: (d: number) => number, from: number, to: number, surface = 'dirt', step = 0.5): this {
    const n = Math.max(1, Math.ceil((to - from) / step));
    const ds = (to - from) / n;
    let y = h(from);
    for (let i = 0; i < n; i++) {
      const y1 = h(from + (i + 1) * ds);
      this.seg(ds, (y1 - y) / ds, surface);
      y = y1;
    }
    return this;
  }

  /** Brake to at most `v`. */
  public cap(v: number): this {
    if (this.v > v) this.v = v;
    return this;
  }

  /** Lose a share of v^2 (landing, berm scrub). */
  public keep(share: number): this {
    this.v = Math.sqrt(Math.max(0.25, this.v * this.v * share));
    return this;
  }

  /** The speed a piece is sized for, now: rounded and inside the sizing range. */
  public design(): number {
    return q05(Math.max(GEN2_SPEED.minV, Math.min(GEN2_SPEED.maxV, this.v)));
  }
}
