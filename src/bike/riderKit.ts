import * as THREE from 'three';
import { LiveryConfig } from '../types';

/**
 * The rider's kit palette, derived from the bike's livery so rider and bike read as a set.
 *
 * Three roles, as on the frame: a dominant (the jersey body and helmet shell take the frame's
 * primary), a neutral secondary (trousers, panels) and the livery's accent for the small things
 * (stripes, cuffs, knuckles, marks). Whatever paint a player picks, every fabric colour is kept
 * inside a lightness range where flat-shaded facets still read: nothing goes to pure black or
 * blown-out white, and marks are swapped to a neutral when the accent would vanish on its ground.
 */
export interface RiderKit {
  jersey: THREE.Color;
  jerseyShade: THREE.Color;
  /** Jersey side panels, yoke and the under-sleeve. */
  panel: THREE.Color;
  accent: THREE.Color;
  /** 'racing' kit: the colour the top of the jersey and the sleeves are dipped in, lettering on it, and the keyline under it. */
  top: THREE.Color;
  onTop: THREE.Color;
  keyline: THREE.Color;
  /** Marks that sit on the jersey colour (always readable on it). */
  mark: THREE.Color;
  /** Marks that sit on the panel / trouser colour. */
  markOnDark: THREE.Color;
  collar: THREE.Color;
  trouser: THREE.Color;
  trouserPanel: THREE.Color;
  /** Knee-pad sleeve (knit) and its hard cap. */
  knee: THREE.Color;
  padCap: THREE.Color;
  cuff: THREE.Color;
  sock: THREE.Color;
  sockBand: THREE.Color;
  neck: THREE.Color;
  helmet: THREE.Color;
  helmetSecond: THREE.Color;
  helmetStripe: THREE.Color;
  helmetTrim: THREE.Color;
  vent: THREE.Color;
  liner: THREE.Color;
  peakUnder: THREE.Color;
  strap: THREE.Color;
  strapMark: THREE.Color;
  goggleFrame: THREE.Color;
  lensTop: THREE.Color;
  lensBottom: THREE.Color;
  glove: THREE.Color;
  glovePalm: THREE.Color;
  gloveBack: THREE.Color;
  knuckle: THREE.Color;
  shoe: THREE.Color;
  shoeToe: THREE.Color;
  shoeTrim: THREE.Color;
  sole: THREE.Color;
  midsole: THREE.Color;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function hslOf(c: THREE.Color): Hsl {
  const o = { h: 0, s: 0, l: 0 };
  c.getHSL(o, THREE.SRGBColorSpace);
  return o;
}

function hsl(h: number, s: number, l: number): THREE.Color {
  return new THREE.Color().setHSL(((h % 1) + 1) % 1, Math.min(1, Math.max(0, s)), Math.min(1, Math.max(0, l)), THREE.SRGBColorSpace);
}

/** Only plain hex colours are accepted (liveries arrive from links, storage and other players). */
function parse(value: string | undefined, fallback: string): THREE.Color {
  const ok = typeof value === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
  return new THREE.Color(ok ? value : fallback);
}

/** Perceived lightness 0..1 (sRGB luma on the display values). */
function luma(c: THREE.Color): number {
  const s = c.clone().convertLinearToSRGB();
  return 0.2126 * s.r + 0.7152 * s.g + 0.0722 * s.b;
}

/** How far apart two colours look: 0 = same, about 1 = black against white. */
function contrast(a: THREE.Color, b: THREE.Color): number {
  const sa = a.clone().convertLinearToSRGB();
  const sb = b.clone().convertLinearToSRGB();
  const dl = Math.abs(luma(a) - luma(b));
  const dc = Math.hypot(sa.r - sb.r, sa.g - sb.g, sa.b - sb.b) / Math.sqrt(3);
  return Math.max(dl, dc * 0.85);
}

/** Bring a paint colour into the range a matte fabric can carry. */
function fabric(c: THREE.Color, minL: number, maxL: number, sat = 0.94): THREE.Color {
  const o = hslOf(c);
  return hsl(o.h, o.s * sat, Math.min(maxL, Math.max(minL, o.l)));
}

export function buildRiderKit(livery: LiveryConfig | string | undefined): RiderKit {
  const primaryIn = typeof livery === 'object' && livery ? livery.primaryColor : undefined;
  const accentIn = typeof livery === 'string' ? livery : livery?.accentColor;
  const accentRaw = parse(accentIn, '#f97316');
  // No primary given (legacy callers): a quiet graphite kit that lets the accent speak.
  const primaryRaw = primaryIn !== undefined ? parse(primaryIn, '#2b303c') : new THREE.Color('#353b47');

  const P = hslOf(primaryRaw);
  const jersey = fabric(primaryRaw, 0.2, 0.84);
  const jl = luma(jersey);
  const dark = jl < 0.3;
  const tintS = Math.min(0.07, P.s * 0.18);
  const jerseyShade = hsl(P.h, hslOf(jersey).s * 0.95, hslOf(jersey).l * 0.8);

  let accent = fabric(accentRaw, 0.22, 0.88, 1);
  const A = hslOf(accent);
  const white = new THREE.Color('#f1efe9');
  const ink = hsl(P.h, tintS * 0.6, 0.13);

  // Secondary: charcoal under a light or mid jersey, a lifted graphite under a dark one.
  const panel = dark ? hsl(P.h, tintS * 0.7, 0.46) : hsl(P.h, tintS, 0.235);
  const trouser = dark ? hsl(P.h, tintS * 0.6, 0.4) : hsl(P.h, tintS, 0.3);
  const trouserPanel = dark ? hsl(P.h, tintS * 0.6, 0.27) : hsl(P.h, tintS, 0.37);
  const knee = hsl(P.h, tintS * 0.5, 0.125);
  const padCap = hsl(P.h, tintS * 0.5, 0.27);

  const pick = (ground: THREE.Color, want: THREE.Color): THREE.Color => {
    if (contrast(ground, want) >= 0.2) return want;
    return luma(ground) > 0.5 ? ink.clone() : white.clone();
  };
  const mark = pick(jersey, accent);
  const markOnDark = pick(trouser, accent);
  // An accent that is itself near-black or near-white still has to show on the dark kit parts.
  if (contrast(accent, panel) < 0.12 && contrast(accent, jersey) < 0.12) accent = pick(jersey, accent);

  // The dip colour is the accent whenever it stands off the jersey; otherwise the dark panel tone.
  const top = contrast(jersey, accent) >= 0.2 ? accent.clone() : panel.clone();
  const onTop = contrast(top, jersey) >= 0.3 ? jersey.clone() : luma(top) > 0.5 ? ink.clone() : white.clone();
  const keyline = contrast(white, top) >= 0.25 && contrast(white, jersey) >= 0.25 ? white.clone() : contrast(ink, top) >= 0.25 && contrast(ink, jersey) >= 0.25 ? ink.clone() : onTop.clone();

  const helmet = fabric(primaryRaw, 0.1, 0.9, 1);
  const hl = luma(helmet);
  const helmetSecond = hl > 0.42 ? hsl(P.h, tintS, 0.23) : new THREE.Color('#e9e6de');
  const helmetStripe = pick(helmet, accent);
  const trim = new THREE.Color('#15171b');

  // Mirror lens: the accent pushed toward a hot highlight at the top and a deep tone below.
  const lensTop = hsl(A.h + 0.03, Math.max(0.55, A.s), 0.62);
  const lensBottom = hsl(A.h - 0.04, Math.max(0.5, A.s * 0.9), 0.2);

  return {
    jersey,
    jerseyShade,
    panel,
    accent,
    top,
    onTop,
    keyline,
    mark,
    markOnDark,
    collar: dark ? hsl(P.h, tintS, 0.5) : ink.clone(),
    trouser,
    trouserPanel,
    knee,
    cuff: ink.clone(),
    padCap,
    // Socks take the jersey colour: with shorts and dark pads between, they tie top to bottom.
    sock: jersey.clone(),
    sockBand: mark.clone(),
    neck: new THREE.Color('#16181c'),
    helmet,
    helmetSecond,
    helmetStripe,
    helmetTrim: trim,
    vent: new THREE.Color('#0b0c0e'),
    liner: new THREE.Color('#1a1c20'),
    peakUnder: helmet.clone().lerp(new THREE.Color('#101114'), 0.5),
    strap: new THREE.Color('#1b1d22'),
    strapMark: pick(new THREE.Color('#1b1d22'), accent),
    goggleFrame: new THREE.Color('#121317'),
    lensTop,
    lensBottom,
    glove: new THREE.Color('#3a3e46'),
    glovePalm: new THREE.Color('#25272c'),
    gloveBack: pick(new THREE.Color('#3a3e46'), accent),
    knuckle: new THREE.Color('#17181c'),
    shoe: new THREE.Color('#30343b'),
    shoeToe: new THREE.Color('#1a1c20'),
    shoeTrim: pick(new THREE.Color('#30343b'), accent),
    sole: new THREE.Color('#0f1012'),
    midsole: new THREE.Color('#b9b4a8'),
  };
}
