// Moss & Ember: every note and noise is made here in code. Instruments and effects are rendered once into short
// recordings, a few at a time, then played back, which keeps a phone's processor free during battles.
// The idea behind the music: the tune always stops one note short. The missing note is the Hearthstone's chime.
(function (root) {
'use strict';
const SR = 32000, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function dice(seed) { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* ---------- small sound-making kit ---------- */
const pad = s => new Float32Array(Math.ceil(s * SR));
function level(x, peak) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < x.length; i++) x[i] *= peak / m; return x; }
function ends(x, a = .001, r = .012) { const n = Math.floor(a * SR), k = Math.floor(r * SR); for (let i = 0; i < n; i++) x[i] *= i / n; for (let i = 0; i < k; i++) x[x.length - 1 - i] *= i / k; return x; }
// A gliding tone. shape: 0 sine, 1 hollow, 2 reedy.
function tone(x, t, len, f0, f1, v, o = {}) {
  const s = Math.floor(t * SR), n = Math.floor(len * SR), at = (o.att || .003) * SR, cv = o.curve || 4, gl = o.glide || 1, wob = o.wob || 0, wr = o.wr || 6, sh = o.shape || 0; let p = 0;
  const slide = f1 / f0, fall = Math.exp(-cv / n), bend = slide ** (1 / n); let e = 1, g = 1; // running products stand in for exp and power on every sample
  for (let i = 0; i < n && s + i < x.length; i++, e *= fall, g *= bend) { let f = f0 * (gl === 1 ? g : slide ** ((i / n) ** gl)); if (wob) f *= 1 + wob * Math.sin(TAU * wr * i / SR); p += f / SR; const a = TAU * p, y = Math.sin(a); let w = y; if (sh) { const q = y * y, y3 = y * (3 - 4 * q), y5 = y * (5 - 20 * q + 16 * q * q); if (sh === 1) w = y + y3 * .22 + y5 * .07; else { const c = Math.cos(a), y2 = 2 * y * c; w = y + y2 * .5 + y3 * .36 + 2 * y2 * (1 - 2 * q) * .2 + y5 * .12; } } x[s + i] += w * v * (i < at ? i / at : 1) * e * (n - i < 160 ? (n - i) / 160 : 1); }
  return x;
}
// Filtered noise whose centre glides from c0 to c1. q is how whistly it is. kind: 'b' band, 'l' low, 'h' high.
function air(x, t, len, c0, c1, v, o = {}) {
  const s = Math.floor(t * SR), n = Math.floor(len * SR), r = dice(o.seed || 7 + s + n), q = 1 / (o.q || 1.2), at = (o.att || .002) * SR, cv = o.curve || 4, kind = o.kind || 'b', top = .94 * (Math.sqrt(q * q + 4) - q); let lo = 0, bd = 0;
  const bend = (c1 / c0) ** (1 / n), fall = Math.exp(-cv / n); let c = c0, e = 1; for (let i = 0; i < n && s + i < x.length; i++, c *= bend, e *= fall) { const f = Math.min(top, 2 * Math.sin(Math.PI * Math.min(5000, c) / SR)); for (let k = 0; k < 2; k++) { const hi = (r() * 2 - 1) - lo - q * bd; bd += f * hi; lo += f * bd; if (k) x[s + i] += (kind === 'b' ? bd * q : kind === 'l' ? lo : hi * .5) * v * (i < at ? i / at : 1) * e * (n - i < 160 ? (n - i) / 160 : 1); } }
  return x;
}
// A struck object: a list of [ratio, strength, seconds to fade].
function struck(x, t, f, modes, v, knock = 0) {
  const s = Math.floor(t * SR);
  for (const [m, a, d] of modes) { const w = f * m; if (w > SR * .45) continue; const n = Math.min(x.length - s, Math.floor(d * SR * 1.4)), c = 2 * Math.cos(TAU * w / SR), k = Math.exp(-5 / (d * SR)); let y1 = 0, y2 = -Math.sin(TAU * w / SR), e = v * a; for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; x[s + i] += y1 * e * Math.min(1, i / 12); e *= k; } }
  if (knock) air(x, t, .012, 2600, 1800, knock * v, { curve: 5 }); return x;
}
const BAR = [[1, 1, 1], [2.76, .28, .35], [5.4, .1, .14]], BELL = [[.5, .22, 1.5], [1, 1, 1.25], [1.19, .16, .8], [2, .55, .9], [2.99, .3, .5], [4.1, .16, .3], [5.43, .08, .2]], WOOD = [[1, 1, .09], [2.43, .4, .05], [4.6, .16, .025]], TIN = [[1, 1, .16], [1.52, .7, .12], [2.31, .75, .1], [3.17, .5, .08], [4.43, .35, .05]], IRON = [[1, 1, .3], [1.41, .6, .26], [2.13, .7, .2], [2.87, .5, .15], [3.93, .4, .1]], ICE = [[1, 1, .16], [1.73, .7, .13], [2.61, .5, .1], [3.62, .3, .07]];
const scaleT = (modes, k) => modes.map(([m, a, d]) => [m, a, d * k]);
function string(x, t, f, v, o = {}) { // plucked string
  const s = Math.floor(t * SR), per = SR / f - .5, n = Math.floor(per), fr = per - n, al = (1 - fr) / (1 + fr), b = new Float32Array(n), r = dice(o.seed || 3), soft = o.soft === undefined ? .5 : o.soft, len = Math.min(x.length - s, Math.floor((o.len || 2) * SR)), g = Math.exp(-6.9 / ((o.ring || 2) * f)); let z = 0;
  for (let i = 0; i < n; i++) { z += (1 - soft) * ((r() * 2 - 1) - z); b[i] = z; } const pk = Math.max(1, Math.floor(n * (o.pick || .22))), c = Float32Array.from(b); let mean = 0, m = 0; for (let i = 0; i < n; i++) { b[i] = c[i] - c[(i + pk) % n]; mean += b[i] / n; } for (let i = 0; i < n; i++) { b[i] -= mean; m = Math.max(m, Math.abs(b[i])); }
  let last = 0, ai = 0, ao = 0; for (let i = 0, k = 0; i < len; i++) { const y = b[k]; x[s + i] += y / m * v; const lp = (y + last) * .5 * g; last = y; const ap = al * lp + ai - al * ao; ai = lp; ao = ap; b[k] = ap; if (++k === n) k = 0; } return x;
}
function bubble(x, t, f, v, len = .06) { return tone(x, t, len, f, f * 1.9, v, { curve: 3, glide: 1.6 }); }

/* ---------- instruments: each makes {x, loop:[from,to]} for a note ---------- */
// Held instruments use one wave cycle read at a steady wobble, with a loop cut to a whole number of cycles so it never clicks.
function held(f, o) {
  const N = 2048, tables = o.colours.map(h => { const w = new Float32Array(N); for (let k = 1; k * f < SR * .42 && k < 32; k++) { const a = h(k, k * f); if (a) for (let i = 0; i < N; i++) w[i] += a * Math.sin(TAU * k * i / N + k * k * .7); } return level(w, 1); });
  const vr = o.vr || 5.2, L = Math.round(5 / vr * SR), cyc = Math.round(f * L / SR), ff = cyc * SR / L, A = Math.floor((o.att || .1) * SR), pre = Math.max(A, Math.floor(.25 * SR)), x = new Float32Array(pre + L), voices = o.voices || [0], r = dice(o.seed || 5), nz = new Float32Array(L); let z = 0, z2 = 0;
  for (let j = 0; j < 2; j++) for (let i = 0; i < L; i++) { z += .35 * ((r() * 2 - 1) - z); z2 += .06 * (z - z2); nz[i] = z - z2; }
  voices.forEach((dv, vi) => { const c = cyc + dv, inc = c / L; for (let i = 0; i < x.length; i++) { const u = i - pre, vib = (o.vib || 0) * Math.min(1, i / pre) * Math.sin(TAU * 5 * u / L + vi * 2.1), ph = ((inc * u + vib + vi * .37) % 1 + 1) % 1 * N, a = ph | 0, q = ph - a, b = (a + 1) % N, env = Math.min(1, i / A), k = tables.length > 1 ? clamp(i / (A * 1.6), 0, 1) : 0; let y = tables[0][a % N] * (1 - q) + tables[0][b] * q; if (k) { const y2 = tables[1][a % N] * (1 - q) + tables[1][b] * q; y += (y2 - y) * k; } x[i] += y * env ** 1.4 / voices.length; } });
  if (o.breath) for (let i = 0; i < x.length; i++) x[i] += nz[((i - pre) % L + L) % L] * o.breath * Math.min(1, i / (A * .4)) * (i < pre ? 1.6 - .6 * i / pre : 1);
  return { x: level(x, .8), loop: [pre / SR, (pre + L) / SR], f: ff };
}
const bump = (f, c, w, a) => a * Math.exp(-(((f - c) / w) ** 2));
const INST = {
  harp: { at: [48, 55, 62, 69, 76, 83], len: 2.2, make: f => ({ x: level(ends(string(pad(2.2), 0, f, 1, { len: 2.2, ring: 2.6 - f / 900, soft: .62, pick: .31 }), .001, .3), .8) }) },
  pluck: { at: [36, 43, 50, 57], len: .8, make: f => { const x = string(pad(.8), 0, f, 1, { len: .8, ring: .75, soft: .5, pick: .18 }); tone(x, 0, .3, f, f, .25, { curve: 4 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.2); return { x: level(ends(x, .001, .1), .7) }; } },
  thumb: { at: [57, 64, 71, 78, 85], len: 1, make: f => ({ x: level(ends(struck(pad(1.1), 0, f, [[1, 1, .8], [2, .12, .3], [2.9, .16, .12], [6.2, .07, .05]], 1, .35), 0, .1), .8) }) },
  glock: { at: [72, 79, 86, 93], len: 1.4, make: f => ({ x: level(ends(struck(pad(1.4), 0, f, [[1, 1, 1.1], [2.76, .3, .3], [5.4, .12, .12]], 1, .2), 0, .2), .7) }) },
  chime: { at: [65, 72, 79, 86], len: 3, make: f => ({ x: level(ends(struck(pad(3), 0, f, scaleT(BELL, 1.9), 1, .15), 0, .5), .75) }) },
  cello: { at: [38, 45, 52, 59, 66], make: f => held(f, { colours: [(k, h) => 1 / k ** 1.7, (k, h) => (1 / k) * (.45 + bump(h, 300, 180, .7) + bump(h, 700, 300, .8) + bump(h, 1500, 700, .7)) / (1 + (h / 3400) ** 3)], att: .11, vib: .055, vr: 5.3, breath: .035, seed: 11 }) },
  whistle: { at: [65, 72, 79, 86], make: f => held(f, { colours: [(k) => [0, 1, .2, .1, .02][k] || 0, (k) => [0, 1, .34, .15, .05, .02][k] || 0], att: .045, vib: .035, vr: 5.6, breath: .11, seed: 23 }) },
  reed: { at: [48, 55, 62, 69, 76], make: f => held(f, { colours: [(k, h) => (k % 2 ? 1 : .55) / k ** .9 * (.4 + bump(h, 900, 600, 1) + bump(h, 2200, 700, .4)) / (1 + (h / 4200) ** 4)], att: .035, vib: 0, voices: [-1, 1], breath: .012, vr: 5, seed: 31 }) },
  choir: { at: [48, 55, 62, 69, 76], make: f => held(f, { colours: [(k, h) => (1 / k) * (bump(h, 420, 190, 1) + bump(h, 850, 260, .6) + bump(h, 2500, 500, .12) + .03)], att: .32, vib: .03, voices: [0, 1, -1], breath: .05, vr: 4.7, seed: 41 }) },
  horn: { at: [43, 50, 57, 64, 71], make: f => held(f, { colours: [(k) => 1 / k ** 2.3, (k, h) => 1 / k ** 1.05 / (1 + (h / 1500) ** 3)], att: .085, vib: .012, breath: .015, vr: 4.8, seed: 51 }) }
};
const KIT = {
  drum: x => { tone(x, 0, .3, 190, 92, 1, { curve: 5, glide: .4 }); tone(x, 0, .13, 380, 210, .4, { curve: 5 }); air(x, 0, .05, 900, 500, .5); }, // frame drum, pitched high enough for a phone
  low: x => { tone(x, 0, .4, 135, 70, 1, { curve: 4, glide: .35, shape: 1 }); tone(x, 0, .1, 290, 150, .5); air(x, 0, .03, 1200, 600, .4); },
  tap: x => struck(x, 0, 820, WOOD, 1, .6), tock: x => struck(x, 0, 520, WOOD, 1, .5),
  lid: x => { struck(x, 0, 1180, TIN, .8, .5); struck(x, .055, 1240, TIN, .35, .3); struck(x, .1, 1210, TIN, .15); }, // the Crooked Kettle's lid
  shake: x => { air(x, 0, .07, 4600, 5000, .7, { att: .018, q: .8, kind: 'h' }); }, clank: x => struck(x, 0, 610, IRON, .8, .8),
  brush: x => air(x, 0, .16, 2600, 1500, 1, { att: .01, q: .8 }), stamp: x => { tone(x, 0, .2, 160, 80, 1, { curve: 5, shape: 1 }); air(x, 0, .12, 700, 300, .9, { q: .8 }); struck(x, .01, 300, WOOD, .4); }
};
const Sound = root.Sound = root.Sound || {};
Sound._ = { SR, TAU, hz, clamp, dice, hash, pad, level, ends, tone, air, struck, string, bubble, scaleT, BAR, BELL, WOOD, TIN, IRON, ICE, INST, KIT };
})(globalThis);
