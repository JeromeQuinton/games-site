// What the road feels like: feet, landings, rings, ropes, launches, near misses, thorns and falls. Load it after music.js and tunes.js, before the game.
// Every road has its own material, and everything with a pitch takes it from the chord of the tune that is playing. It listens through Sound.follow, only reads the courier, and changes nothing about a ride.
// Rides that follow a beat of their own (The Whale Song, the Slipstream, the Pale Orchard's song) keep the sounds they were timed with.
(function (root) {
const Sound = root.Sound; if (!Sound || Sound.foley) return; const K = Sound.kit, FX = Sound.FX, { tone, hiss, cn, grid, ping, hit, duck } = K, lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const out = K.out, echo = K.echo, six = K.six, wet = a => { a.connect(echo()); return a; };
// The octave of a note that a small speaker plays best.
const near = (f, want) => { while (f < want * .71) f *= 2; while (f > want * 1.42) f /= 2; return f; };

// --- Materials ---
// Each is worked out once, in a few thousandths of a second. A step is then one short recording replayed, the cheapest sound there is.
// ring: [pitch against the first, loudness, seconds]. base: the pitch it is made at, moved to the nearest note of the chord as it plays. grit: [seconds, loudness, low cut, high cut]. grains: a crunch of tiny pieces.
const MADE = {
  grass: { base: 0, grit: [.075, .8, 500, 3000], late: .03, body: [250, 150, .35] },
  moss: { base: 0, grit: [.09, .7, 350, 1700], late: .035, body: [230, 140, .5] },
  frost: { base: 1568, ring: [[1, .12, .05], [2.3, .05, .03]], grit: [.05, .5, 1500, 6500], grains: 9, body: [260, 170, .3] },
  glass: { base: 1175, ring: [[1, .5, .13], [2.76, .26, .07], [5.4, .1, .035]], grit: [.012, .35, 2500, 9000], body: [330, 240, .18] },
  brass: { base: 587, ring: [[1, .42, .12], [1.68, .26, .09], [2.71, .22, .07], [4.13, .12, .04]], grit: [.018, .5, 900, 5000], body: [260, 170, .3] },
  wood: { base: 440, ring: [[1, .75, .045], [2.42, .32, .03], [4.1, .12, .016]], grit: [.012, .4, 700, 3600], body: [230, 160, .35] },
  stone: { base: 784, ring: [[1, .34, .1], [2.01, .16, .06], [3.9, .07, .03]], grit: [.03, .4, 600, 2600], body: [250, 160, .3] },
  water: { base: 0, grit: [.11, .55, 700, 3600], late: .02, drops: 3, body: [280, 160, .2] }
};
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 * 2 - 1;
// long: 1 for a step, more for a landing. The knock is let go just before the end so nothing clicks.
function make(M, sr, long, n) {
  const T = (M.ring ? .16 : .13) * (long > 1 ? 2 : 1), N = Math.ceil(sr * T), d = new Float32Array(N), off = 1 + n * .035; let lp = 0, hp = 0, was = 0, ph = 0; const [gt, gv, lo, hi] = M.grit, a = 1 - Math.exp(-TAU * hi / sr), b = Math.exp(-TAU * lo / sr);
  const grains = Array.from({ length: (M.grains || 0) * long }, (_, i) => [(i + Math.abs(rnd())) * .0085, .35 + Math.abs(rnd()) * .6]), drops = Array.from({ length: (M.drops || 0) * long }, (_, i) => [.012 + i * .034 + Math.abs(rnd()) * .015, 620 + Math.abs(rnd()) * 900]);
  for (let i = 0; i < N; i++) {
    const t = i / sr; lp += a * (rnd() - lp); hp = b * (hp + lp - was); was = lp; let g = Math.exp(-t / (gt * long * .34)) * gv; if (M.late && t > M.late) g += gv * .7 * Math.exp(-(t - M.late) / (gt * long * .4)); for (const [at, v] of grains) if (t > at) g += v * Math.exp(-(t - at) / .0022) * .55; let v = hp * g;
    if (M.ring) for (const [m, l, s] of M.ring) v += Math.sin(TAU * M.base * m * (m > 1 ? off : 1) * t) * l * Math.exp(-t / (s * (long > 1 ? 1.5 : 1))); for (const [at, f] of drops) if (t > at) { const u = t - at; v += Math.sin(TAU * (f * u + f * 7 * u * u)) * .3 * Math.exp(-u / .016); }
    const [b0, b1, bl] = M.body; ph += TAU * (b1 + (b0 - b1) * Math.exp(-t / .02)) / sr; v += Math.sin(ph) * bl * long ** .6 * Math.exp(-t / (.026 * long)); d[i] = v * Math.min(1, t / .0012) * Math.min(1, (T - t) / .012);
  }
  let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < N; i++) d[i] /= top; return d;
}
// They are worked out one at a time while the first screen is up, as the drums are, for the two usual rates. One that is not there yet when a ride wants it is made then.
let shelf = {}, owner = null; const kept = {};
const raw = (id, sr, n) => { const k = id + sr, q = kept[k] || (kept[k] = []); return q[n] || (q[n] = make(MADE[id], sr, n > 2 ? 2 : 1, n)); };
{ const list = []; for (const n of [3, 0, 1, 2]) for (const id in MADE) for (const sr of [48000, 44100]) list.push([id, sr, n]);
  const some = () => { const ac = K.ctx(); let q; while ((q = list.shift()) && ac && ac.sampleRate !== q[1]); if (q) { raw(...q); setTimeout(some, 40); } }; if (root.document) setTimeout(some, 900); }
function stock(id, n) {
  const ac = K.ctx(); if (owner !== ac) { owner = ac; shelf = {}; } const q = shelf[id] || (shelf[id] = []); if (q[n]) return q[n];
  const d = raw(id, ac.sampleRate, n), b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); return q[n] = b;
}
// One touch of the road. big: a landing. note: which note of the chord a ringing material leans to.
function touch(id, t, vol, big, note = 0, rate = 1) {
  const ac = K.ctx(), s = ac.createBufferSource(), a = ac.createGain(), M = MADE[id]; s.buffer = stock(id, big ? 3 : turn = (turn + 1 + (rnd() > .3 ? 1 : 0)) % 3);
  s.playbackRate.value = M.base ? lim(near(cn(note, t), M.base * rate) / M.base, .6, 1.7) : rate * (1 + rnd() * .07); a.gain.value = vol; s.connect(a); a.connect(out()); s.onended = () => { s.disconnect(); a.disconnect(); }; s.start(t); return a;
}

// --- Where the courier is ---
let S = null, C = null, turn = 0, phase = 0, foot = 0, air = false, lastX = 0, hung = -1; const LOOK = { bough: 'wood', planks: 'wood', pane: 'glass', ray: 'glass', serpent: 'glass', plate: 'brass', girder: 'brass', belt: 'brass', hand: 'brass', arm: 'brass', body: 'brass', stone: 'stone', antler: 'wood', cascade: 'water', stag: 'moss' }, GROUND = ['grass', 'frost', 'brass', 'moss'];
const zone = () => C && typeof C.song === 'number' ? lim(Math.floor(C.song / 7), 0, 3) : 0, stuff = () => { const p = S && C && C.pieces && C.pieces[S.on]; return p && LOOK[p.look] || GROUND[zone()]; }, plain = () => !!C && !!(C.played || C.sym || C.slip);
const force = () => { const e = S && S.ev && S.ev.find(e => e[0] === 'land'); return e ? lim((e[1] - 7) / 15, 0, 1) : .3; };
// How loud each material's steps are, set by measuring them through a pretend phone speaker against the recordings. Brass and glass cut through; grass and moss need more.
const STEP = { grass: .11, moss: .12, frost: .085, glass: .06, brass: .07, wood: .085, stone: .07, water: .09 }, LAND = { grass: .42, moss: .44, frost: .35, glass: .25, brass: .28, wood: .35, stone: .3, water: .35 };

// --- The moves ---
const old = Object.assign({}, FX), put = (name, f) => { FX[name] = t => plain() ? old[name](t) : f(t); };
// Good moves one after another. Every link climbs, as it always has; from the third a high voice answers, from the sixth it leaves a trail, and each eighth opens a whole chord.
const LINKS = { voice: 3, trail: 6, chord: 8 };
function bloom(t, at) {
  const c = K.links(), u = at || grid(t + .03, 2); if (c < LINKS.voice) return; const v = lim(.03 + (c - LINKS.voice) * .006, 0, .075), f = near(cn(c % 7 + 2, u), 2100);
  const a = tone(out(), 'sine', f, u, .26, v, 0, 0, .003); if (c >= LINKS.trail) { wet(a); tone(out(), 'sine', near(cn(c % 7 + 3, u), 2500), u + six() / 2, .2, v * .6, 0, 0, .003); }
  if (c % LINKS.chord === 0) { const w = grid(t + .05); [1, 2, 3, 4].forEach((i, k) => wet(tone(out(), k ? 'triangle' : 'sawtooth', near(cn(i, w), 500 + k * 230), w + k * .018, 1.1, k ? .06 : .035, 0, k ? 0 : 2600, .03))); hiss(out(), w - .02, .5, .05, 2500, 'bandpass', 7500); }
}
put('jump', t => { if (S) touch(stuff(), t, LAND[stuff()] * .42, false, 1, 1.12); hiss(out(), t, .16, .085, 600, 'bandpass', 2600); tone(out(), 'triangle', 330, t, .13, .11, 640); ping(cn(2, t) / 2, t, .16, .08); });
put('land', t => {
  const id = stuff(), w = force(); touch(id, t, LAND[id] * (.75 + w * .6), true, 0, 1 - w * .12); tone(out(), 'triangle', 380 - w * 60, t, .1 + w * .1, .12 + w * .2, 130); if (w < .4) return;
  duck(t, .75 - w * .25, .1); hit('kick', t, .25 * w, 1.1, out()); touch(id, t + .055, LAND[id] * .45 * w, false, 1); touch(id, t + .1, LAND[id] * .28 * w, false, 2);
});
put('clean', t => { const id = stuff(); K.combo(t); const c = Math.min(K.links(), 6), u = grid(t, 2); touch(id, t, LAND[id] * .7, true, 0, 1.06); hiss(out(), t, .24, .075, 1400, 'bandpass', 5200); tone(out(), 'triangle', 330, t, .08, .12, 160); ping(cn(c, t), t, .2, .14); ping(cn(c + 1, t), u, .22, .12); wet(ping(cn(c + 2, t), u + six() / 2, .3, .11)); bloom(t, u + six()); });
put('vault', t => { const id = stuff(); touch(id, t, LAND[id] * .65, true, 0, .9); touch(id, t + .07, LAND[id] * .3, false, 1); hiss(out(), t, .12, .11, 900, 'bandpass', 2400); });
// A bellbloom is a drum with a bell in it: skin, spring, and the note it throws up.
put('bounce', t => { K.combo(t); const c = Math.min(K.links(), 6), u = grid(t + .04), f = near(cn(c + 1, t), 700); tone(out(), 'triangle', 190, t, .24, .27, 740); hit('wood', t, .16, .62, out()); hiss(out(), t, .3, .1, 500, 'bandpass', 3000); ping(cn(c + 1, t), t + .015, .28, .13); wet(tone(out(), 'sine', f * 2, t + .015, .5, .07, 0, 0, .002)); tone(out(), 'sine', f * 5.4, t + .015, .1, .025, 0, 0, .002); ping(cn(c + 3, t), u, .32, .1); bloom(t, u + six()); });
put('stomp', t => { K.combo(t); const c = Math.min(K.links(), 6), u = grid(t + .04); for (let i = 0; i < 4; i++) hiss(out(), t + i * .032, .04, .13 - i * .02, 1500 + i * 500, 'bandpass', 900); tone(out(), 'triangle', 400, t, .18, .2, 900); ping(cn(c + 2, t), t, .22, .19); ping(cn(c + 4, t), u, .26, .15); bloom(t, u + six()); });
// Into the air: a push under the feet, air torn upwards, and a fifth that opens as you leave the ground.
const lift = (t, v) => { hiss(out(), t, .5, .24 * v, 500, 'bandpass', 4200); hiss(out(), t + .05, .34, .1 * v, 3000, 'bandpass', 8000); tone(out(), 'triangle', 210, t, .34, .2 * v, 760); const u = grid(t, 2); [0, 2, 4].forEach((c, i) => wet(tone(out(), i ? 'triangle' : 'sawtooth', near(cn(c, u), 420 + i * 260), u + i * six() / 2, .55, (i ? .085 : .05) * v, 0, i ? 0 : 2200, .02))); };
put('launch', t => { duck(t, .75, .14); lift(t, 1.1); });
put('gust', t => { duck(t, .5, .28); hit('kick', t, .3, 1.1, out()); lift(t, 1.35); });
put('draft', t => { hiss(out(), t, .9, .28, 700, 'bandpass', 3600); [1, 2, 3].forEach((c, i) => wet(tone(out(), 'sine', near(cn(c, t), 520 + i * 200), t + i * .09, .9, .1, 0, 0, .12))); });
put('dash', t => { duck(t, .7, .1); hiss(out(), t, .07, .24, 5200, 'bandpass', 2000); hiss(out(), t, .32, .28, 800, 'bandpass', 5200); tone(out(), 'sawtooth', 200, t, .22, .11, 1300, 3200); ping(cn(5, t), grid(t, 2), .24, .13); });
// A ring takes a light and gives a road. It draws in for a blink, opens on the chord, and leaves gold hanging in the air behind you.
put('ring', t => { K.combo(t); duck(t, .35, .24); const u = grid(t + .05, 2), q = six() / 2, c = Math.min(K.links(), 5); hiss(out(), t, .06, .16, 5200, 'bandpass', 1200); hiss(out(), t + .05, .55, .2, 700, 'bandpass', 6200); tone(out(), 'sawtooth', 190, t, .42, .1, 1500, 2600); hit('kick', u, .3, 1.15, out());
  [0, 1, 2, 3, 4, 5].forEach(i => { const w = u + i * q; ping(cn(i + (c > 2 ? 1 : 0), w), w, .3, .16); }); [3, 4, 5].forEach((i, k) => wet(tone(out(), 'sine', near(cn(i, u), 1300 + k * 420), u + (6 + k) * q, .8, .06 - k * .01, 0, 0, .004))); bloom(t, u + 9 * q); });
put('hoop', t => { K.combo(t); const u = grid(t, 2), q = six() / 2; hiss(out(), t, .22, .13, 1800, 'bandpass', 6000); [2, 3, 4, 5].forEach((i, k) => { const w = k ? u + k * q : Math.min(u, t + .06), f = near(cn(i, w), 900 + k * 260); wet(tone(out(), 'sine', f, w, .55, .15, 0, 0, .002)); tone(out(), 'sine', f * 2.76, w, .12, .028, 0, 0, .002); }); bloom(t, u + 4 * q); });
// The scarf goes over the line: cloth, a hook of brass, and the line itself plucked like a string.
const pluck = (f, t, v, len = .5) => { tone(out(), 'sawtooth', f * 1.012, t, len, v, f, 3800, .002); wet(tone(out(), 'triangle', f, t, len * 1.2, v * 1.2, 0, 0, .002)); };
put('hook', t => { K.combo(t); const c = Math.min(K.links(), 6), u = grid(t, 2); hiss(out(), t, .06, .2, 3800, 'bandpass', 1600); hit('anvil', t + .012, .07, 1.7, out()); pluck(near(cn(c + 1, t), 560), t + .015, .11); ping(cn(c + 2, t), u, .3, .1); bloom(t, u + six()); });
put('off', t => { hiss(out(), t, .34, .17, 800, 'bandpass', 3800); const f = near(cn(1, t), 440); tone(out(), 'triangle', f, t, .2, .16, f * 2); pluck(f * 2, grid(t, 2), .06, .3); });
// Something goes past your ear. The longer the chain, the closer it sounds and the higher the note that says you got away with it. On headphones it crosses from front to back.
const past = (t, v) => { const ac = K.ctx(), p = ac.createStereoPanner ? ac.createStereoPanner() : null, to = p || out(); if (p) { p.pan.setValueAtTime(.7, t); p.pan.linearRampToValueAtTime(-.7, t + .2); p.connect(out()); setTimeout(() => p.disconnect(), 1500); } hiss(to, t, .035, .22 * v, 6500, 'bandpass'); hiss(to, t + .01, .15, .46 * v, 6800, 'bandpass', 700); tone(to, 'sawtooth', 2100, t, .14, .13 * v, 420, 5200, .002); };
put('skim', t => { K.combo(t); const c = K.links(), v = 1 + Math.min(c, 8) * .035; duck(t, .3, .13); past(t, v); const w = t + .13, f = near(cn(5 + c % 4, w), 2500 + Math.min(c, 8) * 90); wet(tone(out(), 'sine', f, w, .26, .13, 0, 0, .002)); if (c > 2) tone(out(), 'sine', near(cn(6 + c % 4, w), f * 1.3), w + six() / 2, .2, .07, 0, 0, .002); if (c && c % LINKS.chord === 0) bloom(t, w + six()); });
put('close', t => { duck(t, .5, .1); past(t, .7); });
// What is about to give way says so in its own voice: glass ticks, wood creaks, stone clicks. It has to be heard over the band, because it means jump.
put('crack', t => { const id = stuff(); hiss(out(), t, .06, .24, 2600, 'bandpass'); if (id === 'glass') { [0, .075, .13].forEach((w, i) => { const f = near(cn(4 - i, t), 2300 - i * 260); tone(out(), 'sine', f, t + w, .14, .13, f * .97, 0, .001); }); hit('glass', t + .02, .1, 1.2, out()); } else if (id === 'wood') { tone(out(), 'sawtooth', 340, t, .13, .13, 520, 1700, .012); hit('wood', t + .1, .22, .8, out()); hit('wood', t + .16, .14, 1, out()); } else { touch(id, t, LAND[id] * .5, false, 2, 1.15); touch(id, t + .08, LAND[id] * .4, false, 1); hiss(out(), t + .08, .06, .16, 1900, 'bandpass'); } });
// Hurt. A snap, the weight of it, the breath knocked out, and two notes that sag. The band ducks under it, so it is felt even when it is not loud.
put('hit', t => { K.combo(-9); duck(t, .22, .3); hiss(out(), t, .03, .4, 3200, 'bandpass', 1400); hit('kick', t, .5, 1.25, out()); tone(out(), 'triangle', 420, t, .26, .34, 105, 0, .002); tone(out(), 'square', 250, t, .16, .09, 80, 1400, .002); hiss(out(), t + .02, .26, .24, 1500, 'bandpass', 350); [2, 0].forEach((c, i) => { const f = near(cn(c, t), 480 - i * 90); tone(out(), 'sawtooth', f, t + .1 + i * .11, .24, .07, f * .92, 1700, .006); }); });
put('thorn', t => { K.combo(t); hiss(out(), t, .05, .2, 4200, 'bandpass', 1500); tone(out(), 'sawtooth', 150, t, .24, .15, 560, 1900); tone(out(), 'triangle', 300, t, .2, .18, 900); ping(cn(3, t), t + .03, .22, .13); bloom(t); });
// Falling: the road goes, the air rushes up, the note drops away underneath, and a long way down something soft catches it.
put('fall', t => { K.combo(-9); duck(t, .25, .55); const id = stuff(); touch(id, t, LAND[id] * .3, false, 1, .8); hiss(out(), t, .62, .22, 2600, 'bandpass', 260); const f = near(cn(2, t), 640); tone(out(), 'triangle', f, t, .6, .23, f * .2); tone(out(), 'sine', f * 1.5, t + .02, .5, .07, f * .32); const w = t + .5; hit('kick', w, .34, .9, out()); tone(out(), 'triangle', 330, w, .2, .2, 120); wet(tone(out(), 'triangle', near(cn(0, w), 260), w, .7, .1, 0, 0, .01)); });

// --- Listening to the ride ---
const follow = Sound.follow, song = Sound.song;
Sound.follow = function (s, c, view) {
  if (s !== S) { S = s; air = s.on < 0; lastX = s.x; phase = foot = 0; hung = -1; } if (c !== C) { C = c; if (!plain() && Sound.state === 'running') for (const n of [0, 1, 2, 3]) stock(GROUND[zone()], n); }
  const r = follow.call(this, s, c, view); if (plain() || Sound.state !== 'running' || s.mode !== 'run') { air = s.on < 0; lastX = s.x; return r; } const step = s.x - lastX, had = k => s.ev && s.ev.some(e => e[0] === k); lastX = s.x;
  if (s.on >= 0) {
    // A short hop comes down without a word from the rules. Feet still meet the road.
    if (air && !had('clean') && !(had('land') && s.ev.find(e => e[0] === 'land')[1] >= 11)) { Sound.play('touch'); foot = Math.floor(phase / Math.PI); phase = foot * Math.PI + .6; }
    if (step > 0 && step < 3) { phase += step * (root.Feel && root.Feel.stride ? root.Feel.stride(s.s) : 1.35); const n = Math.floor(phase / Math.PI); if (n !== foot) { foot = n; Sound.play('step'); } }
  }
  air = s.on < 0; return r;
};
// Left and right are a little different, as feet are, and both are quieter when you go gently.
FX.step = t => { if (!S || S.on < 0) return; const id = stuff(), v = lim((S.s - 6) / 7, .4, 1); touch(id, t, STEP[id] * v * (foot % 2 ? 1 : .8) * (1 + rnd() * .12), false, foot % 2 ? 0 : 2, foot % 2 ? 1 : 1.05); };
FX.touch = t => { if (!S || S.on < 0) return; const id = stuff(); touch(id, t, LAND[id] * .2, true, 0, 1.05); touch(id, t + .045, STEP[id], false, 1); };
Sound.foley = { MADE, LOOK, GROUND, STEP, LAND, LINKS, make, touch, get stuff() { return stuff(); } };
})(typeof window === 'undefined' ? globalThis : window);
