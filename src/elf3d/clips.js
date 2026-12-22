// Every move the Naughty Elf knows. A clip is a function of time (seconds) that returns the parts of the pose it changes.
import { clamp, lerp, smooth, bump } from './model.js';

export const REST = {
  x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, k: 1, sq: 1, hx: 0, hy: 0, hz: 0, bp: 0, br: 0, bt: 0, hp: 0, hr: 0, ht: 0, // whole body, hips, head
  Lx: 0.46, Ly: 0.13, Lz: 0.12, Lrx: 0, Lry: 0, Lrz: 0, Lc: 0.35, Lpt: 0, Le: 0, // left hand (body space), curl, pointing, elbow
  Rx: -0.46, Ry: 0.13, Rz: 0.12, Rrx: 0, Rry: 0, Rrz: 0, Rc: 0.35, Rpt: 0, Re: 0,
  lx: 0.2, ly: 0, lz: 0.02, lp: 0, lt: 0.32, // left foot: place, pitch, toe-out
  fx: -0.2, fy: 0, fz: 0.02, fp: 0, ft: 0.32, // right foot (clips write FR: [z, y, pitch], FRx, FRt)
  ex: 0, ey: 0, lid: 0.1, lidA: 0.55, low: 0.2, winkL: 0, winkR: 0, pu: 1, crazy: 0, by: 0, ba: 0.55, bq: 0.4, // eyes, brows
  mo: 0, ms: 0.75, mw: 0.45, mx: 0.1, sk: 0.35, to: 0, no: 1, ear: 0, droop: 0, shadow: 1, wide: 0, fl: 0,
};
const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const out = x => 1 - (1 - x) ** 3;
const back = x => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
// key(t, [time, value], [time, value]...) eased between keys
const key = (t, ...ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ease(seg(t, ks[i - 1][0], ks[i][0]))); return ks[ks.length - 1][1]; };
const pulse = (t, a, b, soft = 0.12) => ease(seg(t, a, a + soft)) * (1 - ease(seg(t, b - soft, b)));
const blink = (t, at = [0.9, 3.1, 3.35, 5.6], loop = 6.4) => { const q = t % loop; return Math.max(...at.map(a => bump(q, a, 0.055))); };

// feet for walking and running. ph 0..1; returns [z, y, pitch]
function step(ph, stride, lift, stance = 0.55) {
  ph = ((ph % 1) + 1) % 1;
  if (ph < stance) { const u = ph / stance; return [lerp(stride, -stride, u), 0, u < 0.18 ? lerp(-0.35, 0, u / 0.18) : u > 0.75 ? lerp(0, 0.55, (u - 0.75) / 0.25) : 0]; }
  const u = (ph - stance) / (1 - stance); return [lerp(-stride, stride, ease(u)), S(u * PI) * lift, lerp(0.75, -0.35, u)];
}

export const CLIPS = {
  // hanging around, up to no good
  idle(t) {
    const br = S(t * 2.2), look = key(t % 6.4, [0, 0], [0.8, 0], [1.0, 0.85], [2.0, 0.85], [2.25, -0.85], [3.3, -0.85], [3.6, 0], [6.4, 0]);
    const rub = pulse(t % 6.4, 3.6, 6.1, 0.35), r = S(t * 15) * 0.045 * rub;
    return { hy: -0.015 + br * 0.012, sq: 1 + br * 0.012, br: S(t * 1.1) * 0.035, hr: S(t * 1.1 + 0.6) * 0.06 + look * 0.05, ht: look * 0.38, hp: rub * 0.12, ex: look, ey: -rub * 0.1,
      Lx: lerp(0.47, 0.075, rub), Ly: lerp(0.12 + br * 0.012, 0.36 + r, rub), Lz: lerp(0.12, 0.46, rub), Lc: lerp(0.35, 0.25, rub), Lrx: rub * -0.5, Lry: rub * 0.2,
      Rx: lerp(-0.47, -0.075, rub), Ry: lerp(0.12 + br * 0.012, 0.36 - r, rub), Rz: lerp(0.12, 0.46, rub), Rc: lerp(0.35, 0.25, rub), Rrx: rub * -0.5, Rry: rub * -0.2,
      lid: 0.1 + blink(t) + rub * 0.12, ba: 0.5 + rub * 0.4, mo: rub * 0.28, ms: 0.75 + rub * 0.25, mw: 0.45 + rub * 0.35, ear: S(t * 1.7) * 0.08 + bump(t % 6.4, 1.05, 0.12) * 0.7 };
  },
  // big, slow cartoon tiptoe
  sneak(t) {
    const f = 1.35, a = step(t * f, 0.27, 0.3, 0.5), b = step(t * f + 0.5, 0.27, 0.3, 0.5), up = Math.abs(S(t * f * TAU)), sw = S(t * f * TAU);
    return { hy: -0.09 + up * 0.09, bp: 0.4, bt: sw * 0.12, br: sw * 0.05, hp: -0.3, ht: S(t * 1.4) * 0.35, hr: -sw * 0.07, sq: 1 + (up - 0.5) * 0.05,
      lz: a[0], ly: a[1], lp: a[2] + (a[1] < 0.01 ? 0.32 : 0.1), FR: [b[0], b[1], b[2] + (b[1] < 0.01 ? 0.32 : 0.1)], lx: 0.14, FRx: -0.14, lt: 0.05, FRt: 0.05,
      Lx: 0.23, Ly: 0.47 + S(t * f * TAU + 0.6) * 0.05, Lz: 0.44 + sw * 0.07, Lrx: 1.15 + sw * 0.15, Lc: 0.3, Le: 0.35, Rx: -0.23, Ry: 0.47 - S(t * f * TAU + 0.6) * 0.05, Rz: 0.44 - sw * 0.07, Rrx: 1.15 - sw * 0.15, Rc: 0.3, Re: 0.35,
      ex: S(t * 2.8), ey: 0, lid: 0.2 + blink(t, [1.7], 3), ba: 0.8, by: 0.1, ms: 0.9, mw: 0.5, sk: 0.5, ear: up * 0.4 };
  },
  // leg-it!
  run(t) {
    const f = 2.7, a = step(t * f, 0.36, 0.36, 0.38), b = step(t * f + 0.5, 0.36, 0.36, 0.38), sw = S(t * f * TAU), hop = Math.abs(S(t * f * TAU + 0.5));
    return { y: hop * 0.1, hy: -0.03, bp: 0.34, bt: -sw * 0.25, hp: -0.2, ht: sw * 0.12, sq: 0.95 + hop * 0.09, lz: a[0], ly: a[1], lp: a[2], FR: b, lx: 0.13, FRx: -0.13, lt: 0, FRt: 0,
      Lx: 0.43, Ly: 0.33 + Math.max(0, -sw) * 0.14, Lz: 0.12 - sw * 0.4, Lc: 0.95, Le: 0.2, Rx: -0.43, Ry: 0.33 + Math.max(0, sw) * 0.14, Rz: 0.12 + sw * 0.4, Rc: 0.95, Re: 0.2,
      lid: 0.02, low: 0.1, by: 0.5, ba: 0.2, mo: 0.6 + hop * 0.15, ms: 1, mw: 0.75, to: 0.5, ear: -0.7 - hop * 0.3 };
  },
  // snatch a space off the board: reach, yank, show it off
  grab(t) {
    const w = key(t, [0, 0], [0.22, 1], [0.36, 0]), dn = key(t, [0.22, 0], [0.38, 1], [0.62, 1], [0.8, 0]), tug = pulse(t, 0.38, 0.66, 0.06) * S(t * 60) * 0.03, sh = ease(seg(t, 0.72, 0.95)), bob = sh * S(t * 9) * 0.03;
    return { y: bump(t, 0.82, 0.09) * 0.32, hy: -w * 0.1 - dn * 0.2 + tug, sq: 1 + w * 0.06 - dn * 0.05 + bump(t, 0.8, 0.07) * 0.14 - bump(t, 0.98, 0.06) * 0.13, bp: -w * 0.22 + dn * 0.78, bt: tug * 3, hp: w * 0.1 - dn * 0.45 - sh * 0.06, hr: sh * 0.14 + tug * 3, ht: -sh * 0.2,
      lx: 0.25, FRx: -0.25, Lx: lerp(lerp(0.42, 0.12, dn), 0.5, sh), Ly: lerp(lerp(0.2 + w * 0.6, 0.06, dn), 0.12, sh), Lz: lerp(lerp(0.1, 0.62, dn), 0.12, sh), Lc: lerp(lerp(0, 0.75, dn), 0.95, sh), Le: w * 0.4,
      Rx: lerp(lerp(-0.42, -0.12, dn), -0.72, sh), Ry: lerp(lerp(0.2 + w * 0.6, 0.06, dn), 0.86 + bob, sh), Rz: lerp(lerp(0.1, 0.62, dn), 0.2, sh), Rc: lerp(lerp(0, 0.75, dn), 0.22, sh), Re: w * 0.4, Rrx: 0,
      ex: -sh * 0.7, ey: -dn * 0.8 + sh * 0.5, lid: 0.05 + dn * 0.1, by: w * 0.7 + sh * 0.4, ba: 0.6 - sh * 0.6, mo: dn * 0.15 + sh * 0.65, ms: lerp(0.5 - dn * 0.7, 1, sh), mw: lerp(0.3, 0.85, sh), to: sh * 0.5, ear: sh * 0.5 - dn * 0.6 };
  },
  // got it! hopping with the loot in the air
  cheer(t) {
    const j = Math.abs(S(t * 8)), b = S(t * 8);
    return { y: j * 0.26, sq: 0.94 + j * 0.11, br: b * 0.07, hr: -b * 0.12, bp: -0.08, hp: -0.1, Rx: -0.6, Ry: 1.0 + j * 0.05, Rz: 0.2, Rc: 0.22, Lx: 0.52, Ly: 0.62 + j * 0.2, Lz: 0.18, Lc: 1, Le: 0.4, lp: j * 0.4, lx: 0.23, FR: [0.02, 0, j * 0.4], FRx: -0.23,
      ex: -0.3, ey: 0.2, lid: 0.45 + j * 0.2, low: 0.75, lidA: 0, by: 0.6, ba: 0, mo: 0.75, ms: 1, mw: 0.85, mx: 0, sk: 0, to: 0.6, ear: j * 0.8 };
  },
  // SLAM a big dauber on a space
  stamp(t) {
    const w = key(t, [0, 0], [0.34, 1], [0.44, 0]), hit = key(t, [0.34, 0], [0.45, 1], [0.72, 1], [0.95, 0]), sh = ease(seg(t, 0.85, 1.1)), q = bump(t, 0.47, 0.05), j = key(t, [0.1, 0], [0.32, 1], [0.45, 0]);
    return { y: j * 0.5, hy: -hit * 0.16, sq: 1 + j * 0.1 - q * 0.22, bp: -w * 0.35 + hit * 0.72, hp: w * 0.15 - hit * 0.4, hr: sh * -0.15, lx: 0.24, FRx: -0.24, ly: j * 0.1, lp: j * 0.5, FR: [0.02, j * 0.1, j * 0.5],
      Rx: lerp(lerp(-0.4, -0.06, hit), -0.5, sh), Ry: lerp(0.15, 0.95, w) - hit * 0.06 + sh * 0.05, Rz: lerp(lerp(0.1, 0.58, hit), 0.16, sh), Rc: 0.9, Re: w * 0.6, Rrx: hit * 0.5,
      Lx: lerp(lerp(0.42, 0.05, hit), 0.42, sh), Ly: lerp(lerp(0.15, 0.95, w) - hit * 0.02, 0.62, sh), Lz: lerp(lerp(0.1, 0.52, hit), 0.42, sh), Lc: lerp(0.8, 1, sh), Le: w * 0.6, Lrx: -sh * 1.2,
      ey: -hit * 0.8, lid: 0.04 + q * 0.8, by: w * 0.8, ba: 0.7 - sh * 0.5, mo: w * 0.7 + hit * 0.2 + sh * 0.4, ms: lerp(0.4, 1, sh), mw: 0.6 + sh * 0.2, winkL: sh * pulse(t, 1.2, 1.6, 0.08), ear: -w * 0.6 + sh * 0.4 };
  },
  // holding his belly, head thrown back
  laugh(t) {
    const k = S(t * 17), a = 0.72 + 0.28 * S(t * 2.1), h = Math.max(0, k) * a;
    return { hy: -0.05 + h * 0.05, sq: 1 + k * 0.028 * a, bp: -0.16 - a * 0.1 + k * 0.02, hp: -0.3 * a + k * 0.035, hr: S(t * 2.1) * 0.14, br: S(t * 2.1) * 0.05, lx: 0.23, FRx: -0.23,
      Lx: 0.2, Ly: 0.29 + k * 0.012, Lz: 0.45, Lc: 0.35, Lrx: -0.2, Rx: -0.2, Ry: 0.25 + k * 0.012, Rz: 0.46, Rc: 0.35, Rrx: -0.2,
      lid: 0.62 + a * 0.2, low: 1, lidA: -0.2, by: 0.55, ba: -0.1, mo: 0.72 + h * 0.3, ms: 1, mw: 0.85, mx: 0, sk: 0, to: 0.7, ear: 0.3 + h * 0.35, droop: 0.4 };
  },
  // tongue out, scribbling with a giant pencil
  draw(t) {
    const x = S(t * 9.5) * 0.2 + S(t * 3.1) * 0.09, y = C(t * 12.3) * 0.12, pk = pulse(t % 2.8, 1.9, 2.6, 0.12);
    return { bp: 0.14, bt: x * 0.35, br: x * 0.1, hy: Math.abs(S(t * 9.5)) * -0.02, hr: -0.16 + S(t * 3.1) * 0.08, hp: -0.12, ht: lerp(-0.3, 0.1, pk),
      Rx: -0.2 + x, Ry: 0.62 + y, Rz: 0.56, Rc: 0.95, Rrx: -0.95, Re: 0.5, Lx: 0.45, Ly: 0.16, Lz: 0.02, Lc: 1, Le: 0.7,
      ex: lerp(-0.6 + x * 1.5, 0, pk), ey: lerp(0.3, 0, pk), lid: lerp(0.3, 0.08, pk) + blink(t, [1.86], 2.8), ba: lerp(0.7, 0.2, pk), bq: 0.35 + pk * 0.7, mo: lerp(0.2, 0.32, pk), ms: lerp(0.55, 1, pk), mw: lerp(0.1, 0.6, pk), sk: 0.7, to: 1, ear: S(t * 9.5) * 0.18 };
  },
  // drawing exactly where the pencil needs to go (the engine stretches his arm to reach it)
  write(t) {
    const pk = pulse(t % 3.4, 2.7, 3.2, 0.1);
    return { hy: Math.abs(S(t * 7)) * -0.015, hr: -0.1 + S(t * 3.1) * 0.06, Rx: -0.6, Ry: 0.6, Rz: 0.4, Rc: 0.95, Rrx: -0.5, Re: 0.3, Lx: 0.45, Ly: 0.16, Lz: 0.02, Lc: 1, Le: 0.7, lid: lerp(0.24, 0.05, pk) + blink(t, [2.6], 3.4), ba: lerp(0.65, 0.1, pk), bq: 0.35 + pk * 0.7, mo: lerp(0.2, 0.32, pk), ms: lerp(0.55, 1, pk), mw: lerp(0.1, 0.6, pk), sk: 0.7, to: 1, ear: S(t * 9) * 0.15 };
  },
  // hi there!
  wave(t) {
    const w = S(t * 11), b = S(t * 5.5);
    return { hy: Math.abs(b) * 0.03 - 0.02, br: -0.07, bt: -0.08, hr: 0.13 + b * 0.05, ht: 0.05, Rx: -0.58 + w * 0.1, Ry: 1.02, Rz: 0.2, Rc: 0.02, Re: 0.1, Rry: 1.5, Rrz: w * 0.22, Lx: 0.36, Ly: 0.2, Lz: -0.2, Lc: 0.7, Le: 0.3,
      lid: 0.1 + blink(t, [2.1], 3.2), winkL: pulse(t % 3.2, 0.7, 1.15, 0.08), by: 0.45, ba: -0.05, mo: 0.45 + Math.abs(S(t * 7)) * 0.12, ms: 1, mw: 0.7, to: 0.4, ear: b * 0.3 };
  },
  // reading his letter out loud, with feeling
  talk(t) {
    const y = Math.abs(S(t * 8.3) * S(t * 3.7 + 1)), g = S(t * 1.9), g2 = S(t * 2.7 + 1);
    return { hy: Math.abs(S(t * 3.8)) * 0.025 - 0.02, br: g * 0.06, bt: g * 0.18, hr: g2 * 0.12, ht: g * 0.22, hp: S(t * 3.8) * 0.05,
      Lx: 0.5 + g * 0.08, Ly: 0.42 + Math.max(0, g) * 0.32, Lz: 0.34, Lc: 0.1, Lrz: 0.8, Lry: -0.6, Rx: -0.5 + g * 0.08, Ry: 0.42 + Math.max(0, -g) * 0.32, Rz: 0.34, Rc: 0.1, Rpt: Math.max(0, -g), Rrz: -0.8, Rry: 0.6,
      ex: g2 * 0.35, lid: 0.12 + blink(t, [1.1, 3.4], 4.2), by: 0.25 + y * 0.35, ba: 0.25 - g * 0.3, bq: 0.35 + g2 * 0.4, mo: 0.1 + y * 0.7, ms: 0.7, mw: 0.5 + g2 * 0.15, to: 0.4, ear: y * 0.3 };
  },
  // one finger on his lips
  shh(t) {
    const b = S(t * 2.4);
    return { bp: 0.16, hp: 0.02, hr: 0.12 + b * 0.03, br: 0.05, Rx: -0.07, Ry: 0.72, Rz: 0.62, Rc: 1, Rpt: 1, Rrx: -0.25, Rrz: 0.1, Re: -0.1, Lx: 0.43, Ly: 0.3, Lz: 0.28, Lc: 0.1, Lrz: 1.1, lid: 0.22, winkL: pulse(t % 2.6, 1.1, 1.55, 0.08), ba: 0.35, by: 0.35, bq: 0.8, mo: 0.02, ms: 0.35, mw: -0.25, mx: 0, sk: 0, ear: b * 0.15 };
  },
  // SUGAR RUSH: he can't stay still
  sugar(t) {
    const j = Math.abs(S(t * 9)), z = S(t * 47) * 0.03, a = S(t * 18), spin = Math.floor(t / 1.5) % 2 ? ease(seg(t % 1.5, 0.15, 0.6)) * TAU : 0;
    return { x: S(t * 5.3) * 0.18 + z, y: j * 0.46, ry: spin, sq: 0.9 + j * 0.2, bp: S(t * 13) * 0.12, br: S(t * 9) * 0.2 + z, hr: -S(t * 9) * 0.28 + z * 2, hp: S(t * 21) * 0.14, ht: S(t * 7) * 0.35,
      Lx: 0.55 + z, Ly: 0.72 + a * 0.36, Lz: 0.16 + C(t * 18) * 0.2, Lc: 0.95, Le: 0.5, Rx: -0.55 + z, Ry: 0.72 - a * 0.36, Rz: 0.16 - C(t * 18) * 0.2, Rc: 0.95, Re: 0.5,
      lx: 0.22 + j * 0.1, ly: Math.max(0, a) * 0.12 * j, lp: j * 0.6, FR: [0.02, Math.max(0, -a) * 0.12 * j, j * 0.6], FRx: -0.22 - j * 0.1,
      lid: -0.15, low: -0.3, lidA: 0, crazy: 0.75 + S(t * 31) * 0.5, ex: S(t * 23) * 0.5, ey: C(t * 19) * 0.45, pu: 0.42 + S(t * 40) * 0.06, by: 0.9, ba: 0.1 + a * 0.3, bq: a * 0.4, mo: 0.92, ms: 1, mw: 1.05, mx: 0, sk: 0, to: 0.9 + S(t * 25) * 0.3, ear: a * 0.9 };
  },
  // the crash: wobble, wobble... splat (then snoring)
  crash(t) {
    const w = (1 - ease(seg(t, 0.9, 1.35))) * S(t * 7), f = ease(seg(t, 1.0, 1.5)), bo = bump(t, 1.55, 0.09), z = S(t * 2.1), sn = f * (0.5 + 0.5 * z);
    // ends up sitting, slumped forward, legs out
    return { x: w * 0.1, br: w * 0.24 + f * 0.05, hr: -w * 0.3 + f * 0.34, hy: -f * 0.43 + bo * 0.05, hz: -f * 0.12, sq: 1 - bo * 0.16 + sn * 0.022, bp: f * (0.16 + sn * 0.035), hp: f * (0.3 + sn * 0.05), wide: f * 0.25,
      lx: lerp(0.2, 0.37, f), lz: lerp(0.02, 0.36, f), ly: f * 0.06, lp: -f * 1.2, lt: lerp(0.32, 0.4, f), FR: [lerp(0.02, 0.38, f), f * 0.06, -f * 1.2], FRx: lerp(-0.2, -0.37, f), FRt: 0.4,
      Lx: lerp(0.5 + w * 0.1, 0.42, f), Ly: lerp(0.4 + w * 0.2, -0.04, f), Lz: lerp(0.2, 0.24, f), Lc: 0.2, Rx: lerp(-0.5 + w * 0.1, -0.42, f), Ry: lerp(0.4 - w * 0.2, -0.04, f), Rz: lerp(0.2, 0.24, f), Rc: 0.2,
      crazy: (1 - f) * 0.9, pu: 0.55, ex: S(t * 6) * 0.6, ey: C(t * 6) * 0.6, lid: lerp(0.3, 0.98, f), low: 0.45, lidA: -0.3, by: lerp(0.5, 0.05, f), ba: -0.5, mo: lerp(0.35, 0.16 + sn * 0.3, f), ms: lerp(-0.2, 0.05, f), mw: lerp(0.2, -0.3, f), mx: 0, sk: 0, to: 1, no: 1 + sn * 0.07, ear: -0.8, droop: 1 };
  },
  // sitting on the shelf, very proud of himself
  shelf(t) {
    const k = S(t * 4.2), b = S(t * 2.1), wv = pulse(t % 5, 0.5, 2.3, 0.25), w = S(t * 12), st = pulse(t % 5, 2.9, 4.6, 0.12); // st = pretends to be a doll
    return { hy: -0.52, hz: -0.04, bp: -0.04, br: b * 0.035 * (1 - st), hr: (0.12 + b * 0.05) * (1 - st), ht: b * 0.12 * (1 - st), sq: 1 + b * 0.01, fl: 0.055, wide: -0.1,
      lx: 0.17, lz: 0.47 + k * 0.07 * (1 - st), ly: -0.27 + Math.abs(k) * 0.03, lp: k * 0.35 * (1 - st), lt: 0.15, FR: [0.47 - k * 0.07 * (1 - st), -0.27 + Math.abs(k) * 0.03, -k * 0.35 * (1 - st)], FRx: -0.17, FRt: 0.15,
      Lx: 0.5, Ly: 0.13, Lz: 0.1, Lc: 0.15, Rx: lerp(-0.48, -0.57 + w * 0.09, wv), Ry: lerp(0.13, 1.0, wv), Rz: lerp(0.06, 0.2, wv), Rc: lerp(0.15, 0.02, wv), Rry: wv * 1.5, Rrz: wv * w * 0.2,
      lid: lerp(0.12 + blink(t, [0.3, 2.6], 5), -0.05, st), ex: lerp(b * 0.4, 0.9 * S(Math.floor(t * 1.6) * 2.4), st * 0.9), ba: lerp(0.2, -0.05, st), by: 0.3 + st * 0.3, mo: lerp(0.3, 0, st) * (0.6 + wv * 0.6), ms: 1, mw: lerp(0.65, 0.4, st), sk: lerp(0.35, 0, st), mx: 0, to: 0.4, ear: k * 0.12 };
  },
  // ta-da! both arms out
  present(t) {
    const p = back(seg(t, 0, 0.4)), b = S(t * 2.4);
    return { hy: b * 0.012 - 0.01, bp: -0.05, hr: b * 0.06, Lx: lerp(0.45, 0.78, p), Ly: lerp(0.15, 0.58 + b * 0.03, p), Lz: 0.3, Lc: 0.05, Lrz: 0.5, Lry: -0.9, Rx: lerp(-0.45, -0.78, p), Ry: lerp(0.15, 0.58 + b * 0.03, p), Rz: 0.3, Rc: 0.05, Rrz: -0.5, Rry: 0.9,
      lid: 0.08 + blink(t, [1.4], 3.2), low: 0.45, by: 0.5, ba: -0.1, mo: 0.55, ms: 1, mw: 0.75, mx: 0, sk: 0, ear: 0.2 };
  },
  // talking and gesturing at something (the actor's aim says where)
  point(t) {
    const y = Math.abs(S(t * 8.1) * S(t * 3.3 + 1)), b = S(t * 2.2);
    return { hy: b * 0.014 - 0.01, br: b * 0.03, hr: b * 0.05, Lx: 0.46, Ly: 0.2, Lz: 0.2, Rx: -0.46, Ry: 0.2, Rz: 0.2, lid: 0.1 + blink(t, [1.3, 3.6], 4.4), by: 0.3 + y * 0.25, ba: 0, mo: 0.12 + y * 0.6, ms: 0.85, mw: 0.5, mx: 0, sk: 0.1, to: 0.4 };
  },
  // holding something up to show it
  show(t) {
    const b = S(t * 2.6), y = Math.abs(S(t * 7.7) * S(t * 3.1 + 1));
    return { hy: Math.abs(b) * 0.02 - 0.01, br: -0.05, hr: 0.1 + b * 0.04, ht: -0.14, Rx: -0.72, Ry: 0.84 + b * 0.03, Rz: 0.22, Rc: 0.2, Lx: 0.42, Ly: 0.26, Lz: 0.36, Lc: 0.2, ex: -0.35 + b * 0.35, ey: 0.15, lid: 0.08 + blink(t, [1.5], 3.4), by: 0.45, ba: -0.05, mo: 0.15 + y * 0.6, ms: 0.95, mw: 0.6, mx: 0, sk: 0, to: 0.4, ear: 0.2 };
  },
  // YELL IT!
  shout(t) {
    const k = pulse(t % 2.4, 0.35, 1.7, 0.12), z = S(t * 42) * 0.018 * k;
    return { hy: -0.06 + k * 0.07, sq: 1 + k * 0.05, bp: lerp(-0.12, 0.14, k), hp: lerp(0.05, -0.22, k) + z, Lx: 0.31, Ly: 0.82, Lz: 0.46, Lc: 0.15, Lry: -1.1, Le: 0.3, Rx: -0.31, Ry: 0.82, Rz: 0.46, Rc: 0.15, Rry: 1.1, Re: 0.3, lid: 0.1 + k * 0.72, low: k * 0.7, by: 0.5, ba: -0.1, mo: 0.1 + k * 0.95, ms: lerp(0.6, 0.35, k), mw: lerp(0.2, 0.35, k), mx: 0, sk: 0, to: 0.4 + k * 0.4, ear: k * 0.8 };
  },
  // hmmm...
  think(t) {
    const b = S(t * 1.8), tap = Math.abs(S(t * 6)) * 0.03;
    return { bp: 0.08, br: 0.05, hr: 0.16 + b * 0.05, hp: 0.05, ht: -0.12, Rx: -0.1, Ry: 0.66, Rz: 0.52, Rc: 0.85, Rpt: 0.9, Rrx: -0.2, Lx: 0.08, Ly: 0.28, Lz: 0.42, Lc: 0.5, Lrx: 0.4, lz: 0.08, lp: -tap * 8,
      ex: b * 0.6, ey: 0.65, lid: 0.22 + blink(t, [2], 3.6), by: 0.3, ba: 0.35, bq: 0.9, mo: 0.03, ms: 0.15, mw: -0.2, mx: 0.5, sk: 0.7 };
  },
  // aw, man! (he lost)
  sad(t) {
    const b = S(t * 3), s1 = pulse(t % 2.2, 0.2, 0.9, 0.1);
    return { hy: -0.07 + s1 * 0.05, bp: 0.2, hp: 0.22, hr: b * 0.1, ht: S(t * 6) * 0.14, Lx: 0.45, Ly: 0.05 + s1 * 0.12, Lz: 0.1, Lc: 0.95, Rx: -0.45, Ry: 0.05 + s1 * 0.12, Rz: 0.1, Rc: 0.95, ly: s1 * 0.12, lp: s1 * -0.3, lid: 0.36, lidA: -0.7, by: 0.45, ba: -0.75, bq: 0, mo: 0.16, ms: -0.85, mw: 0.15, mx: 0, sk: 0, ear: -1, droop: 1 };
  },
  // Pong: shuffling side to side, both hands down on his paddle. vx (-1..1) = how hard he's running
  paddle(t, a) {
    const v = clamp((a && a.vx) || 0, -1, 1), n = Math.abs(v), f = S(t * 24) * n, g = C(t * 24) * n;
    return { hy: -0.2 + Math.abs(f) * 0.03, bp: 0.42, br: -v * 0.22, hp: -0.38, ht: v * 0.45, hr: v * 0.1, Lx: 0.36, Ly: -0.06, Lz: 0.44, Lc: 0.8, Rx: -0.36, Ry: -0.06, Rz: 0.44, Rc: 0.8, lx: 0.26 + g * 0.1, ly: Math.max(0, f) * 0.14, FR: [0.02, Math.max(0, -f) * 0.14, 0], FRx: -0.26 + g * 0.1,
      ex: v * 0.8, ey: -0.45, lid: 0.05 + blink(t, [1.2], 2.6), ba: 0.75, by: 0.15, mo: 0.2 + n * 0.25, ms: 0.6, mw: 0.35, sk: 0.4, to: 0.9, ear: -n * 0.7 };
  },
  // peeking in from the side, hand on the edge
  peek(t) {
    const p = back(seg(t, 0, 0.35)), q = S(t * 3);
    return { br: -0.3 * p, hr: -0.2 * p + q * 0.04, ht: 0.15, x: 0.12, Rx: -0.5, Ry: 0.62, Rz: 0.3, Rc: 0.4, ex: key(t, [0, 0.8], [0.7, 0.8], [0.85, -0.6], [1.5, -0.6], [1.65, 0]), lid: 0.12 + blink(t, [0.65], 9), by: 0.5, ba: 0.4, ms: 0.95, mw: 0.55, ear: 0.4 };
  },
};

// how long a move takes before it's done (loops have no entry)
export const LENGTH = { grab: 1.5, stamp: 1.7, crash: 2.2, peek: 2 };
export const PROPS = { draw: { R: 'pencil' }, write: { R: 'pencil' }, stamp: { R: 'dauber' }, sugar: { R: 'cane' }, shelf: { shelf: 0 }, grab: { R: 'ball' }, crash: { stars: true } };
