import * as THREE from 'three';
import { BRASS, BuildCtx, DARK, DARKER, PartSet, RUBBER, SILVER, STEEL, TREAD, finish } from './bikeKit';
import { clamp, num, v3 } from './geo';

export interface WheelOpts {
  rear: boolean;
  /** Half the hub's over-locknut width (the dropout faces). */
  hubHalf: number;
  rotorR: number;
  rotorX: number;
}

export interface WheelDims {
  /** Outer radius of the tyre carcass (the knobs stand on this). */
  carcassR: number;
  rimOuterR: number;
  rimInnerR: number;
  tyreHalfW: number;
  knobH: number;
}

/** Sizes shared by the wheel builder and the parts that must clear it (fork arch, stays, fender). */
export function wheelDims(ctx: BuildCtx): WheelDims {
  const d = ctx.d;
  const wr = clamp(num(ctx.spec.wheelRadius, 0.36), 0.25, 0.42);
  const knobH = (0.0062 + ctx.lvTires * 0.002) * d.knobScale;
  const tyreH = d.tyreWidth * 0.9;
  const carcassR = wr - knobH;
  const rimOuterR = carcassR - tyreH + 0.007;
  return { carcassR, rimOuterR, rimInnerR: rimOuterR - (d.kind === 'dh' || d.kind === 'dj' ? 0.021 : 0.024), tyreHalfW: d.tyreWidth / 2, knobH };
}

/**
 * One wheel, axle along X through the origin. Rotor on the rider's left (+X), cassette on the
 * right. Two meshes: rubber (matte) and everything else (metal).
 */
export function buildWheel(ctx: BuildCtx, opts: WheelOpts): THREE.Group {
  const d = ctx.d;
  const hero = ctx.hero;
  const set = new PartSet();
  const dim = wheelDims(ctx);
  const origin = v3();
  const lv = ctx.lvTires;
  const hw = dim.tyreHalfW;
  const Rc = dim.carcassR;
  const H = d.tyreWidth * 0.9;
  const rows = hero ? d.knobs : Math.max(18, Math.round(d.knobs * 0.72));
  const pitch = (Math.PI * 2) / rows;

  // ---- Tyre carcass: one flat facet per knob row --------------------------------------------
  const sidewall = new THREE.Color(lv >= 3 ? '#2e2f34' : RUBBER);
  const tread = new THREE.Color(TREAD);
  const patch = ctx.accent;
  const profile: Array<[number, number]> = hero
    ? [
        [Rc - H, -hw * 0.52],
        [Rc - H * 0.66, -hw * 0.95],
        [Rc - H * 0.33, -hw],
        [Rc - H * 0.1, -hw * 0.8],
        [Rc, -hw * 0.42],
        [Rc, hw * 0.42],
        [Rc - H * 0.1, hw * 0.8],
        [Rc - H * 0.33, hw],
        [Rc - H * 0.66, hw * 0.95],
        [Rc - H, hw * 0.52],
      ]
    : [
        [Rc - H, -hw * 0.52],
        [Rc - H * 0.5, -hw],
        [Rc - H * 0.12, -hw * 0.82],
        [Rc, -hw * 0.4],
        [Rc, hw * 0.4],
        [Rc - H * 0.12, hw * 0.82],
        [Rc - H * 0.5, hw],
        [Rc - H, hw * 0.52],
      ];
  const lastFacet = profile.length - 2;
  set.matte.lathe(profile, rows, RUBBER, origin, 'x', {
    phase: -pitch / 2,
    facetColor: (facet, seg) => {
      // Sidewall facets: a pair of hot-patch blocks per side from tyre level 2 (four at level 3).
      const side = facet <= 1 || facet >= lastFacet - 1;
      if (!side) return tread;
      const lower = facet === 0 || facet === lastFacet;
      if (lv >= 2 && !lower) {
        const q = seg % Math.round(rows / (lv >= 3 ? 3 : 2));
        if (q === 1 || q === 2) return patch;
      }
      return sidewall;
    },
  });

  // ---- Tread ----------------------------------------------------------------------------------
  // Centre knobs are ramped wedges (they roll in on a slope, as real ones do); shoulder knobs are
  // square blocks tipped out over the edge. Rows alternate a close pair with a wide pair.
  const kh = dim.knobH;
  const kLen = pitch * (0.62 - lv * 0.05); // angular length of a knob: tighter tread rolls faster
  const knobCol = TREAD;
  const pt = (r: number, x: number, ang: number): THREE.Vector3 => v3(x, Math.cos(ang) * r, Math.sin(ang) * r);
  const ramp = (ang: number, x0: number, x1: number, h: number, base: number): void => {
    // Leading edge at the carcass, trailing edge h proud.
    const a0 = ang - kLen / 2;
    const a1 = ang + kLen / 2;
    const b = base - 0.0012;
    const p0 = pt(b, x0, a0);
    const p1 = pt(b, x1, a0);
    const q0 = pt(base + h, x0, a0 + kLen * 0.24);
    const q1 = pt(base + h, x1, a0 + kLen * 0.24);
    const t0 = pt(base + h, x0, a1);
    const t1 = pt(base + h, x1, a1);
    const e0 = pt(b, x0, a1 + kLen * 0.06);
    const e1 = pt(b, x1, a1 + kLen * 0.06);
    const ref = pt(base - 0.01, (x0 + x1) / 2, ang);
    set.matte.quad(p0, p1, q1, q0, knobCol, ref); // ramp
    set.matte.quad(q0, q1, t1, t0, knobCol, ref); // top
    set.matte.quad(t0, t1, e1, e0, knobCol, ref); // braking edge
    if (hero) {
      set.matte.tri(p0, q0, e0, knobCol, ref);
      set.matte.tri(q0, t0, e0, knobCol, ref);
      set.matte.tri(p1, q1, e1, knobCol, ref);
      set.matte.tri(q1, t1, e1, knobCol, ref);
    }
  };
  const shoulder = (ang: number, side: number, long: boolean): void => {
    const len = kLen * (long ? 1.05 : 0.8);
    const a0 = ang - len / 2;
    const a1 = ang + len / 2;
    // Block sits on the shoulder facet, leaning out: inner top edge, outer top edge, outer foot.
    const rIn = Rc - H * 0.02 + kh * 0.9;
    const rOut = Rc - H * 0.12 + kh * 1.05;
    const xIn = side * hw * 0.5;
    const xOut = side * (hw * 0.84 + kh * 0.55);
    const rFoot = Rc - H * 0.26;
    const xFoot = side * hw * 0.98;
    const rInFoot = Rc - 0.0015;
    const ref = pt(Rc - H * 0.3, side * hw * 0.5, ang);
    const A0 = pt(rIn, xIn, a0);
    const A1 = pt(rIn, xIn, a1);
    const B0 = pt(rOut, xOut, a0);
    const B1 = pt(rOut, xOut, a1);
    const C0 = pt(rFoot, xFoot, a0);
    const C1 = pt(rFoot, xFoot, a1);
    const D0 = pt(rInFoot, xIn, a0);
    const D1 = pt(rInFoot, xIn, a1);
    set.matte.quad(A0, A1, B1, B0, knobCol, ref); // top
    set.matte.quad(B0, B1, C1, C0, knobCol, ref); // outer wall
    if (hero) {
      set.matte.quad(A1, B1, C1, D1, knobCol, ref); // trailing end
      set.matte.quad(A0, B0, C0, D0, knobCol, ref); // leading end
      set.matte.quad(A0, A1, D1, D0, knobCol, ref); // inner wall
    }
  };
  for (let i = 0; i < rows; i++) {
    const ang = i * pitch;
    if (hero) {
      if (i % 2 === 0) {
        ramp(ang, -hw * 0.36, -hw * 0.05, kh, Rc);
        ramp(ang, hw * 0.05, hw * 0.36, kh, Rc);
      } else {
        ramp(ang, -hw * 0.5, -hw * 0.2, kh, Rc - 0.0006);
        ramp(ang, hw * 0.2, hw * 0.5, kh, Rc - 0.0006);
      }
    } else {
      ramp(ang, -hw * 0.4, hw * 0.4, kh, Rc);
    }
    shoulder(ang + pitch / 2, 1, i % 2 === 0);
    shoulder(ang + pitch / 2, -1, i % 2 === 1);
  }

  // ---- Rim -------------------------------------------------------------------------------------
  const Ro = dim.rimOuterR;
  const Ri = dim.rimInnerR;
  const rw = d.kind === 'dh' || d.kind === 'enduro' ? 0.0175 : 0.016;
  const rimSegs = hero ? Math.max(rows, 32) : 18;
  const rimCol = new THREE.Color(ctx.livery.rimColor);
  const rimMark = rimCol.getHSL({ h: 0, s: 0, l: 0 }).l > 0.45 ? new THREE.Color(DARKER) : new THREE.Color('#e9e7e0');
  const rimProfile: Array<[number, number]> = hero
    ? [
        [Ro, rw],
        [Ro - 0.008, rw],
        [Ri + 0.004, rw * 0.72],
        [Ri, rw * 0.3],
        [Ri, -rw * 0.3],
        [Ri + 0.004, -rw * 0.72],
        [Ro - 0.008, -rw],
        [Ro, -rw],
      ]
    : [
        [Ro, rw],
        [Ri + 0.003, rw * 0.75],
        [Ri, 0],
        [Ri + 0.003, -rw * 0.75],
        [Ro, -rw],
      ];
  const markEvery = Math.round(rimSegs / 2);
  set.metal.lathe(rimProfile, rimSegs, rimCol, origin, 'x', {
    facetColor: (facet, seg) => {
      // Rim decal: three bars either side of the valve and again opposite, on the deep side walls.
      const wall = hero ? facet === 1 || facet === 5 : facet === 0 || facet === 3;
      if (!wall) return null;
      const q = seg % markEvery;
      return q === 1 || q === 2 || q === markEvery - 2 ? rimMark : null;
    },
  });

  // ---- Hub -------------------------------------------------------------------------------------
  const hubHalf = opts.hubHalf;
  const fl = opts.rear ? 0.0305 : 0.028; // flange radius
  const xL = opts.rear ? 0.034 : 0.029; // rotor-side flange
  const xR = opts.rear ? -0.019 : -0.033; // drive-side flange
  const hubCol = d.kind === 'dj' || d.kind === 'dh' ? ctx.accent : new THREE.Color(DARK);
  const hubSegs = hero ? 12 : 6;
  set.metal.lathe(
    hero
      ? [
          [0.0105, hubHalf],
          [0.0125, xL + 0.012],
          [0.0175, xL + 0.006],
          [fl, xL + 0.0035],
          [fl, xL - 0.0015],
          [0.016, xL - 0.007],
          [0.0135, xR + 0.008],
          [fl, xR + 0.0015],
          [fl, xR - 0.0035],
          [0.0175, xR - 0.006],
          [0.0125, opts.rear ? xR - 0.01 : xR - 0.012],
          [0.0105, -hubHalf],
        ]
      : [
          [0.011, hubHalf],
          [fl, xL + 0.003],
          [0.015, xL - 0.008],
          [0.015, xR + 0.008],
          [fl, xR - 0.003],
          [0.011, -hubHalf],
        ],
    hubSegs,
    hubCol,
    origin,
    'x',
    { facetColor: (facet) => (hero && (facet === 0 || facet === 10) ? DARKER : null) }
  );

  // ---- Spokes: three-cross lacing, alternate flanges, alternate leading / trailing ------------
  const spokes = hero ? d.spokes : 16;
  const cross = spokes >= 28 ? 3 : 2;
  const lead = (cross * Math.PI * 4) / spokes;
  const rSp = hero ? 0.0017 : 0.0024;
  const holeR = fl - 0.004;
  for (let j = 0; j < spokes; j++) {
    const left = j % 2 === 0;
    const dir = Math.floor(j / 2) % 2 === 0 ? 1 : -1;
    const aRim = (j / spokes) * Math.PI * 2 + Math.PI / spokes;
    const aHub = aRim + dir * lead;
    const fx = left ? xL + 0.001 + dir * 0.0015 : xR - 0.001 - dir * 0.0015;
    const hubPt = v3(fx, Math.cos(aHub) * holeR, Math.sin(aHub) * holeR);
    const rimPt = v3((left ? 1 : -1) * 0.004, Math.cos(aRim) * (Ri + 0.001), Math.sin(aRim) * (Ri + 0.001));
    if (hero) {
      const nip = rimPt.clone().lerp(hubPt, 0.016 / rimPt.distanceTo(hubPt));
      set.metal.tube(hubPt, nip, rSp, rSp, 3, STEEL, { caps: false });
      set.metal.tube(nip, rimPt, rSp * 1.9, rSp * 1.9, 3, BRASS, { caps: false });
    } else {
      set.metal.tube(hubPt, rimPt, rSp, rSp, 3, STEEL, { caps: false });
    }
  }

  // Valve stem, between two spokes.
  if (hero) {
    set.metal.rod(v3(0, Ri + 0.002, 0), v3(0, Ri - 0.03, 0), 0.0028, 4, BRASS, false);
    set.metal.rod(v3(0, Ri - 0.03, 0), v3(0, Ri - 0.04, 0), 0.0036, 4, ctx.lvTires >= 2 ? ctx.accent : DARKER);
  }

  // ---- Disc rotor: scalloped braking band on swept arms ----------------------------------------
  {
    const rx = opts.rotorX;
    const rO = opts.rotorR;
    const rI = rO - 0.0145;
    const segs = hero ? 24 : 14;
    const bandA = new THREE.Color(SILVER);
    const bandB = new THREE.Color('#bfc4cb');
    const floating = ctx.lvBrakes >= 3;
    const t = 0.001;
    const ring = (j: number, r: number, x: number): THREE.Vector3 => {
      const a = (j / segs) * Math.PI * 2;
      const rr = r === rO && j % 2 === 1 ? r - 0.0035 : r;
      return v3(x, Math.cos(a) * rr, Math.sin(a) * rr);
    };
    const inside = v3(rx, 0, 0);
    for (let j = 0; j < segs; j++) {
      const col = j % 2 === 0 ? bandA : bandB;
      for (const s of [1, -1]) {
        const x = rx + s * t;
        // Faces point away from the rotor's mid-plane.
        const ref = v3(rx - s * 0.05, 0, 0);
        set.metal.quad(ring(j, rI, x), ring(j + 1, rI, x), ring(j + 1, rO, x), ring(j, rO, x), col, ref);
      }
      if (hero) set.metal.quad(ring(j, rO, rx - t), ring(j + 1, rO, rx - t), ring(j + 1, rO, rx + t), ring(j, rO, rx + t), STEEL, inside);
    }
    // Carrier: centre ring + arms swept against the direction of rotation.
    const arms = hero ? 6 : 5;
    const armCol = floating ? ctx.accent : new THREE.Color(STEEL);
    const cR = 0.0245;
    for (let k = 0; k < arms; k++) {
      const a0 = (k / arms) * Math.PI * 2;
      const a1 = a0 + 0.42;
      const wIn = 0.2;
      const wOut = 0.085;
      const pIn0 = v3(0, Math.cos(a0 - wIn) * cR, Math.sin(a0 - wIn) * cR);
      const pIn1 = v3(0, Math.cos(a0 + wIn) * cR, Math.sin(a0 + wIn) * cR);
      const pOut0 = v3(0, Math.cos(a1 - wOut) * (rI + 0.002), Math.sin(a1 - wOut) * (rI + 0.002));
      const pOut1 = v3(0, Math.cos(a1 + wOut) * (rI + 0.002), Math.sin(a1 + wOut) * (rI + 0.002));
      for (const s of [1, -1]) {
        const x = rx + s * (floating ? 0.0018 : 0.0008);
        const ref = v3(rx - s * 0.05, 0, 0);
        set.metal.quad(pIn0.clone().setX(x), pIn1.clone().setX(x), pOut1.clone().setX(x), pOut0.clone().setX(x), armCol, ref);
      }
    }
    if (hero) {
      set.metal.lathe(
        [
          [0.0125, rx - 0.003],
          [cR + 0.002, rx - 0.003],
          [cR + 0.002, rx + 0.003],
          [0.0125, rx + 0.003],
        ],
        12,
        floating ? ctx.accent : STEEL,
        origin,
        'x',
        { phase: Math.PI / 12 }
      );
    }
  }

  // ---- Cassette / single cog -------------------------------------------------------------------
  if (opts.rear) {
    const segs = hero ? 14 : 8;
    let radii: number[];
    let x0: number; // inboard face (largest cog)
    let step: number;
    if (d.gears === 'wide') {
      radii = hero ? [0.104, 0.086, 0.071, 0.059, 0.048, 0.038, 0.029, 0.0215] : [0.104, 0.068, 0.036];
      x0 = -0.034;
      step = 0.036 / radii.length;
    } else if (d.gears === 'dh') {
      radii = hero ? [0.049, 0.042, 0.036, 0.03, 0.025, 0.021] : [0.049, 0.036, 0.024];
      x0 = -0.044;
      step = 0.026 / radii.length;
    } else {
      radii = [0.0265];
      x0 = -0.05;
      step = 0.004;
    }
    const prof: Array<[number, number]> = [[0.017, x0 + 0.006]];
    radii.forEach((r, i) => {
      prof.push([r, x0 - i * step], [r, x0 - (i + 1) * step + (d.gears === 'single' ? 0 : 0.0012)]);
    });
    const end = x0 - radii.length * step;
    prof.push([0.0155, end + (d.gears === 'single' ? 0 : 0.0012)], [0.0155, -opts.hubHalf + 0.002]);
    const big = new THREE.Color('#5d626a');
    const cogA = new THREE.Color(STEEL);
    const cogB = new THREE.Color('#8d949d');
    set.metal.lathe(prof, segs, STEEL, origin, 'x', {
      phase: Math.PI / segs,
      facetColor: (facet) => {
        if (d.gears === 'single') return facet <= 2 ? cogA : DARK;
        const cog = Math.floor(facet / 2);
        if (facet === 0) return big;
        if (cog === 0) return big;
        if (cog >= radii.length) return DARK;
        return cog % 2 === 0 ? cogA : cogB;
      },
    });
    if (d.gears === 'single') {
      // Spacer stack either side of the lone cog.
      set.metal.lathe(
        [
          [0.0195, -0.026],
          [0.0195, -opts.hubHalf + 0.004],
        ],
        segs,
        DARK,
        origin,
        'x'
      );
    }
  }

  const group = new THREE.Group();
  finish(ctx, set, group);
  return group;
}
