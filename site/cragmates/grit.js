// Stone, ice, wood and air, carved once into short stereo recordings in memory and then only played back (sound.js plays them). Everything is computed here; there are no audio files.
// A phone's speaker gives almost nothing under 350 Hz, so each of these has its body between 400 and 3000 Hz, with a little depth under it for headphones. Loads before sound.js.
(function (root) {
const RATE = 24000, TAU = 2 * Math.PI, rnd = (a, b) => a + Math.random() * (b - a);
// A piece is a list of small jobs, so that a slow phone can do a few at a time between two pictures.
// A piece of sound with two sides. "p" is where something is heard, from -1 (left) to 1 (right).
function piece(sec, make) {
  const n = Math.ceil(sec * RATE), L = new Float32Array(n), R = new Float32Array(n), jobs = [], SLICE = 1500, sliced = (m, f) => { for (let a = 0; a < m; a += SLICE) jobs.push(() => f(a, Math.min(m, a + SLICE))); };
  const sides = p => [Math.cos((p + 1) * Math.PI / 4) * 1.41, Math.sin((p + 1) * Math.PI / 4) * 1.41];
  // One ringing tone that dies away: stone, wood, ice and metal are handfuls of these.
  const ring = (t, f, v, fade, p = 0) => { const w = TAU * f / RATE, i0 = t * RATE | 0; if (w > 2.9 || i0 >= n) return; const [l, r] = sides(p), c = 2 * Math.cos(w), d = Math.exp(-1 / (fade * RATE)), end = Math.min(n, i0 + fade * 5.5 * RATE | 0); let a = 0, b = Math.sin(w), e = v; sliced(end - i0, (from, till) => { for (let i = i0 + from; i < i0 + till; i++) { L[i] += a * e * l; R[i] += a * e * r; const x = c * b - a; a = b; b = x; e *= d; } }); };
  // Rushing noise through a moving filter: from "f" to "g" over "len". "rise" is how long it takes to come up; "q" is how narrow it is.
  const rush = (t, len, v, f, g = f, { rise = .001, q = .7, fade = len / 4, p = 0, to = p } = {}) => { const i0 = t * RATE | 0, m = Math.min(n - i0, len * RATE | 0); let lo = 0, band = 0, l = 1, r = 1, k = 0; const D = 1 / q; sliced(m, (from, till) => { for (let i = from; i < till; i++) { const s = i / RATE; if (i % 32 === 0) { k = 2 * Math.sin(Math.PI * Math.min(.16, f * (g / f) ** (i / m) / RATE)); [l, r] = sides(p + (to - p) * i / m); } const x = Math.random() * 2 - 1; lo += k * band; band += k * (x - lo - D * band); const y = band * v * Math.min(1, s / rise) * Math.exp(-Math.max(0, s - rise) / fade) * Math.min(1, (m - i) / 200); L[i0 + i] += y * l; R[i0 + i] += y * r; } }); };
  const drop = (t, f, g, v, fade) => { let p = 0; const i0 = t * RATE | 0; sliced(Math.min(n - i0, fade * 7 * RATE | 0), (from, till) => { for (let i = from; i < till; i++) { const s = i / RATE, e = Math.exp(-s / fade); if (e < .001) break; p += TAU * (g + (f - g) * Math.exp(-s / .035)) / RATE; const y = Math.sin(p) * v * e; L[i0 + i] += y; R[i0 + i] += y; } }); };
  // One stone knocking: uneven tones that never make a chord. "f" is its size, small stones being high.
  const STONE = [[1, 1, 1], [1.47, .8, .8], [2.09, .7, .6], [2.76, .45, .45], [3.61, .3, .35]], knock = (t, f, v, fade = .05, p = 0, bits = 5) => { for (let i = 0; i < bits; i++) { const [a, b, c] = STONE[i]; ring(t, f * a * rnd(.97, 1.03), v * b, fade * c, p); } };
  // Bits coming down: many at first, then fewer and softer.
  const rain = (t, len, count, v, f, g, lean = 1.7) => { for (let i = 0; i < count; i++) { const u = Math.random() ** lean, p = rnd(-.9, .9); knock(t + u * len, rnd(f, g), v * (1 - u * .75) * rnd(.4, 1), rnd(.008, .024), p, 3); } };
  // The walls answer: four short echoes, two on each side.
  const walls = v => { let l, r; jobs.push(() => { l = L.slice(); r = R.slice(); }); [[.031, 1, 0], [.047, 0, .9], [.083, .6, 0], [.109, 0, .55]].forEach(([d, a, b]) => { const k = d * RATE | 0; let x = 0, y = 0; sliced(n - k, (from, till) => { for (let i = k + from; i < k + till; i++) { x += (l[i - k] - x) * .45; y += (r[i - k] - y) * .45; L[i] += (x * .7 + y * .3) * a * v; R[i] += (y * .7 + x * .3) * b * v; } }); }); };
  make({ ring, rush, drop, knock, rain, walls });
  return { L, R, n, jobs, sliced };
}
// "hard" rounds off the tallest peaks, so the crunch is heard and not only the click.
function finish({ L, R, n, jobs, sliced }, hard) {
  let top = 0, k, norm; const e = Math.min(500, n), both = [L, R]; jobs.push(() => { for (const c of both) for (let i = 0; i < n; i++) { const v = Math.abs(c[i]); if (v > top) top = v; } k = hard * 1.6 / top; norm = .9 / Math.tanh(hard * 1.6); });
  for (const c of both) sliced(n, (from, till) => { for (let i = from; i < till; i++) c[i] = Math.tanh(c[i] * k) * norm * Math.min(1, (n - i) / e); }); return { out: both, jobs };
}
// name: [how many take turns (of two, the second is the first with its sides swapped), how to carve one, hardness]
const KINDS = {
  // A great stone landing.
  boulder: [2, () => piece(1.15, o => { o.rush(0, .012, 1.6, 3000); o.rush(0, .16, 2.2, 1500, 420, { fade: .045, q: 1 }); o.drop(0, 170, 52, .8, .16); o.knock(0, rnd(330, 370), .8, .11); o.knock(.014, rnd(540, 600), .5, .07, .3); o.knock(.03, 240, .5, .13, -.3); o.rain(.05, .8, 26, .3, 650, 2300); o.walls(.34); }), 2.2],
  // A mate turning to stone: it creeps over them in a rush of tiny cracks and shuts with a clack.
  setting: [2, () => piece(.75, o => { for (let i = 0; i < 34; i++) { const u = (i + Math.random()) / 34; o.knock(.2 * u ** .7, 900 + 1500 * u * rnd(.7, 1.2), .12 + .2 * u, .006, rnd(-.8, .8), 3); } o.rush(0, .23, .5, 700, 2600, { rise: .19, fade: .03 }); o.knock(.225, 690, 1, .06); o.knock(.232, 1130, .6, .035, .2); o.rush(.225, .05, 1, 1700, 700); o.drop(.225, 190, 80, .7, .08); o.walls(.4); }), 1.6],
  // Stone breaking apart.
  shatter: [2, () => piece(1.25, o => { [0, .022, .05].forEach((t, i) => { o.rush(t, .02, 1.4 - i * .3, 2600 - i * 500); o.knock(t, 760 - i * 150, .8, .035, i * .4 - .4); }); o.rush(.05, .3, 1.1, 1400, 500, { fade: .09 }); o.drop(.05, 150, 60, .6, .1); o.rain(.06, .95, 44, .42, 520, 2700, 1.4); o.walls(.3); }), 1.8],
  // Rubble running down the wall.
  rubble: [2, () => piece(1.9, o => { o.rush(0, 1.5, .5, 900, 380, { rise: .12, fade: .42, q: .6, p: -.4, to: .4 }); for (let i = 0; i < 70; i++) { const u = Math.random() ** 1.3; o.knock(u * 1.6, rnd(380, 1500) * (1 - u * .3), (1 - u * .8) * rnd(.15, .6), rnd(.012, .035), rnd(-.9, .9), 3); } o.walls(.3); }), 1.6],
  // A pebble or boulder thrown by a mate. Heard all the time, so there are four, short and dry.
  pebble: [4, () => piece(.16, o => { o.rush(0, .012, .7, 1900); o.knock(0, rnd(420, 560), .9, .028); o.knock(.004, rnd(820, 980), .4, .014); o.drop(0, 170, 85, .5, .04); }), 1.4],
  // One dry crack, for stone wearing out.
  crackle: [3, () => piece(.3, o => { let t = 0; for (let i = 0; i < 9; i++) { o.rush(t, .008, rnd(.4, 1.1), rnd(1600, 3400)); o.knock(t, rnd(850, 1500), rnd(.2, .7), .009, rnd(-.6, .6), 3); t += rnd(.004, .034); } o.walls(.3); }), 1.3],
  // Two stones dragged across each other.
  drag: [1, () => piece(.5, o => { let t = 0; while (t < .42) { const u = t / .42; o.rush(t, .03, .5 + Math.sin(u * Math.PI) * .8, rnd(600, 1300)); o.knock(t, rnd(360, 620), .25, .012, rnd(-.4, .4), 2); t += rnd(.012, .03); } }), 1.4],
  // Ice: a bright break and splinters that ring as they fall.
  ice: [2, () => piece(1.1, o => { o.rush(0, .03, .8, 3400); for (let i = 0; i < 30; i++) { const u = Math.random() ** 1.7; o.ring(u * .75, rnd(1900, 5600), (1 - u * .8) * rnd(.15, .5), rnd(.02, .11), rnd(-.9, .9)); } o.knock(0, 1250, .6, .03); o.walls(.3); }), 1.1],
  // Snow or gravel pouring down: no knocks, all rush.
  slide: [1, () => piece(2, o => { o.rush(0, 1.9, 1, 1900, 420, { rise: .2, fade: .5, q: .5, p: -.5, to: .5 }); o.rush(.1, 1.6, .5, 3200, 900, { rise: .3, fade: .4, p: .5, to: -.5 }); o.drop(.05, 90, 45, .5, .4); for (let i = 0; i < 9; i++) o.knock(.15 + i * .13 * rnd(.8, 1.2), rnd(330, 560), .5 - i * .04, .05, rnd(-.7, .7)); }), 1.4],
  // Air pushed aside, from one side to the other.
  whoosh: [2, () => piece(.5, o => { o.rush(0, .48, 1, 420, 1700, { rise: .2, fade: .07, q: 1.6, p: -.7, to: .7 }); o.rush(0, .44, .4, 1500, 3000, { rise: .22, fade: .05, p: -.7, to: .7 }); }), 1],
  // The great bell of the temple: two casts that beat slowly against each other.
  gong: [1, () => piece(3.6, o => { [[.5, .5, 1.5], [1, 1, 1.2], [1.19, .6, 1], [1.5, .45, .8], [2, .7, .7], [2.52, .4, .5], [3.01, .3, .4], [4.1, .25, .25], [5.4, .18, .15]].forEach(([r, v, d], i) => { o.ring(0, 293.7 * r, v, d * .55, -.35); o.ring(0, 293.7 * r * 1.0035, v * .8, d * .5, .35); }); o.rush(0, .05, 1, 1500, 700); o.knock(0, 420, .6, .05); }), 1],
  // Thick bubbles in the great kettle.
  boil: [1, () => piece(1.4, o => { for (let i = 0; i < 26; i++) { const t = Math.random() ** 1.2 * 1.15, f = rnd(320, 900), p = rnd(-.8, .8); for (let j = 0; j < 4; j++) o.ring(t + j * .011, f * (1 + j * .16), .5 - j * .06, .012, p); } o.rush(0, 1.2, .5, 2400, 1100, { rise: .04, fade: .35 }); o.drop(0, 130, 55, .6, .16); }), 1.3]
};
// carve(kind) gives { out: [left, right], work(ms) }: call work until it answers true, or work(Infinity) for all of it at once.
function carve(k) { const { out, jobs } = finish(KINDS[k][1](), KINDS[k][2]); let at = 0; return { out, work(ms) { const t = performance.now(); while (at < jobs.length) { jobs[at++](); if (performance.now() - t > ms) break; } return at >= jobs.length; } }; }
const Grit = { RATE, KINDS, names: Object.entries(KINDS).flatMap(([k, [n]]) => Array.from({ length: n === 2 ? 1 : n }, (_, i) => [k, i])).sort((a, b) => a[1] - b[1]), carve };
root.Grit = Grit; if (typeof module !== 'undefined') module.exports = Grit;
})(globalThis);
