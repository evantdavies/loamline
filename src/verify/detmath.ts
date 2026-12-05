/**
 * Deterministic Math: the same last bit on every JavaScript engine.
 *
 * A world-board time is the server re-running the run's physics (src/verify/verify.ts), and the
 * physics is chaotic: a one-bit difference in a sine grows a thousandfold in two seconds and now and
 * then tips a landing or a contact one step the other way. JavaScript only guarantees + - * / and
 * sqrt to the last bit. The transcendental functions are each engine's own: measured on this
 * project's machines, Chrome 153 and Node 24 (both V8) disagree in the last bit on 3-18 % of
 * sin, cos, tan, atan, atan2, exp, log, asin; Firefox 157 and Node on 1 % of sin and cos and a third
 * of Math.hypot calls.
 *
 * So the functions the trail builder and the physics use (sin, cos, tan, atan, atan2, asin, exp,
 * log, pow, hypot) are replaced, before anything else runs, by implementations made only of exactly
 * rounded operations: ports of fdlibm 5.3 (the library V8 and SpiderMonkey started from), and V8's
 * own hypot algorithm. They give Node's own values bit for bit (tested on 400 000 inputs each),
 * except pow, within one ulp of it on 9 % of inputs; accuracy is as before. Costs: a trail takes
 * about half as long again to build (its noise calls sin some ten million times), nothing
 * measurable while riding. Installed by `import './verify/detmath'` at the very top of src/main.ts
 * and of the server bundle (src/verify/server-entry.ts); other Math functions are left alone.
 *
 * Pure: no DOM. Each function takes what Math's does (anything, converted to a number).
 */

// The words of a double (big-endian in the DataView, so the high word is at 0). A DataView is about
// twice as fast as aliased typed arrays for this in V8, and the hot paths avoid it altogether.
const dv = new DataView(new ArrayBuffer(8));

/** High word, as a signed 32-bit integer (C's __HI). */
function hiWord(x: number): number {
  dv.setFloat64(0, x);
  return dv.getInt32(0);
}
/** Low word, unsigned. */
function loWord(x: number): number {
  dv.setFloat64(0, x);
  return dv.getUint32(4);
}
function withHi(x: number, h: number): number {
  dv.setFloat64(0, x);
  dv.setUint32(0, h >>> 0);
  return dv.getFloat64(0);
}
function fromWords(h: number, l: number): number {
  dv.setUint32(0, h >>> 0);
  dv.setUint32(4, l >>> 0);
  return dv.getFloat64(0);
}

const native = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  atan: Math.atan,
  atan2: Math.atan2,
  exp: Math.exp,
  log: Math.log,
  pow: Math.pow,
  asin: Math.asin,
  hypot: Math.hypot,
};

// ---- sin, cos (fdlibm k_sin.c, k_cos.c, e_rem_pio2.c, s_sin.c, s_cos.c) ---------------------------
// (The constants live inside the functions: bundlers turn module-level consts into vars, which V8
// then cannot fold, and the trail builder calls sin twelve million times. The high-word tests of the
// C code are written as comparisons with the doubles they stand for: the same test, and much cheaper
// in JavaScript than reading the bits.)

function kernelSin(x: number, y: number, iy: number): number {
  const S1 = -1.66666666666666324348e-1;
  const S2 = 8.33333333332248946124e-3;
  const S3 = -1.98412698298579493134e-4;
  const S4 = 2.75573137070700676789e-6;
  const S5 = -2.50507602534068634195e-8;
  const S6 = 1.58969099521155010221e-10;
  if (x < 7.450580596923828e-9 && x > -7.450580596923828e-9) return x; // |x| < 2^-27
  const z = x * x;
  const v = z * x;
  const r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
  if (iy === 0) return x + v * (S1 + z * r);
  return x - ((z * (0.5 * y - v * r) - y) - v * S1);
}

function kernelCos(x: number, y: number): number {
  const C1 = 4.16666666666666019037e-2;
  const C2 = -1.38888888888741095749e-3;
  const C3 = 2.48015872894767294178e-5;
  const C4 = -2.75573143513906633035e-7;
  const C5 = 2.08757232129817482790e-9;
  const C6 = -1.13596475577881948265e-11;
  const ax = x < 0 ? -x : x;
  if (ax < 7.450580596923828e-9) return 1; // |x| < 2^-27
  const z = x * x;
  const r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
  if (ax < 0.2999999523162842) return 1 - (0.5 * z - (z * r - x * y)); // high word < 0x3fd33333 (|x| < 0.3)
  // x/4 with the low word cleared: |x| is in [0.3, 0.78125] here, so its high word ends at 2^-21 or 2^-22.
  const qx = ax >= 0.7812504768371582 /* high word > 0x3fe90000 */ ? 0.28125 : ax >= 0.5 ? Math.floor(ax * 2097152) / 8388608 : Math.floor(ax * 4194304) / 16777216;
  const hz = 0.5 * z - qx;
  const a = 1 - qx;
  return a - (hz - (z * r - x * y));
}

const NPIO2_HW = [
  0x3ff921fb, 0x400921fb, 0x4012d97c, 0x401921fb, 0x401f6a7a, 0x4022d97c, 0x4025fdbb, 0x402921fb, 0x402c463a, 0x402f6a7a, 0x4031475c, 0x4032d97c, 0x40346b9c,
  0x4035fdbb, 0x40378fdb, 0x403921fb, 0x403ab41b, 0x403c463a, 0x403dd85a, 0x403f6a7a, 0x40407e4c, 0x4041475c, 0x4042106c, 0x4042d97c, 0x4043a28c, 0x40446b9c,
  0x404534ac, 0x4045fdbb, 0x4046c6cb, 0x40478fdb, 0x404858eb, 0x404921fb,
];
/** |x| has the same high word as n * pi/2 (n = 1..31): NPIO2_LO[n - 1] <= |x| < NPIO2_HI[n - 1]. */
const NPIO2_LO = Float64Array.from(NPIO2_HW, (h) => fromWords(h, 0));
const NPIO2_HI = Float64Array.from(NPIO2_HW, (h) => fromWords(h + 1, 0));
/** Powers of two 2^(i - 64), for exponent tests without reading the bits. */
const POW2 = Float64Array.from({ length: 97 }, (_, i) => 2 ** (i - 64));
/** remPio2's result: x = n * pi/2 + (RY[0] + RY[1]). (A typed array: module-level `let`s cost twice the whole sine in V8.) */
const RY = new Float64Array(2);
/** Past this the medium-size reduction runs out of bits: the engine's own function (never on a trail). */
const HUGE_ARG = 536870912; // 2^29
/** |x| ~<= pi/4: high word <= 0x3fe921fb. */
const PIO4_CUT = fromWords(0x3fe921fc, 0);

/** True when exponent(t) - exponent(a) > log2(scale), for 2 <= t < 2^29 (fdlibm's word test, without the words). */
function exponentGap(a: number, t: number, scale: number): boolean {
  const as = a * scale;
  if (as >= t) return false;
  if (as * 2 < t) return true;
  let lo = 65; // 2^1 <= t < 2^29: binary search for the power of two at or below it
  let hi = 93;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (POW2[mid] <= t) lo = mid;
    else hi = mid;
  }
  return as < POW2[lo];
}

/** x = n * pi/2 + (RY[0] + RY[1]) for pi/4 < |x| < 2^29; returns n. (fdlibm's medium-size reduction.) */
function remPio2(x: number): number {
  const INVPIO2 = 6.36619772367581382433e-1;
  const PIO2_1 = 1.57079632673412561417e0;
  const PIO2_1T = 6.07710050650619224932e-11;
  const PIO2_2 = 6.07710050630396597660e-11;
  const PIO2_2T = 2.02226624879595063154e-21;
  const PIO2_3 = 2.02226624871116645580e-21;
  const PIO2_3T = 8.47842766036889956997e-32;
  const t0 = x < 0 ? -x : x;
  if (t0 < 2.3561935424804688) {
    // |x| < 3pi/4 (high word < 0x4002d97c): n = +-1. Near pi/2 itself (high word 0x3ff921fb) with more of pi.
    const near = t0 >= 1.570796012878418 && t0 < 1.5707969665527344;
    if (x > 0) {
      let z = x - PIO2_1;
      if (!near) {
        RY[0] = z - PIO2_1T;
        RY[1] = z - RY[0] - PIO2_1T;
      } else {
        z -= PIO2_2;
        RY[0] = z - PIO2_2T;
        RY[1] = z - RY[0] - PIO2_2T;
      }
      return 1;
    }
    let z = x + PIO2_1;
    if (!near) {
      RY[0] = z + PIO2_1T;
      RY[1] = z - RY[0] + PIO2_1T;
    } else {
      z += PIO2_2;
      RY[0] = z + PIO2_2T;
      RY[1] = z - RY[0] + PIO2_2T;
    }
    return -1;
  }
  let t = t0;
  const n = Math.floor(t * INVPIO2 + 0.5);
  const fn = n;
  let r = t - fn * PIO2_1;
  let w = fn * PIO2_1T;
  let y0 = r - w;
  if (n >= 32 || (t0 >= NPIO2_LO[n - 1] && t0 < NPIO2_HI[n - 1])) {
    // fdlibm compares exponents: (exponent of x) - (exponent of y0) > 16, then > 49.
    if (exponentGap(y0 < 0 ? -y0 : y0, t0, 65536)) {
      t = r;
      w = fn * PIO2_2;
      r = t - w;
      w = fn * PIO2_2T - (t - r - w);
      y0 = r - w;
      if (exponentGap(y0 < 0 ? -y0 : y0, t0, 562949953421312)) {
        t = r;
        w = fn * PIO2_3;
        r = t - w;
        w = fn * PIO2_3T - (t - r - w);
        y0 = r - w;
      }
    }
  }
  const y1 = r - y0 - w;
  if (x < 0) {
    RY[0] = -y0;
    RY[1] = -y1;
    return -n;
  }
  RY[0] = y0;
  RY[1] = y1;
  return n;
}

export function sin(v: number): number {
  const x = +v;
  const ax = x < 0 ? -x : x;
  if (ax < PIO4_CUT) return kernelSin(x, 0, 0);
  if (!(ax < HUGE_ARG)) return ax === Infinity || x !== x ? x - x : native.sin(x);
  const n = remPio2(x);
  const y0 = RY[0];
  const y1 = RY[1];
  switch (n & 3) {
    case 0:
      return kernelSin(y0, y1, 1);
    case 1:
      return kernelCos(y0, y1);
    case 2:
      return -kernelSin(y0, y1, 1);
    default:
      return -kernelCos(y0, y1);
  }
}

export function cos(v: number): number {
  const x = +v;
  const ax = x < 0 ? -x : x;
  if (ax < PIO4_CUT) return kernelCos(x, 0);
  if (!(ax < HUGE_ARG)) return ax === Infinity || x !== x ? x - x : native.cos(x);
  const n = remPio2(x);
  const y0 = RY[0];
  const y1 = RY[1];
  switch (n & 3) {
    case 0:
      return kernelCos(y0, y1);
    case 1:
      return -kernelSin(y0, y1, 1);
    case 2:
      return -kernelCos(y0, y1);
    default:
      return kernelSin(y0, y1, 1);
  }
}

// tan: fdlibm k_tan.c, s_tan.c
const T = [
  3.33333333333334091986e-1, 1.33333333333201242699e-1, 5.39682539762260521377e-2, 2.18694882948595424599e-2, 8.86323982359930005737e-3, 3.59207910759131235356e-3,
  1.45620945432529025516e-3, 5.88041240820264096874e-4, 2.46463134818469906812e-4, 7.81794442939557092300e-5, 7.14072491382608190305e-5, -1.85586374855275456654e-5,
  2.59073051863633712884e-5,
];
const PIO4 = 7.85398163397448278999e-1;
const PIO4LO = 3.06161699786838301793e-17;

function withLo0(x: number): number {
  dv.setFloat64(0, x);
  dv.setUint32(4, 0);
  return dv.getFloat64(0);
}

function kernelTan(xv: number, yv: number, iy: number): number {
  let x = xv;
  let y = yv;
  let z: number;
  let r: number;
  let v: number;
  let w: number;
  let s: number;
  const hx = hiWord(x);
  const ix = hx & 0x7fffffff;
  if (ix < 0x3e300000 && Math.trunc(x) === 0) {
    // |x| < 2^-28
    if ((ix | loWord(x) | (iy + 1)) === 0) return 1 / Math.abs(x);
    if (iy === 1) return x;
    w = x + y;
    z = withLo0(w);
    v = y - (z - x);
    const a = -1 / w;
    const t = withLo0(a);
    s = 1 + t * z;
    return t + a * (s + t * v);
  }
  if (ix >= 0x3fe59428) {
    // |x| >= 0.6744
    if (hx < 0) {
      x = -x;
      y = -y;
    }
    z = PIO4 - x;
    w = PIO4LO - y;
    x = z + w;
    y = 0;
  }
  z = x * x;
  w = z * z;
  r = T[1] + w * (T[3] + w * (T[5] + w * (T[7] + w * (T[9] + w * T[11]))));
  v = z * (T[2] + w * (T[4] + w * (T[6] + w * (T[8] + w * (T[10] + w * T[12])))));
  s = z * x;
  r = y + z * (s * (r + v) + y);
  r += T[0] * s;
  w = x + r;
  if (ix >= 0x3fe59428) {
    v = iy;
    return (1 - ((hx >> 30) & 2)) * (v - 2 * (x - ((w * w) / (w + v) - r)));
  }
  if (iy === 1) return w;
  z = withLo0(w);
  v = r - (z - x);
  const a = -1 / w;
  const t = withLo0(a);
  s = 1 + t * z;
  return t + a * (s + t * v);
}

export function tan(v: number): number {
  const x = +v;
  const ax = x < 0 ? -x : x;
  if (ax < PIO4_CUT) return kernelTan(x, 0, 1);
  if (!(ax < HUGE_ARG)) return ax === Infinity || x !== x ? x - x : native.tan(x);
  const n = remPio2(x);
  return kernelTan(RY[0], RY[1], 1 - ((n & 1) << 1));
}

// ---- atan, atan2 (fdlibm s_atan.c, e_atan2.c) --------------------------------------------------------

const ATANHI = [4.63647609000806093515e-1, 7.85398163397448278999e-1, 9.82793723247329054082e-1, 1.57079632679489655800e0];
const ATANLO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const AT = [
  3.33333333333329318027e-1, -1.99999999998764832476e-1, 1.42857142725034663711e-1, -1.11111104054623557880e-1, 9.09088713343650656196e-2, -7.69187620504482999495e-2,
  6.66107313738753120669e-2, -5.83357013379057348645e-2, 4.97687799461593236017e-2, -3.65315727442169155270e-2, 1.62858201153657823623e-2,
];

export function atan(v: number): number {
  let x = +v;
  const hx = hiWord(x);
  const ix = hx & 0x7fffffff;
  let id: number;
  if (ix >= 0x44100000) {
    // |x| >= 2^66
    if (x !== x) return x + x;
    return hx > 0 ? ATANHI[3] + ATANLO[3] : -ATANHI[3] - ATANLO[3];
  }
  if (ix < 0x3fdc0000) {
    // |x| < 0.4375
    if (ix < 0x3e200000) return x; // |x| < 2^-29
    id = -1;
  } else {
    x = Math.abs(x);
    if (ix < 0x3ff30000) {
      if (ix < 0x3fe60000) {
        id = 0;
        x = (2 * x - 1) / (2 + x);
      } else {
        id = 1;
        x = (x - 1) / (x + 1);
      }
    } else if (ix < 0x40038000) {
      id = 2;
      x = (x - 1.5) / (1 + 1.5 * x);
    } else {
      id = 3;
      x = -1 / x;
    }
  }
  const z = x * x;
  const w = z * z;
  const s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
  const s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
  if (id < 0) return x - x * (s1 + s2);
  const r = ATANHI[id] - (x * (s1 + s2) - ATANLO[id] - x);
  return hx < 0 ? -r : r;
}

const PI_O_4 = 7.8539816339744827900e-1;
const PI_O_2 = 1.5707963267948965580e0;
const PI = 3.1415926535897931160e0;
const PI_LO = 1.2246467991473531772e-16;
const TINY = 1e-300;

export function atan2(yv: number, xv: number): number {
  const y = +yv;
  const x = +xv;
  if (x !== x || y !== y) return x + y;
  const hx = hiWord(x);
  const ix = hx & 0x7fffffff;
  const lx = loWord(x);
  const hy = hiWord(y);
  const iy = hy & 0x7fffffff;
  const ly = loWord(y);
  if (((hx - 0x3ff00000) | lx) === 0) return atan(y); // x = 1
  const m = ((hy >>> 31) & 1) | ((hx >>> 30) & 2); // 2 * sign(x) + sign(y)
  if ((iy | ly) === 0) {
    // y = 0
    if (m <= 1) return y;
    return m === 2 ? PI + TINY : -PI - TINY;
  }
  if ((ix | lx) === 0) return hy < 0 ? -PI_O_2 - TINY : PI_O_2 + TINY; // x = 0
  if (ix === 0x7ff00000) {
    if (iy === 0x7ff00000) {
      if (m === 0) return PI_O_4 + TINY;
      if (m === 1) return -PI_O_4 - TINY;
      if (m === 2) return 3 * PI_O_4 + TINY;
      return -3 * PI_O_4 - TINY;
    }
    if (m === 0) return 0;
    if (m === 1) return -0;
    if (m === 2) return PI + TINY;
    return -PI - TINY;
  }
  if (iy === 0x7ff00000) return hy < 0 ? -PI_O_2 - TINY : PI_O_2 + TINY;
  const k = (iy - ix) >> 20;
  let z: number;
  if (k > 60) z = PI_O_2 + 0.5 * PI_LO;
  else if (hx < 0 && k < -60) z = 0;
  else z = atan(Math.abs(y / x));
  if (m === 0) return z;
  if (m === 1) return -z;
  if (m === 2) return PI - (z - PI_LO);
  return z - PI_LO - PI;
}

// asin: fdlibm e_asin.c
const PIO2_HI = 1.57079632679489655800e0;
const PIO2_LO = 6.12323399573676603587e-17;
const PIO4_HI = 7.85398163397448278999e-1;
const PS0 = 1.66666666666666657415e-1;
const PS1 = -3.25565818622400915405e-1;
const PS2 = 2.01212532134862925881e-1;
const PS3 = -4.00555345006794114027e-2;
const PS4 = 7.91534994289814532176e-4;
const PS5 = 3.47933107596021167570e-5;
const QS1 = -2.40339491173441421878e0;
const QS2 = 2.02094576023350569471e0;
const QS3 = -6.88283971605453293030e-1;
const QS4 = 7.70381505559019352791e-2;

export function asin(v: number): number {
  const x = +v;
  const hx = hiWord(x);
  const ix = hx & 0x7fffffff;
  let t: number;
  let w: number;
  let p: number;
  let q: number;
  if (ix >= 0x3ff00000) {
    // |x| >= 1
    if (((ix - 0x3ff00000) | loWord(x)) === 0) return x * PIO2_HI + x * PIO2_LO;
    return NaN;
  }
  if (ix < 0x3fe00000) {
    // |x| < 0.5
    if (ix < 0x3e400000) return x; // |x| < 2^-27
    t = x * x;
    p = t * (PS0 + t * (PS1 + t * (PS2 + t * (PS3 + t * (PS4 + t * PS5)))));
    q = 1 + t * (QS1 + t * (QS2 + t * (QS3 + t * QS4)));
    w = p / q;
    return x + x * w;
  }
  w = 1 - Math.abs(x);
  t = w * 0.5;
  p = t * (PS0 + t * (PS1 + t * (PS2 + t * (PS3 + t * (PS4 + t * PS5)))));
  q = 1 + t * (QS1 + t * (QS2 + t * (QS3 + t * QS4)));
  const s = Math.sqrt(t);
  if (ix >= 0x3fef3333) {
    // |x| > 0.975
    w = p / q;
    t = PIO2_HI - (2 * (s + s * w) - PIO2_LO);
  } else {
    w = withLo0(s);
    const c = (t - w * w) / (s + w);
    const r = p / q;
    p = 2 * s * r - (PIO2_LO - 2 * c);
    q = PIO4_HI - 2 * w;
    t = PIO4_HI - (p - q);
  }
  return hx > 0 ? t : -t;
}

// ---- exp, log (fdlibm e_exp.c, e_log.c) ---------------------------------------------------------------

const O_THRESHOLD = 7.09782712893383973096e2;
const U_THRESHOLD = -7.45133219101941108420e2;
const LN2HI = [6.93147180369123816490e-1, -6.93147180369123816490e-1];
const LN2LO = [1.90821492927058770002e-10, -1.90821492927058770002e-10];
const INVLN2 = 1.44269504088896338700e0;
const P1 = 1.66666666666666019037e-1;
const P2 = -2.77777777770155933842e-3;
const P3 = 6.61375632143793436117e-5;
const P4 = -1.65339022054652515390e-6;
const P5 = 4.13813679705723846039e-8;
const TWOM1000 = 9.33263618503218878990e-302;

export function exp(v: number): number {
  let x = +v;
  let hx = hiWord(x);
  const xsb = (hx >>> 31) & 1;
  hx &= 0x7fffffff;
  let hi = 0;
  let lo = 0;
  let k = 0;
  if (hx >= 0x40862e42) {
    // |x| >= 709.78
    if (hx >= 0x7ff00000) {
      if (x !== x) return x + x;
      return xsb === 0 ? x : 0;
    }
    if (x > O_THRESHOLD) return Infinity;
    if (x < U_THRESHOLD) return 0;
  }
  if (hx > 0x3fd62e42) {
    // |x| > 0.5 ln2
    if (hx < 0x3ff0a2b2) {
      hi = x - LN2HI[xsb];
      lo = LN2LO[xsb];
      k = 1 - xsb - xsb;
    } else {
      k = Math.trunc(INVLN2 * x + (xsb ? -0.5 : 0.5));
      hi = x - k * LN2HI[0];
      lo = k * LN2LO[0];
    }
    x = hi - lo;
  } else if (hx < 0x3e300000) {
    return 1 + x; // |x| < 2^-28
  }
  const t = x * x;
  const c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
  if (k === 0) return 1 - ((x * c) / (c - 2) - x);
  const y = 1 - (lo - (x * c) / (2 - c) - hi);
  if (k >= -1021) return withHi(y, hiWord(y) + (k << 20));
  return withHi(y, hiWord(y) + ((k + 1000) << 20)) * TWOM1000;
}

const LN2_HI = 6.93147180369123816490e-1;
const LN2_LO = 1.90821492927058770002e-10;
const TWO54 = 1.80143985094819840000e16;
const LG1 = 6.666666666666735130e-1;
const LG2 = 3.999999999940941908e-1;
const LG3 = 2.857142874366239149e-1;
const LG4 = 2.222219843214978396e-1;
const LG5 = 1.818357216161805012e-1;
const LG6 = 1.531383769920937332e-1;
const LG7 = 1.479819860511658591e-1;

export function log(v: number): number {
  let x = +v;
  let hx = hiWord(x);
  const lx = loWord(x);
  let k = 0;
  if (hx < 0x00100000) {
    // x < 2^-1022
    if (((hx & 0x7fffffff) | lx) === 0) return -Infinity;
    if (hx < 0) return NaN;
    k -= 54;
    x *= TWO54;
    hx = hiWord(x);
  }
  if (hx >= 0x7ff00000) return x + x;
  k += (hx >> 20) - 1023;
  hx &= 0x000fffff;
  const i0 = (hx + 0x95f64) & 0x100000;
  x = withHi(x, hx | (i0 ^ 0x3ff00000)); // normalize x or x/2
  k += i0 >> 20;
  const f = x - 1;
  if ((0x000fffff & (2 + hx)) < 3) {
    // |f| < 2^-20
    if (f === 0) return k === 0 ? 0 : k * LN2_HI + k * LN2_LO;
    const R = f * f * (0.5 - 0.33333333333333333 * f);
    return k === 0 ? f - R : k * LN2_HI - (R - k * LN2_LO - f);
  }
  const s = f / (2 + f);
  const dk = k;
  const z = s * s;
  let i = hx - 0x6147a;
  const w = z * z;
  const j = 0x6b851 - hx;
  const t1 = w * (LG2 + w * (LG4 + w * LG6));
  const t2 = z * (LG1 + w * (LG3 + w * (LG5 + w * LG7)));
  i |= j;
  const R = t2 + t1;
  if (i > 0) {
    const hfsq = 0.5 * f * f;
    return k === 0 ? f - (hfsq - s * (hfsq + R)) : dk * LN2_HI - (hfsq - (s * (hfsq + R) + dk * LN2_LO) - f);
  }
  return k === 0 ? f - s * (f - R) : dk * LN2_HI - (s * (f - R) - dk * LN2_LO - f);
}

// ---- pow, hypot --------------------------------------------------------------------------------------

// pow: fdlibm e_pow.c (the special values, which the language defines exactly, are left to the engine)
const BP = [1, 1.5];
const DP_H = [0, 5.84962487220764160156e-1];
const DP_L = [0, 1.35003920212974897128e-8];
const TWO53 = 9007199254740992;
const L1 = 5.99999999999994648725e-1;
const L2 = 4.28571428578550184252e-1;
const L3 = 3.33333329818377432918e-1;
const L4 = 2.72728123808534006489e-1;
const L5 = 2.30660745775561754067e-1;
const L6 = 2.06975017800338417784e-1;
const LN2_P = 6.93147180559945286227e-1;
const LN2_PH = 6.93147182464599609375e-1;
const LN2_PL = -1.90465429995776804525e-9;
const OVT = 8.0085662595372944372e-17;
const CP = 9.61796693925975554329e-1;
const CP_H = 9.61796700954437255859e-1;
const CP_L = -7.02846165095275826516e-9;
const IVLN2 = 1.44269504088896338700e0;
const IVLN2_H = 1.44269502162933349609e0;
const IVLN2_L = 1.92596299112661746887e-8;


function scalbn(x: number, n: number): number {
  // Exact scaling by powers of two (a few steps keep every intermediate finite).
  let r = x;
  let k = n;
  while (k > 1000) {
    r *= 2 ** 1000;
    k -= 1000;
  }
  while (k < -1000) {
    r *= 2 ** -1000;
    k += 1000;
  }
  return r * 2 ** k;
}

export function pow(xv: number, yv: number): number {
  const x = +xv;
  const y = +yv;
  if (y === 0) return 1;
  if (x !== x || y !== y || x === 0 || !Number.isFinite(x) || !Number.isFinite(y)) return native.pow(x, y); // exact by the spec
  const hx = hiWord(x);
  const lx = loWord(x);
  const hy = hiWord(y);
  const ly = loWord(y);
  let ix = hx & 0x7fffffff;
  const iy = hy & 0x7fffffff;
  let yisint = 0;
  if (hx < 0) {
    if (iy >= 0x43400000) yisint = 2;
    else if (iy >= 0x3ff00000) {
      const k = (iy >> 20) - 0x3ff;
      if (k > 20) {
        const j = ly >>> (52 - k);
        if (((j << (52 - k)) >>> 0) === ly) yisint = 2 - (j & 1);
      } else if (ly === 0) {
        const j = iy >> (20 - k);
        if (j << (20 - k) === iy) yisint = 2 - (j & 1);
      }
    }
  }
  if (ly === 0) {
    if (iy === 0x3ff00000) return hy < 0 ? 1 / x : x; // y = +-1
    if (hy === 0x40000000) return x * x; // y = 2
    if (hy === 0x3fe00000 && hx >= 0) return Math.sqrt(x); // y = 0.5
  }
  let ax = Math.abs(x);
  if (lx === 0 && ix === 0x3ff00000) {
    // x = +-1
    let z = ax;
    if (hy < 0) z = 1 / z;
    if (hx < 0) {
      if (yisint === 0) return NaN;
      if (yisint === 1) z = -z;
    }
    return z;
  }
  let n = (hx >> 31) + 1;
  if ((n | yisint) === 0) return NaN; // (x < 0) ** non-integer
  let s = 1;
  if ((n | (yisint - 1)) === 0) s = -1; // (x < 0) ** odd integer
  let t1: number;
  let t2: number;
  if (iy > 0x41e00000) {
    // |y| > 2^31
    if (iy > 0x43f00000) {
      if (ix <= 0x3fefffff) return hy < 0 ? Infinity : 0;
      if (ix >= 0x3ff00000) return hy > 0 ? Infinity : 0;
    }
    if (ix < 0x3fefffff) return hy < 0 ? s * Infinity : s * 0;
    if (ix > 0x3ff00000) return hy > 0 ? s * Infinity : s * 0;
    const t = ax - 1;
    const w = t * t * (0.5 - t * (0.3333333333333333333333 - t * 0.25));
    const u = IVLN2_H * t;
    const v = t * IVLN2_L - w * IVLN2;
    t1 = withLo0(u + v);
    t2 = v - (t1 - u);
  } else {
    n = 0;
    if (ix < 0x00100000) {
      ax *= TWO53;
      n -= 53;
      ix = hiWord(ax);
    }
    n += (ix >> 20) - 0x3ff;
    const j = ix & 0x000fffff;
    ix = j | 0x3ff00000;
    let k: number;
    if (j <= 0x3988e) k = 0;
    else if (j < 0xbb67a) k = 1;
    else {
      k = 0;
      n += 1;
      ix -= 0x00100000;
    }
    ax = withHi(ax, ix);
    let u = ax - BP[k];
    let v = 1 / (ax + BP[k]);
    const ss = u * v;
    const sH = withLo0(ss);
    let tH = fromWords(((ix >> 1) | 0x20000000) + 0x00080000 + (k << 18), 0);
    let tL = ax - (tH - BP[k]);
    const sL = v * (u - sH * tH - sH * tL);
    let s2 = ss * ss;
    let r = s2 * s2 * (L1 + s2 * (L2 + s2 * (L3 + s2 * (L4 + s2 * (L5 + s2 * L6)))));
    r += sL * (sH + ss);
    s2 = sH * sH;
    tH = withLo0(3 + s2 + r);
    tL = r - (tH - 3 - s2);
    u = sH * tH;
    v = sL * tH + tL * ss;
    const pH = withLo0(u + v);
    const pL = v - (pH - u);
    const zH = CP_H * pH;
    const zL = CP_L * pH + pL * CP + DP_L[k];
    const t = n;
    t1 = withLo0(zH + zL + DP_H[k] + t);
    t2 = zL - (t1 - t - DP_H[k] - zH);
  }
  const y1 = withLo0(y);
  const pL = (y - y1) * t1 + y * t2;
  let pH = y1 * t1;
  let z = pL + pH;
  let j = hiWord(z);
  let i = loWord(z);
  if (j >= 0x40900000) {
    // z >= 1024
    if (((j - 0x40900000) | i) !== 0) return s * Infinity;
    if (pL + OVT > z - pH) return s * Infinity;
  } else if ((j & 0x7fffffff) >= 0x4090cc00) {
    // z <= -1075
    if (((j - 0xc090cc00) | i) !== 0) return s * 0;
    if (pL <= z - pH) return s * 0;
  }
  i = j & 0x7fffffff;
  let k = (i >> 20) - 0x3ff;
  n = 0;
  if (i > 0x3fe00000) {
    n = j + (0x00100000 >> (k + 1));
    k = ((n & 0x7fffffff) >> 20) - 0x3ff;
    const t = fromWords(n & ~(0x000fffff >> k), 0);
    n = ((n & 0x000fffff) | 0x00100000) >> (20 - k);
    if (j < 0) n = -n;
    pH -= t;
  }
  const t = withLo0(pL + pH);
  const u = t * LN2_PH;
  const v = (pL - (t - pH)) * LN2_P + t * LN2_PL;
  z = u + v;
  const w = v - (z - u);
  const tt = z * z;
  const tz = z - tt * (P1 + tt * (P2 + tt * (P3 + tt * (P4 + tt * P5))));
  const r = (z * tz) / (tz - 2) - (w + z * w);
  z = 1 - (r - z);
  j = hiWord(z);
  j += n << 20;
  if (j >> 20 <= 0) z = scalbn(z, n);
  else z = withHi(z, j);
  return s * z;
}

/** V8's algorithm (Kahan summation of the squares, scaled by the largest), on any engine. */
export function hypot(a?: number, b?: number, c?: number, ...more: number[]): number {
  const n = arguments.length;
  if (n === 0) return 0;
  if (n > 3) return hypotN([a, b, c, ...more] as number[]);
  // (One to three arguments, the common case, without an array: the physics calls this every step.)
  const x = Math.abs(+(a as number));
  const y = n > 1 ? Math.abs(+(b as number)) : 0;
  const z = n > 2 ? Math.abs(+(c as number)) : 0;
  if (x === Infinity || y === Infinity || z === Infinity) return Infinity;
  if (x !== x || y !== y || z !== z) return NaN;
  let max = x > y ? x : y;
  if (z > max) max = z;
  if (max === 0) return 0;
  let sum = 0;
  let comp = 0;
  let q = x / max;
  let summand = q * q - comp;
  let pre = sum + summand;
  comp = pre - sum - summand;
  sum = pre;
  if (n > 1) {
    q = y / max;
    summand = q * q - comp;
    pre = sum + summand;
    comp = pre - sum - summand;
    sum = pre;
  }
  if (n > 2) {
    q = z / max;
    summand = q * q - comp;
    pre = sum + summand;
    sum = pre;
  }
  return Math.sqrt(sum) * max;
}

function hypotN(args: number[]): number {
  let max = 0;
  let nan = false;
  const abs = args.map((v) => Math.abs(+v));
  for (const a of abs) {
    if (a === Infinity) return Infinity;
    if (a !== a) nan = true;
    else if (a > max) max = a;
  }
  if (nan) return NaN;
  if (max === 0) return 0;
  let sum = 0;
  let comp = 0;
  for (const a of abs) {
    const q = a / max;
    const summand = q * q - comp;
    const pre = sum + summand;
    comp = pre - sum - summand;
    sum = pre;
  }
  return Math.sqrt(sum) * max;
}

// ---- install -----------------------------------------------------------------------------------------

const MARK = '__loamlineDeterministicMath';

/** Replace Math's transcendental functions with the ones above (once). */
export function installDeterministicMath(): void {
  const m = Math as unknown as Record<string, unknown>;
  if (m[MARK]) return;
  m.sin = sin;
  m.cos = cos;
  m.tan = tan;
  m.atan = atan;
  m.atan2 = atan2;
  m.asin = asin;
  m.exp = exp;
  m.log = log;
  m.pow = pow;
  m.hypot = hypot;
  Object.defineProperty(Math, MARK, { value: true });
}

/** True once installed. */
export function deterministicMathInstalled(): boolean {
  return !!(Math as unknown as Record<string, unknown>)[MARK];
}

/** The engine's own functions, for tests. */
export const nativeMath = native;

installDeterministicMath();
