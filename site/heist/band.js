// The instruments. Every note and noise is made here in code: each is worked out once into a short recording, then played back, which keeps a phone's processor free during a chase.
const makeBand = function (root) {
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
  for (let i = 0; i < n && s + i < x.length; i++) { const u = i / n, f = f0 * (f1 / f0) ** (u ** gl) * (1 + wob * Math.sin(TAU * wr * i / SR)); p += f / SR; const a = TAU * p, w = sh === 0 ? Math.sin(a) : sh === 1 ? Math.sin(a) + Math.sin(3 * a) * .22 + Math.sin(5 * a) * .07 : Math.sin(a) + Math.sin(2 * a) * .5 + Math.sin(3 * a) * .36 + Math.sin(4 * a) * .2 + Math.sin(5 * a) * .12; x[s + i] += w * v * Math.min(1, i / at) * Math.exp(-cv * u) * Math.min(1, (n - i) / 160); }
  return x;
}
// Filtered noise whose centre glides from c0 to c1. q is how whistly it is. kind: 'b' band, 'l' low, 'h' high.
function air(x, t, len, c0, c1, v, o = {}) {
  const s = Math.floor(t * SR), n = Math.floor(len * SR), r = dice(o.seed || 7 + s + n), q = 1 / (o.q || 1.2), at = (o.att || .002) * SR, cv = o.curve || 4, kind = o.kind || 'b'; let lo = 0, bd = 0;
  for (let i = 0; i < n && s + i < x.length; i++) { const u = i / n, f = 2 * Math.sin(Math.PI * Math.min(5000, c0 * (c1 / c0) ** u) / SR); for (let k = 0; k < 2; k++) { const hi = (r() * 2 - 1) - lo - q * bd; bd += f * hi; lo += f * bd; if (k) x[s + i] += (kind === 'b' ? bd * q : kind === 'l' ? lo : hi * .5) * v * Math.min(1, i / at) * Math.exp(-cv * u) * Math.min(1, (n - i) / 160); } }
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

/* ---------- instruments: each makes {x, loop:[from,to]} for one note; other notes are the nearest one played faster or slower ---------- */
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
// A blown or bowed note that opens up as it starts, rendered whole. colour(k, hz, u) is the strength of harmonic k at u, 0 to 1 through the opening.
function blown(f, len, o) {
  const x = pad(len), N = 1024, open = o.open || .12, sets = [0, .5, 1].map(u => { const w = new Float32Array(N); for (let k = 1; k * f < SR * .44 && k < 40; k++) { const a = o.colour(k, k * f, u); if (a) for (let i = 0; i < N; i++) w[i] += a * Math.sin(TAU * k * i / N + k * .9); } return w; }), r = dice(o.seed || 3), vs = o.voices || [0]; let z = 0;
  vs.forEach((cents, vi) => { let p = vi * .37 * N; for (let i = 0; i < x.length; i++) { const t = i / SR, vib = 1 + (o.vib || 0) * Math.min(1, Math.max(0, (t - .16) * 5)) * Math.sin(TAU * (o.vr || 5.6) * t + vi), scoop = 1 - (o.scoop || 0) * Math.exp(-t * 34); p = (p + f * 2 ** (cents / 1200) * vib * scoop / SR * N) % N; const u = clamp(t / open, 0, 1) * 2, a = Math.min(1, u | 0), q = u - a, j = p | 0, e = p - j, n = (j + 1) % N, y = (sets[a][j] * (1 - e) + sets[a][n] * e) * (1 - q) + (sets[a + 1][j] * (1 - e) + sets[a + 1][n] * e) * q; x[i] += y; } });
  for (let i = 0; i < x.length; i++) { const t = i / SR; if (o.breath) { z += .4 * ((r() * 2 - 1) - z); x[i] += z * o.breath * (1 + 2 * Math.exp(-t * 30)); } x[i] *= Math.min(1, t / (o.att || .012)) * Math.exp(-t * (o.fade || .5)); }
  return { x: level(ends(x, .001, Math.min(.12, len / 4)), .8) };
}
const wood = (f, len, modes, v = 1, knock = .3) => ({ x: level(ends(struck(pad(len), 0, f, modes, v, knock), 0, .1), .75) });
const INST = {
  bass: { at: [28, 34, 40, 46, 52], make: f => { const x = string(pad(1), 0, f, 1, { len: 1, ring: .85, soft: .6, pick: .14 }); tone(x, 0, .5, f, f, .35, { curve: 3 }); tone(x, 0, .3, f * 2, f * 2, .22, { curve: 5 }); air(x, 0, .02, 900, 500, .3); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.3); return { x: level(ends(x, .001, .15), .8) }; } }, // the plucked double bass, thickened so a small speaker still carries it
  tuba: { at: [29, 36, 43, 50], make: f => blown(f, .7, { colour: (k, h, u) => 1 / k ** (1.5 - u * .7) / (1 + (h / 1500) ** 2), open: .05, att: .02, breath: .02, fade: 2.2 }) },
  piano: { at: [43, 50, 57, 64, 71, 78, 85], make: f => { const x = pad(1.6), m = []; for (let k = 1; k < 13; k++) m.push([k * Math.sqrt(1 + .0005 * k * k), Math.abs(Math.sin(k * Math.PI / 7.6)) / k ** .85, (1.7 - f / 1100) / (1 + k * .28)]); struck(x, 0, f, m, 1, .35); struck(x, 0, f * 1.0012, m, .7); return { x: level(ends(x, .001, .3), .75) }; } },
  vibes: { at: [57, 64, 71, 78, 85], make: f => { const x = struck(pad(2.2), 0, f, [[1, 1, 2], [4, .22, .7], [10, .05, .12]], 1, .1); for (let i = 0; i < x.length; i++) x[i] *= 1 - .3 * (.5 - .5 * Math.cos(TAU * 5.2 * i / SR)); return { x: level(ends(x, .001, .4), .7) }; } }, // vibraphone, with its fan turning
  celesta: { at: [69, 76, 83, 90], make: f => wood(f, 1.5, [[1, 1, 1.2], [2, .3, .5], [4.02, .16, .3], [6.3, .05, .1]], 1, .12) },
  glock: { at: [72, 79, 86, 93], make: f => wood(f, 1.3, [[1, 1, 1], [2.76, .3, .3], [5.4, .12, .12]], 1, .2) },
  toy: { at: [67, 74, 81, 88], make: f => wood(f, .8, [[1, 1, .55], [2.02, .5, .3], [3.04, .22, .2], [5.9, .22, .07]], 1, .5) }, // toy piano
  xylo: { at: [65, 72, 79, 86], make: f => wood(f, .45, [[1, 1, .28], [3, .4, .12], [6.1, .14, .05]], 1, .55) },
  banjo: { at: [50, 57, 64, 71], make: f => { const x = string(pad(.5), 0, f, 1, { len: .5, ring: .4, soft: .12, pick: .11 }); struck(x, 0, 420, [[1, .16, .05], [1.8, .1, .04]], 1); return { x: level(ends(x, .001, .08), .7) }; } },
  guitar: { at: [45, 52, 59, 66], make: f => { const x = string(pad(.9), 0, f, 1, { len: .9, ring: .8, soft: .4, pick: .2 }); return { x: level(ends(x, .001, .15), .7) }; } },
  mute: { at: [57, 64, 71, 78], make: f => blown(f, 1.3, { colour: (k, h, u) => (.12 + bump(h, 1700, 620, 1.1) + bump(h, 3300, 700, .4)) * (k === 1 ? .9 : 1) / k ** (.75 - u * .3), open: .07, att: .012, scoop: .035, vib: .007, breath: .012, fade: .5 }) }, // a trumpet with a wah-wah mute
  brass: { at: [48, 55, 62, 69, 76], make: f => blown(f, .9, { colour: (k, h, u) => 1 / k ** (1.7 - u * .75) / (1 + (h / 3400) ** 3), voices: [-7, 0, 8], open: .05, att: .014, scoop: .02, breath: .01, fade: 1.6 }) }, // three trombones and trumpets together
  clarinet: { at: [50, 57, 64, 71, 78, 85], make: f => blown(f, 1.3, { colour: (k, h, u) => (k % 2 ? 1 : .12 + .25 * bump(h, 2200, 900, 1)) / k ** (1.15 - u * .25) / (1 + (h / 4200) ** 3), open: .06, att: .018, vib: .004, breath: .014, fade: .3 }) },
  sax: { at: [45, 52, 59, 66, 73], make: f => blown(f, 1.1, { colour: (k, h, u) => (.25 + bump(h, 650, 300, .8) + bump(h, 1250, 420, .8) + bump(h, 2700, 600, .35)) / k ** (.95 - u * .25) / (1 + (h / 4400) ** 3), open: .06, att: .014, scoop: .03, vib: .008, breath: .03, fade: .4 }) },
  accordion: { at: [55, 62, 69, 76, 83], make: f => blown(f, 1.6, { colour: (k, h) => (k % 2 ? 1 : .7) / k ** .8 / (1 + (h / 3200) ** 2), voices: [-13, 0, 14], open: .05, att: .03, breath: .006, fade: .15 }) },
  oboe: { at: [57, 64, 71, 78], make: f => blown(f, 1.4, { colour: (k, h) => (.12 + bump(h, 1100, 330, 1) + bump(h, 2900, 500, .45)) / k ** .3 / (1 + (h / 5200) ** 4), open: .08, att: .03, vib: .009, breath: .01, fade: .3 }) },
  ghost: { at: [62, 69, 76, 83], make: f => blown(f, 3, { colour: k => [0, 1, .16, .05][k] || 0, open: .3, att: .16, scoop: .06, vib: .016, vr: 5.1, fade: .25 }) }, // the wailing electric hand organ of old films
  strings: { at: [45, 52, 59, 66, 73, 80], make: f => { const s = held(f, { colours: [(k, h) => (1 / k) * (.45 + bump(h, 300, 180, .7) + bump(h, 700, 300, .8) + bump(h, 1500, 700, .7)) / (1 + (h / 3000) ** 3)], att: .12, vib: .03, vr: 5.3, voices: [-1, 0, 1], breath: .03, seed: 11 }); return s; } }, // held for as long as needed
  timp: { at: [38, 45, 50], make: f => ({ x: level(ends(struck(pad(1.1), 0, f, [[1, 1, .9], [1.5, .55, .6], [1.99, .4, .45], [2.44, .2, .3]], 1, .5), 0, .2), .8) }) }
};
const drum = (len, f) => () => { const x = pad(len); f(x); return level(ends(x, .0005, .02), .8); };
const KIT = {
  kick: drum(.26, x => { tone(x, 0, .24, 150, 52, 1, { curve: 4, glide: .35 }); tone(x, 0, .05, 420, 160, .4); air(x, 0, .01, 2200, 1200, .4); }),
  snare: drum(.22, x => { tone(x, 0, .1, 230, 170, .6, { curve: 5 }); air(x, 0, .2, 2400, 1900, .9, { q: .6, curve: 5, seed: 9 }); }),
  brush: drum(.16, x => air(x, 0, .15, 3000, 2200, 1, { q: .5, att: .012, curve: 5, seed: 4 })),
  sweep: drum(.34, x => air(x, 0, .33, 2300, 3400, 1, { q: .5, att: .14, curve: 1.4, seed: 5 })),
  ride: drum(.7, x => { struck(x, 0, 2310, [[1, .3, .6], [1.47, .25, .6], [1.83, .3, .5], [2.41, .25, .4], [3.1, .2, .3]], .5); air(x, 0, .5, 7000, 6400, .35, { kind: 'h', curve: 5 }); struck(x, 0, 1040, [[1, .2, .08]], 1); }),
  hat: drum(.07, x => air(x, 0, .06, 7500, 7000, 1, { kind: 'h', curve: 6 })),
  crash: drum(1.8, x => { air(x, 0, 1.7, 5200, 3600, .8, { kind: 'h', curve: 4.5, seed: 21 }); struck(x, 0, 1270, [[1, .1, 1.2], [1.61, .1, 1], [2.27, .1, .9], [2.93, .1, .8], [3.71, .1, .6]], .6); }),
  choke: drum(.16, x => { air(x, 0, .15, 5200, 4300, .9, { kind: 'h', curve: 5 }); }),
  tom: drum(.34, x => { tone(x, 0, .32, 210, 120, 1, { curve: 4.5, glide: .4 }); air(x, 0, .02, 1600, 900, .4); }),
  snap: drum(.09, x => { air(x, 0, .02, 1900, 2300, .6, { q: 2 }); air(x, .012, .07, 2300, 1900, 1, { q: 2.6, curve: 6 }); struck(x, .012, 1480, [[1, .3, .03]], 1); }),
  block: drum(.12, x => struck(x, 0, 860, WOOD, 1, .5)), block2: drum(.12, x => struck(x, 0, 1240, WOOD, 1, .5)),
  shoe: drum(.07, x => { struck(x, 0, 2050, [[1, .6, .03], [1.7, .5, .02]], 1, .9); struck(x, .002, 620, WOOD, .5); }), // a tap dancer's plate
  bell: drum(1.6, x => struck(x, 0, 880, BELL, 1, .3)), tri: drum(.9, x => struck(x, 0, 3950, [[1, 1, .8], [1.71, .5, .6], [2.05, .3, .5]], 1))
};
const Band = root.Band = { SR, TAU, hz, clamp, dice, hash, pad, level, ends, tone, air, struck, string, bubble, scaleT, blown, held, bump, BAR, BELL, WOOD, TIN, IRON, INST, KIT };
};
makeBand(globalThis); Band.source = makeBand.toString();
