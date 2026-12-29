// The music and sounds of the slipstream ride. Load it right after music.js and the other song files.
// One theme of eight bars. A few thin notes of it with the young bird, all of it with her mother, twice as urgent while the islands break up, and at full height when she catches you.
// Sound.slip(stage, heat, dt) once a step. Sound.slipBeat() says where the beat is, as it is heard, so wings can follow it.
// It plays through music.js: its busses, ducking, muffling, volume and drums. music.js keeps the chords and the beat in step (as a silent song called 'slip'), so every other effect stays in tune.
(function (root) {
const Sound = root.Sound; if (!Sound || !Sound.kit || Sound.slip) return;
// Needs three things from music.js's kit: hit, duck and mus. Without them the ride is silent but nothing breaks.
const K = Sound.kit; if (!K.mus || !K.hit || !K.duck) { K.hit = K.hit || (() => {}); K.duck = K.duck || (() => {}); if (root.console) console.warn('slip-music.js: music.js needs hit, duck and mus in Sound.kit'); }
const lim = (v, a, b) => v < a ? a : v > b ? b : v, at = c => !c || c === '.' ? -1 : parseInt(c, 36);
const KEY = 57, MAJ = [0, 2, 4, 5, 7, 9, 11], RUN = 0, YOUNG = 1, RUN2 = 2, GREAT = 3, GATHER = 4, FLIGHT = 5, COLLAPSE = 6, DROP = 7, CAUGHT = 8, HOME = 9;
const BPM = [108, 108, 112, 112, 112, 144, 144, 132, 120, 104];

// --- The tune. Scale steps, one character a half beat, one string a bar: 0-9 then a-e. ---
const A = ['4..9..8.', 'b...9.8.', '9..7..9.', 'a...9.8.'], B = ['4..9..b.', 'd...c.b.', 'c..b..a.', '9.8.6.8.'], chA = [0, 4, 5, 3], chB = [0, 4, 3, 4];
const THEME = [...A, ...B], THEME_CH = [...chA, ...chB];
// Its first four bars with most of the notes left out.
const HINT = ['4..9..8.', 'b.......', '9..7....', '8...6...'], HINT_CH = [0, 4, 5, 4];
// The same tune over darker chords, with its notes repeated so that it runs.
const CHASE = ['4.49..88', 'b.b.9.8.', 'a..7..aa', 'b...8.9.', '4.49..bb', 'd.d.c.b.', 'c..a..cc', 'd.b.8.b.'], CHASE_CH = [5, 0, 3, 4, 5, 0, 3, 4];
// She catches you: the second half first, because that is where the top of the tune is, and it comes all the way to rest.
const HIGH = ['4..9..b.', 'd...c.b.', 'c..b..a.', '9.8.7...', ...A, '4..9..b.', 'd...c.b.', 'c..b..a.', '9.8.7...'], HIGH_CH = [0, 4, 3, 0, 0, 4, 5, 3, 0, 4, 3, 0];
const LAND = ['9..7..4.', '8...6...', '7.......', '........'], LAND_CH = [3, 4, 0, 0];

// How the collapse climbs: eight steps of heat. up: semitones. Each step adds at least one thing that can be heard on a small speaker.
const CLIMB = [{ up: 0, bpm: 144 }, { up: 0, bpm: 144 }, { up: 2, bpm: 146 }, { up: 2, bpm: 148 }, { up: 4, bpm: 150 }, { up: 4, bpm: 152 }, { up: 5, bpm: 154 }, { up: 5, bpm: 156 }];
const TOP = 7; // the key she catches you in
const LOUD = [1, .76, .95, .8, 1.75, 1, .84, 1, 1.25, .85]; // each stage's level; the great bird and the collapse move theirs with heat

// --- Its clock. Pieces of steady time, joined on the beat: from second t and beat b, at this tempo, in bar r. ---
let ac = null, live = false, segs = [], timer = 0;
let stage = -1, heat = 0, lastCall = -9, idle = false, over = 0, plain = { b: 0, r: 0, r0: 0, stage: -1, bpm: BPM[0] };
const here = t => { let q = segs[0]; for (const s of segs) if (s.t <= t + 1e-6) q = s; return q; };
const beatAt = t => { const q = here(t); return q.b + (t - q.t) * q.bpm / 60; }, timeOf = (b, q = segs[segs.length - 1]) => q.t + (b - q.b) * 60 / q.bpm;
const running = () => !!(K.mus && K.out() && Sound.state === 'running');

// --- What it plays through ---
let G = null, dead = [], wind = null, noise = null;
let step = 0, bar = 0, next = 0, abs = 0, tier = 0, want = 0, lift = 0, ch = 0, began = 0, entered = 0, late = 0, ahead = .18, plan = [], loud = 0, warm = 0;
const f = (d, up = 0) => 440 * 2 ** ((KEY + 12 + lift + up + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) - 69) / 12), low = c => c > 3 ? c - 7 : c, note = i => low(ch) + [0, 2, 4][((i % 3) + 3) % 3] + 7 * Math.floor(i / 3);
// Every stage has a set of volumes and an echo of its own, so one can be let go cleanly while the next begins and two never sound together.
function group(level, t) {
  const g = v => { const a = ac.createGain(); a.gain.value = v; return a; }, q = { all: g(0), dry: g(1), pad: g(1), wet: g(.35), dl: ac.createDelay(1), fb: g(.36), lp: ac.createBiquadFilter() };
  q.lp.type = 'lowpass'; q.lp.frequency.value = 2600; q.dl.delayTime.value = .36; q.pad.connect(q.dry); q.dry.connect(q.all); q.wet.connect(q.dl); q.dl.connect(q.lp); q.lp.connect(q.fb); q.fb.connect(q.dl); q.lp.connect(q.all); q.all.connect(K.mus());
  q.all.gain.setValueAtTime(0, 0); q.all.gain.setTargetAtTime(level, Math.max(0, t - .012), .004); q.level = level; return q;
}
function let_go(t, tau) { if (!G) return; const q = G; G = null; q.all.gain.cancelScheduledValues(t); q.all.gain.setTargetAtTime(0, t, tau); q.end = t + 6; q.ends = q.ends || []; for (const o of q.ends) try { o.stop(t + 1); } catch (e) { } dead.push(q); }
function sweepUp(t) { dead = dead.filter(q => { if (q.end > t) return true; for (const k of ['all', 'dry', 'pad', 'wet', 'dl', 'fb', 'lp']) q[k].disconnect(); return false; }); }
const volume = (v, t, tau = .12) => { if (G && Math.abs(v - G.level) > .015) { G.level = v; G.all.gain.setTargetAtTime(v, t, tau); } };
const wet = a => { a.connect(G.wet); return a; }, tone = (...a) => K.tone(G.dry, ...a), pad = (...a) => K.tone(G.pad, ...a), hiss = (...a) => K.hiss(G.dry, ...a), hit = (n, t, v, r = 1) => K.hit(n, t, v, r, G.dry);
// Each kick pushes the chords down for a moment, as in every other song.
const kick = (t, v) => { hit('kick', t, v); K.tone(G.dry, 'triangle', 360, t, .07, v * .16, 150, 0, .002); G.pad.gain.setTargetAtTime(.55, t, .008); G.pad.gain.setTargetAtTime(1, t + .05, .07); };
const snare = (t, v) => hit('snare', t, v * 1.5), hat = (t, v) => hit('hat', t, v * 1.5, .96 + Math.random() * .08), clap = (t, v) => hit('clap', t, v), open = (t, v) => hit('open', t, v), crash = (t, v, r = 1) => hit('crash', t, v, r);
// Air over a wing, on the beat.
const wing = (t, v) => { hiss(t, .3, v, 700, 'bandpass', 2300); tone('triangle', 330, t, .2, v * .5, 520, 0, .04); };
// A note that swells and stays until its stage ends.
function hold(type, hzed, t, vol, rise) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = hzed; a.gain.value = 0; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + rise); o.connect(a); a.connect(G.dry); o.start(t); o.stop(t + 30); o.onended = () => { o.disconnect(); a.disconnect(); }; (G.ends = G.ends || []).push(o); return a; }
// The wind of the flight and the fall. It has its own level, because the band is silent then.
function air(v, hzed, t, tau) {
  if (!wind) { if (!v) return; if (!noise) { const n = ac.sampleRate * 2 | 0; noise = ac.createBuffer(1, n, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; q.type = 'bandpass'; q.Q.value = .9; q.frequency.value = hzed; a.gain.value = 0; s.connect(q); q.connect(a); a.connect(K.mus()); s.start(); wind = { s, q, a }; }
  wind.a.gain.cancelScheduledValues(t); wind.a.gain.setTargetAtTime(v, t, tau); wind.q.frequency.cancelScheduledValues(t); wind.q.frequency.setTargetAtTime(hzed, t, tau * 2);
}
const blow = (g, t) => air(g === FLIGHT ? .045 : g === DROP ? .06 : 0, g === FLIGHT ? 900 : g === DROP ? 1500 : 700, t, g === FLIGHT ? .35 : .05);

// --- Voices for the tune ---
const flute = (d, t, len, v = 1) => { wet(tone('sine', f(d), t, len * 1.2, .15 * v, 0, 0, .03)); wet(tone('triangle', f(d), t, len, .06 * v, 0, 0, .03)); hiss(t, .08, .02 * v, 2400, 'bandpass'); };
const sing = (d, t, len, v = 1) => { wet(tone('triangle', f(d), t, len, .17 * v)); tone('square', f(d), t, len * .6, .034 * v, 0, 2600); wet(tone('sawtooth', f(d) * 1.003, t, len * .85, .05 * v, 0, 3400, .012)); };
const horn = (d, t, len, v = 1) => { wet(tone('sawtooth', f(d), t, len, .085 * v, 0, 4200, .012)); tone('sawtooth', f(d) * 1.006, t, len * .9, .06 * v, 0, 3600, .012); tone('triangle', f(d), t, len, .13 * v); };
const spark = (hzed, t, v, len = .3) => { wet(tone('sine', hzed, t, len, v, 0, 0, .002)); };
const bass = (i, t, len, v = 1) => { let q = f(low(ch) + i) / 4; if (q < 72) q *= 2; tone('sawtooth', q, t, len, .19 * v, 0, 760); tone('triangle', q * 2, t, len * .7, .07 * v); };
// The chord, in the middle, where a phone can play it.
const chord = (t, len, v, bright = 1100, soft = .2) => { for (const i of [0, 1, 2]) wet(pad('sawtooth', f(note(i) - 7) * (1 + (i - 1) * .0025), t, len, .05 * v, 0, bright, soft)); pad('triangle', f(note(0)), t, len, .045 * v, 0, 0, soft); };
// The note of the chord a third or so under a note of the tune.
const under = d => { let e = d - 2; while (e > d - 6 && ![0, 2, 4].includes((((e - ch) % 7) + 7) % 7)) e--; return e; };

// --- The stages. s: sixteenth of the bar; t: when; d: how long a sixteenth is; b: bars since the stage began; L: this bar of its tune. ---
const PLAY = {
  // Dusk. A turning figure and one question.
  [RUN](s, t, d, b) {
    if (s === 0) chord(t, d * 17, .85, 900, .35); if (s % 2 === 0) wet(pad('triangle', f([0, 2, 4, 7, 4, 2, 4, 9][s >> 1] + low(ch)), t, .34, .07 + (s % 8 ? 0 : .02)));
    if (idle) return; if (s % 4 === 2) hat(t, .03); if (s === 0) kick(t, .26); if (b % 2 === 1) { const q = at('....4.9.'[s >> 1]); if (s % 2 === 0 && q >= 0) flute(q, t, d * 5, .8); }
  },
  [YOUNG](s, t, d, b, L) {
    if (s === 0) chord(t, d * 17, .8, 1000, .3); if (s % 2 === 0) wet(pad('triangle', f([0, 4, 7, 9, 7, 4, 2, 4][s >> 1] + low(ch)), t, .32, .062)); if (idle) return;
    if (s % 2 === 0) { const q = at(L[s >> 1]); if (q >= 0) { flute(q, t, d * 6, 1.05); if (heat > .5) spark(f(q) * 2, t, .035, .5); } }
    if (s % 8 === 0) wing(t, .045); if (s % 4 === 2) hat(t, .035); if (s === 0) kick(t, .3); if (s === 8) hit('wood', t, .07, .8); if (b > 1 && s % 2) spark(f(note(3 + (s >> 1) % 4)), t, .022, .2);
  },
  // Something enormous. Slow steps that get nearer, and a line that climbs a step a beat.
  [RUN2](s, t, d, b) {
    const k = Math.min(1, (b * 16 + s) / 36); if (s === 0) chord(t, d * 17, .8 + k * .35, 900 + k * 1300, .2); if (idle) return;
    if (s % 8 === 0) { kick(t, .3 + k * .25); tone('triangle', 420, t, .2, .1 + k * .12, 110); wing(t, .04 + k * .07); } if (s % 2 === 0) wet(pad('sawtooth', f(note(s % 4 ? 2 : 0) - 7), t, d * 1.8, .045 + k * .04, 0, 1500 + k * 1500));
    if (s % 4 === 0) flute(4 + Math.min(7, b * 2 + (s >> 3)), t, d * 4, .4 + k * .4); if (s % 4 === 2) hat(t, .03 + k * .03); if (k > .6 && s > 7) snare(t, .02 + (s - 8) * .008);
  },
  // All of the tune. How well you ride opens the band: bass and drums, a harmony, a bright top.
  [GREAT](s, t, d, b, L) {
    const h = warm; if (s === 0) chord(t, d * 17, .95 + h * .08, 1100 + h * 500); if (s % 2 === 0 || h > 1) wet(pad('triangle', f([0, 4, 7, 4, 9, 7, 4, 2][(h > 1 ? s : s >> 1) % 8] + low(ch), h > 1 ? 12 : 0), t, .22, h > 1 ? .055 : .07)); if (idle) return;
    const q = s % 2 ? -1 : at(L[s >> 1]); if (q >= 0) { sing(q, t, d * 5.5, .92 + h * .06); if (h > 1) tone('triangle', f(under(q)), t, d * 4.5, .07); if (h > 2) { wet(tone('sine', f(q) * 2, t, d * 4, .06, 0, 0, .003)); horn(q, t, d * 4, .4); } }
    if (s % 8 === 0) wing(t, .06 + h * .012); if (s % 4 === 0 && (h || s % 8 === 0)) kick(t, .4 + h * .05); if (s % 4 === 2) hat(t, .05); else if (h > 1) hat(t, .03);
    if (h ? s % 8 === 0 || s % 8 === 6 || s === 11 : s === 0) bass(s % 8 === 6 ? 7 : 0, t, d * (h ? 2.6 : 7)); if (h && s % 8 === 4) snare(t, .1 + h * .02); if (h > 2 && s % 4 === 2) open(t, .07); if (h > 1 && s % 8 === 4) clap(t, .1); if (b % 4 === 3 && s > 11 && h) snare(t, .05 + (s - 11) * .025);
  },
  // Her wings come up. The chord never answers, and every beat is plain to hear, because the player lets go on one.
  [GATHER](s, t, d, b) {
    const n16 = b * 16 + s, k = Math.min(1, n16 / 22); if (s % 4 === 0) { chord(t, d * 4.6, 1 + k * .5, 1300 + k * 2600, .02); kick(t, .42 + k * .16); tone('triangle', 520, t, .16, .12 + k * .1, 190, 0, .002); wing(t, .07 + k * .08); }
    if (idle) return; snare(t, (.02 + k * .11) * (s % 4 ? .8 : 1.15)); if (s % 2 === 0) { const q = Math.min(18, 6 + (n16 >> 1)); wet(tone('sawtooth', f(q), t, d * 1.8, .045 + k * .035, 0, 2600 + k * 2200, .006)); tone('triangle', f(q), t, d * 1.8, .09 + k * .04); } if (s % 2 === 0) bass(0, t, d * 1.6, .8);
  },
  [FLIGHT]() { }, [DROP]() { },
  // Everything comes down, and the music goes up. n: how many of the eight steps have been climbed.
  [COLLAPSE](s, t, d, b, L) {
    const n = tier; if (s === 0) chord(t, d * 17, .85 + n * .05, 1000 + n * 330, .05);
    const run = [0, 4, 7, 4, 9, 7, 4, 7, 0, 4, 7, 9, 11, 9, 7, 4][s]; if (n > 0 || s % 2 === 0) wet(pad('triangle', f(run + low(ch)), t, .16, .06 + n * .003)); if (idle) return; if (n > 3) pad('square', f(run + low(ch)), t, .1, .02, 0, 3600); if (n > 6) spark(f(run + low(ch)) * 2, t, .055, .16);
    const q = s % 2 ? -1 : at(L[s >> 1]); if (q >= 0) { const len = d * 3.6; sing(q, t, len, .85 + n * .02); if (n > 2) tone('triangle', f(under(q)), t, len, .075); if (n > 4) wet(tone('triangle', f(q) * 2, t, len * .8, .06, 0, 0, .003)); if (n > 5) horn(q, t, len, n > 6 ? .85 : .5); }
    if (s % 4 === 0) kick(t, .44 + n * .015); if (n > 5 && s === 14 || n > 6 && s === 6) kick(t, .36); if (n > 6 && s === 0 && b % 2) crash(t, .15, 1.15); if (s % 4 === 2) hat(t, .055); else if (n > 1) hat(t, .03 + (n > 6 ? .02 : 0)); if (n && s % 8 === 4) snare(t, .13 + n * .008); if (n > 2 && s % 4 === 2) open(t, .05 + n * .006); if (n > 3 && s % 8 === 4) clap(t, .13);
    if (n > 4 && (s === 3 || s === 6 || s === 11)) hit('anvil', t, .07, 1.12); if (s % 2 === 0) bass([0, 0, 7, 0, 0, 7, 0, 4][s >> 1], t, d * 1.7, .85); if (n > 5 && s % 8 === 0) { wet(tone('sawtooth', f(note(2)), t, d * 5, .045, 0, 4200, .01)); wet(tone('sawtooth', f(note(3)), t, d * 5, .045, 0, 4200, .01)); }
    // A short roll when the next step is near, and one at the end of every fourth bar.
    if (s > 11 && (b % 4 === 3 || n < 7 && heat > STEPS[n + 1] - .035)) snare(t, .06 + (s - 11) * .03);
  },
  // She has you. The top of the tune in the highest key, broad, with everything there is.
  [CAUGHT](s, t, d, b, L) {
    if (s === 0) { chord(t, d * 17, 1.35, 3400, .02); for (const i of [3, 4]) wet(pad('sawtooth', f(note(i) - 7), t, d * 16, .04, 0, 3800, .03)); if (b % 2 === 0) crash(t, b ? .13 : .24); } wet(pad('triangle', f([0, 4, 7, 9, 11, 9, 7, 4][s % 8] + low(ch)), t, .24, .06)); if (idle) return;
    const q = s % 2 ? -1 : at(L[s >> 1]); if (q >= 0) { const len = d * 6.5; sing(q, t, len, 1.02); horn(q, t, len, .8); tone('triangle', f(under(q)), t, len, .08); wet(tone('sine', f(q) * 2, t, len * .8, .07, 0, 0, .003)); tone('triangle', f(q) / 2, t, len, .07); }
    if (s % 8 === 0) { kick(t, .56); wing(t, .08); } if (s === 6 || s === 14) kick(t, .36); if (s % 8 === 4) { snare(t, .2); clap(t, .16); } hat(t, s % 4 === 2 ? .07 : .035); if (s % 4 === 2) open(t, .09); if (s % 8 === 0 || s === 6 || s === 11 || s === 14) bass(s === 6 || s === 14 ? 7 : 0, t, d * 2.6); if (b % 4 === 3 && s > 11) snare(t, .08 + (s - 11) * .035);
  },
  [HOME](s, t, d, b, L) {
    if (s === 0) chord(t, d * 18, b > 2 ? .75 : 1, 1500, .12); if (s % 2 === 0) wet(pad('triangle', f([0, 4, 7, 9, 7, 4, 2, 4][s >> 1] + low(ch)), t, .4, b > 3 ? .045 : .06)); if (idle) return; const q = s % 2 || b > 3 ? -1 : at(L[s >> 1]);
    if (q >= 0) { sing(q, t, d * 8, .7); flute(q, t, d * 9, .5); } if (b < 2) { if (s % 8 === 0) kick(t, .36); if (s % 4 === 2) hat(t, .045); if (s % 8 === 0) bass(0, t, d * 6, .8); } else if (b < 4 && s === 0) bass(0, t, d * 14, .7);
    if (b === 2 && s % 2 === 0) spark(f([7, 9, 11, 14, 11, 9, 7, 11][s >> 1]), t, .05, .7);
  }
};
const TUNE = { [RUN]: [null, [0, 3]], [YOUNG]: [HINT, HINT_CH], [RUN2]: [null, [5, 3, 1, 4]], [GREAT]: [THEME, THEME_CH], [GATHER]: [null, [4]], [FLIGHT]: [null, [4]], [COLLAPSE]: [CHASE, CHASE_CH], [DROP]: [null, [4]], [CAUGHT]: [HIGH, HIGH_CH], [HOME]: [LAND, LAND_CH] };
const chordOf = (g, b) => { const c = TUNE[g][1]; return g === HOME && b > 3 ? 0 : c[b % c.length]; }, tuneOf = (g, b) => { const l = TUNE[g][0]; return l ? l[b % l.length] : '........'; };
const keyOf = g => g === COLLAPSE ? CLIMB[tier].up : g >= CAUGHT ? TOP : g === DROP ? CLIMB[tier].up : 0;
const STEPS = [0, .1, .22, .35, .475, .6, .725, .85], tierOf = (h, was) => { let q = STEPS.filter(x => h >= x).length - 1; if (q === was - 1 && h > STEPS[was] - .03) q = was; return q; }, warmOf = (h, was) => { const T = [.2, .45, .7]; let q = 0; T.forEach((x, i) => { if (h >= x - (was > i ? .06 : 0)) q = i + 1; }); return q; };
const levelOf = g => (idle ? g === FLIGHT || g === DROP ? 0 : .45 : 1) * (g === GREAT ? LOUD[3] + warm * .075 : g === COLLAPSE ? LOUD[6] + tier * .04 : LOUD[g]);

// What music.js needs to know: the chord and the key of every bar, so that jumps, lights and the rest are in tune. The silent song has no sound of its own.
const song = { bpm: BPM[0], key: KEY, up: 12, sc: MAJ, ch: THEME_CH, arp: [0, 4, 7, 4, 9, 7, 4, 2], lead: THEME.join(''), kit: 5, slip: 1, plan: [{ ch: 0, lv: 0, up: 0, lead: '........' }] };
Sound.add('slip', song);
const tell = () => { for (let i = 0; i < 6; i++) plan[abs + i] = { ch: chordOf(stage, bar + i), lv: 0, up: lift, lead: '........' }; song.plan = plan; };
const follow = T => { if (!segs.length) return; const q = here(T); song.bpm = segs[segs.length - 1].bpm; Sound.tie(segs[segs.length - 1].p + (T - segs[segs.length - 1].t) * song.bpm / 60 - Sound.lag * song.bpm / 60); return q; };

// Starts a stage at time t, on beat b. cut: the last stage is stopped dead instead of let go.
function begin(g, t, b, cut) {
  const back = g < stage || stage < 0; segs = segs.filter(q => q.t < t - 1e-4); const bpm = g === COLLAPSE ? CLIMB[tier = tierOf(heat, 0)].bpm : BPM[g]; if (g === DROP || g === FLIGHT) want = 0;
  const r = segs.length ? barAt(t - .001) + 1 : plain.r; if (segs.length > 12) segs.shift(); stage = g; if (g === GREAT) warm = warmOf(heat, 0); lift = keyOf(g); entered = t; bar = 0; step = 0; ch = chordOf(g, 0); abs += 12; for (let i = abs - 14; i < abs; i++) if (i >= 0) plan[i] = { ch, lv: 0, up: lift, lead: '........' };
  let_go(t, cut ? .008 : .022); const B = Math.ceil(b - 1e-4), t0 = t + (B - b) * 60 / bpm; segs.push({ t, b, bpm, r, b0: B, p: abs * 4 - (B - b) }); next = t0; G = group(levelOf(g), t); tell();
  blow(g, t);
  if (g === FLIGHT) { const n = f(11); hold('sine', n, t + .02, .017, .5); hold('triangle', n * 1.002, t + .02, .006, .8); }
  // Falling: nothing but the wind and a heart. The upper half of each beat is what a phone can play.
  if (g === DROP) for (let i = 0; i < 12; i++) for (const [a, v] of [[0, 1], [.2, .65]]) { const w = t + .12 + i * .68 + a; tone('triangle', 390, w, .13, .22 * v, 120, 0, .003); hit('kick', w, .3 * v, .8); }
  if (!back && (g === GREAT || g === COLLAPSE)) crash(t0, .16); if (g === CAUGHT) { hit('kick', t0, .35, .8); wet(tone('sawtooth', f(4), t0, .5, .05, f(11), 3800, .02)); }
}
const barAt = t => { const q = here(t); return q.r + Math.floor((q.b + (t - q.t) * q.bpm / 60 - q.b0) / 4 + 1e-6); };
// The collapse moves to another step of its climb at time t, without starting the tune again.
function climb(to, t, b) { const up = to > tier; tier = to; lift = keyOf(COLLAPSE); tell(); const q = segs[segs.length - 1], bpm = CLIMB[to].bpm; if (bpm !== q.bpm) { segs = segs.filter(z => z.t < t - 1e-4); segs.push({ t, b, bpm, r: q.r, b0: q.b0, p: q.p + (b - q.b) }); if (segs.length > 12) segs.shift(); } volume(levelOf(COLLAPSE), t, .04); if (up) crash(t, .1 + to * .012, 1 + to * .02); }
function schedule() {
  if (!live) return; const T = ac.currentTime; sweepUp(T); if (stage < 0 || !segs.length) return; if (over && T > over) return stop(.02);
  const was = idle; idle = T - lastCall > .4; if (was !== idle) { volume(levelOf(stage), T, idle ? .25 : .05); if (idle) air(0, 700, T, .1); else blow(stage, T); } follow(T);
  if (next < T) { const d = 15 / segs[segs.length - 1].bpm, k = Math.ceil((T + .02 - next) / d); step += k; next += k * d; while (step > 15) { step -= 16; bar++; abs++; } tell(); if (++late > 2) ahead = .34; }
  while (next < T + ahead) {
    if (over && next > over - .02) break; const b = segs[segs.length - 1].b + (next - segs[segs.length - 1].t) * segs[segs.length - 1].bpm / 60;
    // A new key comes on a bar line, a new layer half way through a bar as well; a fall takes it back on the next beat.
    if (stage === COLLAPSE) { want = tierOf(heat, tier); if (want > tier && (step === 0 || step === 8 && (want > tier + 1 || CLIMB[want].up === CLIMB[tier].up))) climb(want, next, b); else if (want < tier && step % 4 === 0) climb(want, next, b); }
    if (stage === GREAT && step % 4 === 0) { const w = warmOf(heat, warm); if (w !== warm) { warm = w; volume(levelOf(GREAT), next, .15); } }
    if (step === 0) { ch = chordOf(stage, bar); tell(); }
    const d = 15 / segs[segs.length - 1].bpm; PLAY[stage](step, next, d, bar, tuneOf(stage, bar)); next += d; if (++step > 15) { step = 0; bar++; abs++; }
  }
}
function stop(tau = .05) { if (live && ac) { const T = ac.currentTime; if (segs.length) { const q = beatAt(T); plain.b = q; plain.r = barAt(T); plain.r0 = q; } let_go(T, tau); if (wind) { const w = wind; wind = null; w.a.gain.cancelScheduledValues(T); w.a.gain.setTargetAtTime(0, T, tau); try { w.s.stop(T + 1); } catch (e) { } w.s.onended = () => { w.s.disconnect(); w.q.disconnect(); w.a.disconnect(); }; } } live = false; segs = []; stage = -1; idle = false; over = 0; }

// --- Calls ---
Sound.slip = function (g, h, dt = 1 / 60) {
  g = lim(g | 0, 0, 9); heat = lim(+h || 0, 0, 1); if (over || done) return;
  if (!running()) { if (live) stop(); const n = plain; if (n.stage !== g) { if (g === CAUGHT) n.b = Math.ceil(n.b - 1e-6); if (n.stage >= 0) n.r += Math.max(0, Math.floor((n.b - n.r0) / 4)) + 1; n.r0 = Math.ceil(n.b - 1e-6); n.stage = g; } n.bpm = g === COLLAPSE ? CLIMB[tierOf(heat, 0)].bpm : BPM[g]; n.b += (dt > 0 ? Math.min(dt, .1) : 0) * n.bpm / 60; return; }
  ac = K.out().context; const T = ac.currentTime; if (!live) { live = true; if (Sound.shape.song !== 'slip') { was.song.call(Sound, 'slip', 2); } if (!timer) timer = root.setInterval(schedule, 40); abs = 0; plan = []; stage = -1; next = 0; ahead = .18; late = 0; }
  const long = T - lastCall > .4; lastCall = T; if (g !== stage) {
    if (stage < 0) begin(g, T + .06, Math.ceil(plain.b - .02), true);
    else if (g === FLIGHT || g === DROP) begin(g, T + .003, beatAt(T + .003), true);
    else if (g === CAUGHT) begin(g, T + .02, Math.ceil(beatAt(T + .02) - 1e-4), true);
    else { const u = T + .03, q = here(u), b = Math.max(Math.ceil(beatAt(u) - 1e-4), q.b0), t = timeOf(b, q); begin(g, t, b, false); }
    schedule();
  } else if (long && idle) schedule();
};
Sound.slipBeat = function () {
  if (live && running() && segs.length) { const t = ac.currentTime - Sound.lag, q = here(t), b = t < q.t ? q.b - (q.t - t) * q.bpm / 60 : beatAt(t), n = Math.floor(b + 1e-6) + 1; let e = q.t + (n - q.b) * 60 / q.bpm; const z = segs[segs.indexOf(q) + 1]; if (z && z.t < e) e = z.t + (Math.ceil(z.b - 1e-4) - z.b) * 60 / z.bpm; return { beat: b, bpm: q.bpm, next: Math.max(0, e - t), bar: Math.max(0, barAt(t)) }; }
  const n = plain; return { beat: n.b, bpm: n.bpm, next: (Math.floor(n.b + 1e-6) + 1 - n.b) * 60 / n.bpm, bar: Math.max(0, n.r + Math.floor((n.b - n.r0) / 4 + 1e-6)) };
};
// What is playing, for tests.
Object.defineProperty(Sound, 'slipShape', { get: () => ({ live, stage, tier, warm, lift, idle, bar, step, late, groups: (G ? 1 : 0) + dead.filter(q => q.end - 5.7 > (ac ? ac.currentTime : 0)).length, level: G ? G.level : 0 }) });

// Another song, or this one from the start, ends whatever is playing. A finished delivery stops on its last chord, and leaves the tempo alone.
let done = false; const was = { song: Sound.song, finale: Sound.finale, lead: Sound.lead, wind: Sound.wind };
Sound.song = function (i, ...a) { stop(); done = false; plain = { b: 0, r: 0, r0: 0, stage: -1, bpm: BPM[0] }; heat = 0; if (timer && i !== 'slip') { root.clearInterval(timer); timer = 0; } return was.song.call(this, i, ...a); };
Sound.finale = function (...a) { const r = was.finale.apply(this, a); if (live) { over = ac.currentTime + r; done = true; } return r; };
Sound.lead = function (T) { return live ? 0 : was.lead.call(this, T); };

// The road's wind grows with speed until it is as loud as the band. In this ride it stays under the tune, and in the flight and the fall the ride has a wind of its own.
Sound.wind = function (v, up) { return was.wind.call(this, !live ? v : stage === FLIGHT || stage === DROP ? 0 : Math.min(v, 10), up); };

// --- The sounds of this ride. All in the chord of the moment. Nothing that matters is only low. ---
const O = () => K.out(), T_ = (...a) => K.tone(O(), ...a), H_ = (...a) => K.hiss(O(), ...a), cn = K.cn, home = i => 440 * 2 ** ((KEY + 12 + TOP + [0, 4, 7][i % 3] + 12 * Math.floor(i / 3) - 69) / 12); let ups = 0, upT = -9;
Object.assign(Sound.FX, {
  wakein: t => { K.duck(t, .75, .15); H_(t, .5, .17, 500, 'bandpass', 3000); T_('sine', cn(0, t), t, .4, .12, cn(2, t), 0, .05); const u = K.grid(t + .05, 2); K.ping(cn(3, u), u, .35, .1, 'sine'); K.ping(cn(5, u), u + .09, .5, .08, 'sine'); },
  wakeout: t => { H_(t, .35, .12, 2400, 'bandpass', 600); T_('sine', cn(3, t), t, .3, .11, cn(1, t), 0, .02); },
  // Three in a row climb; a pause of three seconds starts again.
  feather: t => { ups = t - upT < 3 ? (ups + 1) % 3 : 0; upT = t; const c = 3 + ups * 2, u = K.grid(t + .02, 4); H_(t, .12, .06, 3600, 'bandpass', 5600); K.ping(cn(c, t), t, .22, .14); K.ping(cn(c + 1, u), u, .3, .1, 'sine'); if (ups === 2) for (let i = 0; i < 3; i++) T_('sine', cn(8 + i, t), t + .12 + i * .06, .4, .06, 0, 0, .002); },
  gather: t => { H_(t, .95, .13, 500, 'bandpass', 3600); T_('triangle', cn(0, t), t, 1, .12, cn(3, t), 0, .3); T_('sawtooth', cn(0, t) / 2, t, 1, .05, cn(3, t) / 2, 1800, .3); T_('triangle', 420, t, .2, .16, 150); },
  // Let go exactly as her wings come down.
  sling: t => { K.hit('kick', t, .5, .8, O()); K.hit('crash', t, .17, 1, O()); T_('triangle', 620, t, .3, .26, 130, 0, .002); H_(t, .6, .26, 800, 'bandpass', 6000); T_('sawtooth', cn(0, t), t, .5, .09, cn(6, t), 4200, .01); for (let i = 0; i < 7; i++) K.ping(cn(1 + i, t), t + .03 + i * .045, i > 5 ? .8 : .2, .12); for (const i of [2, 3, 4]) T_('sawtooth', cn(i, t), t + .02, .8, .05, 0, 4200, .008); },
  slingsoft: t => { K.hit('kick', t, .3, 1, O()); H_(t, .4, .17, 700, 'bandpass', 3400); T_('triangle', 420, t, .22, .16, 190, 0, .002); for (let i = 0; i < 3; i++) K.ping(cn(1 + i, t), t + .02 + i * .06, i > 1 ? .5 : .18, .11); },
  // The sky splits: a snap, cracks running away from it, and a falling tear.
  skycrack: t => { K.hit('kick', t, .4, 1.1, O()); K.hit('anvil', t, .2, .7, O()); H_(t, .12, .32, 3200, 'bandpass', 1500); T_('square', 2300, t, .16, .1, 240, 5200, .002); T_('triangle', 700, t, .34, .22, 150, 0, .002); [.09, .15, .24, .29, .4, .56].forEach((a, i) => H_(t + a, .05, .2 - i * .025, 4400 - i * 420, 'bandpass')); H_(t + .05, .8, .12, 2400, 'bandpass', 420); },
  bridgefall: t => { [0, .11, .2, .27, .33, .38, .42].forEach((a, i) => { K.hit('wood', t + a, .24 - i * .018, 1.25 - i * .1, O()); H_(t + a, .04, .09, 1900 - i * 130, 'bandpass'); }); T_('triangle', 560, t + .36, .4, .15, 170, 0, .01); H_(t + .36, .4, .1, 1300, 'bandpass', 400); },
  // The bridge of light: a knock, then a lower double knock, a breath as it goes, and two rising notes as it comes back. The knocks are the warning, so the band steps back for each and they sit where a phone is loudest. They fall, and a rocket's warning rises.
  bridgewarn: t => { for (const [a, c, want, v] of [[0, 4, 1900, 1], [60 / 132, 3, 1400, 1.1], [60 / 132 + .1, 3, 1400, 1.1]]) { const w = t + a; let q = cn(c, w); while (q < want * .72) q *= 2; while (q > want * 1.45) q /= 2; K.duck(w, .45, .16); K.hit('wood', w, .34 * v, 1.35, O()); T_('triangle', q * 1.12, w, .12, .36 * v, q, 0, .001); T_('square', q, w, .06, .13 * v, 0, 6000, .001); T_('sine', q * 2.41, w, .05, .14 * v, 0, 0, .001); } },
  bridgeout: t => { T_('sine', cn(4, t), t, .3, .09, cn(1, t), 0, .01); H_(t, .28, .08, 2600, 'bandpass', 700); },
  bridgeback: t => { K.ping(cn(3, t), t, .2, .08, 'sine'); K.ping(cn(5, t), t + .07, .4, .08, 'sine'); },
  // A slow groan that bends like a question, and stones rolling.
  tilt: t => { const q = cn(0, t); for (const [m, v, w] of [[1, .1, 'sawtooth'], [1.5, .07, 'sawtooth'], [2, .1, 'triangle']]) { T_(w, q * m * .94, t, .75, v, q * m * 1.03, w === 'triangle' ? 0 : 1900, .12); T_(w, q * m * 1.02, t + .55, .8, v * .85, q * m * .75, w === 'triangle' ? 0 : 1600, .12); } H_(t, 1, .1, 900, 'bandpass', 420); for (let i = 0; i < 6; i++) H_(t + .3 + i * .13 + (i % 2) * .03, .05, .08, 1200 + (i * 397) % 900, 'bandpass'); },
  topple: t => { T_('sawtooth', 330, t, .5, .07, 520, 2000, .1); T_('sine', 1300, t + .3, .62, .1, 380, 0, .08); const w = t + .86; K.hit('kick', w, .45, .75, O()); T_('triangle', 460, w, .28, .24, 110, 0, .002); H_(w, .5, .2, 2200, 'lowpass', 300); for (let i = 0; i < 6; i++) { K.hit(i % 2 ? 'glass' : 'wood', w + .03 + i * i * .014, .13 - i * .015, [.8, .9, .62, 1.2, .5, .75][i], O()); } },
  thud: t => { K.hit('kick', t, .4, .75, O()); T_('triangle', 400, t, .16, .22, 120, 0, .002); H_(t, .1, .12, 1000, 'lowpass', 300); },
  // Feathers all round you, and up. The band's own hit is on the same moment, so this is mostly above and around it. Always in the key she catches you in, because it can be called just before the band gets there.
  caught: t => { H_(t, .5, .2, 700, 'bandpass', 3400); T_('triangle', home(0, t), t, .5, .16, home(3, t), 0, .02); [3, 4, 5, 6, 8].forEach((c, i) => { K.ping(home(c, t), t + .05 + i * .06, i > 3 ? 1.2 : .3, .1); }); for (let i = 0; i < 5; i++) H_(t + .16 + i * .07, .05, .06, 3000 + i * 300, 'bandpass'); T_('sine', home(6, t) * 2, t + .36, 1.1, .05, 0, 0, .003); }
});
root.SlipMusic = { THEME, THEME_CH, HINT, CHASE, HIGH, LAND, CLIMB, TOP, BPM };
})(globalThis);
