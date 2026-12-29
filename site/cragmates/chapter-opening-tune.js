// The music and noises of Cragmates Defence, on the same clock as its pictures.
(function (root) {
const S = root.Sound, { MAKE, SONGS } = S._;   // the game's own music is hushed by chapters.js while this plays
// Written to the recording, so the clock isn't bent.
const CUES = [0, 1, 2, 3].map(() => [[0, 0], [30, 30]]);
const pacing = (p, x) => { const c = CUES[p]; if (!c) return x; let i = 1; while (i < c.length - 1 && x > c[i][0]) i++; const [a, b] = c[i - 1], [d, e] = c[i]; return b + (x - a) * (e - b) / (d - a); };
let pace = null; const when = T => pace ? pace.at + pacing(pace.i, T - pace.at) : T, free = f => { const p = pace; pace = null; f(); pace = p; };
const RATE = 24000, hz = m => 440 * 2 ** ((m - 69) / 12), DRUMS = new Set(['stomp', 'log', 'skin', 'block', 'tock', 'lid', 'shake', 'brush', 'sleigh', 'snap']);
const TRIM = { marimba: .9, kalimba: .85, box: .8, bell: .6, pluck: .9, bass: 1.1, flute: .42, bow: .3, horn: .36, hum: .42, stomp: 1.1, log: .8, skin: .7, block: .45, tock: .5, lid: .3, shake: .4, brush: .5, sleigh: .35, snap: .5 };
let ac, out, bus, room, timer, lead = null, muted = false, held = false, made = {}, hiss;
const data = {};
function buffer(k, m) { const b = DRUMS.has(k) ? 60 : Math.round(m / 4) * 4, id = k + b; if (!data[id]) { const a = MAKE[k](hz(b)); let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); const e = Math.min(400, a.length); for (let i = 0; i < a.length; i++) a[i] *= .9 / top * Math.min(1, (a.length - i) / e); data[id] = { a, f: a.f || hz(b) }; } if (!made[id]) { const q = ac.createBuffer(1, data[id].a.length, RATE); q.getChannelData(0).set(data[id].a); made[id] = q; } return [made[id], data[id].f]; }
function note(k, m, T, v, len = 9, to = bus, wet = .2) { const t = when(T), [b, f] = buffer(k, m), s = ac.createBufferSource(), a = ac.createGain(), r = hz(m) / f, full = b.duration / r, stop = Math.min(len, full); s.buffer = b; s.playbackRate.value = r; v *= TRIM[k] * .34; s.start(t); a.gain.setValueAtTime(v, t); if (stop < full) { a.gain.setValueAtTime(v, t + Math.max(.01, stop - .08)); a.gain.linearRampToValueAtTime(0, t + stop + .06); s.stop(t + stop + .08); } s.connect(a); a.connect(to); if (wet) { const w = ac.createGain(); w.gain.value = wet; a.connect(w); w.connect(room); } }
// wind, grinding stone and snow: one noise through a moving filter
function rush(T, len, v, f0, f1, type = 'bandpass', q = 1, to = bus) { const t = when(T), s = ac.createBufferSource(), a = ac.createGain(), c = ac.createBiquadFilter(); s.buffer = hiss; s.loop = true; c.type = type; c.Q.value = q; c.frequency.setValueAtTime(f0, t); c.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + Math.min(.25, len * .3)); a.gain.linearRampToValueAtTime(0, t + len); s.connect(c); c.connect(a); a.connect(to); s.start(t, (t * 7.3) % 1.5); s.stop(t + len + .05); }
const slide = (T, a, b, len, v, to = bus) => { const t = when(T), o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(a), t); o.frequency.exponentialRampToValueAtTime(hz(b), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); };

const CHORDS = SONGS.temple.chords, HOME = SONGS.home;
// a stretch of a song, "s" seconds a sixteenth
const sing = (song, from, bars, k, up, t, s, v, wet) => laid || free(() => { for (let i = 0; i < bars * 16; i++) { const n = song.lead.at[from * 16 + i]; if (n) note(k, n[0] + up, t + i * s, v, n[1] * s * .96, bus, wet); } });
// PAGES
const PEAK = SONGS.summit, o_twinkle = (at, L, k = 'box', v = .3, gap = .12) => L.forEach((m, i) => note(k, m, at + i * gap, v, 9, bus, .7));
// a soft bed of the home tune, for when the recorded one can't be had
const o_bar = (from, lead) => (n, t, s) => { const c = HOME.chords[(from + n) % 8]; c.forEach(m => note('hum', m, t, .24, 15.5 * s)); note('bass', c[0] - 12, t, .4, 14 * s); [0, 1, 2, 1, 0, 1, 2, 1].forEach((j, i) => note(lead, c[j] + 12, t + i * 2 * s, i % 4 ? .12 : .2, 9, bus, .5)); };
const PAGE = [
  { s: .15, bar: o_bar(0, 'marimba'), once(t) { sing(HOME, 0, 5, 'flute', 0, t, .15, .5, .6); rush(t, 5, .12, 900, 320, 'bandpass', 1.4); for (let i = 0; i < 13; i++) rush(t + 2.9 + i * .21, .12, .05, 800, 440); rush(t + 3.95, .8, .06, 260, 420, 'lowpass', 3); note('block', 60, t + 5, .2); note('block', 60, t + 5.15, .15);
    slide(t + 8.55, 60, 74, .3, .05); note('log', 60, t + 9, .3); [9.15, 9.3, 9.45, 9.6].forEach(d => note('tock', 60, t + d, .18)); o_twinkle(t + 9.75, [77, 81, 84, 89], 'box', .3); note('log', 60, t + 10.45, .3); note('stomp', 60, t + 10.85, .55); rush(t + 10.85, .4, .08, 500, 220, 'lowpass'); o_twinkle(t + 11.2, [81, 84, 89], 'bell', .16); } },
  { s: .15, bar: o_bar(4, 'marimba'), once(t) { note('log', 60, t + 1, .2); rush(t + 1.1, 3.4, .09, 300, 900); [2.45, 2.95, 3.2].forEach((d, i) => { note('stomp', 60, t + d + .15, .5); note('log', 60, t + d + .17, .4); rush(t + d, .35, .1, 260, 160, 'lowpass', 2); }); [2.7, 3.05, 3.4].forEach((d, i) => [0, 1, 2, 3].forEach(j => note('marimba', 65 + i * 5 + j * 2, t + d + j * .07 + .1, .3)));
    note('lid', 60, t + 5.4, .25); note('bell', 77, t + 5.42, .2, 9, bus, .8); rush(t + 5.6, .5, .13, 400, 1900, 'bandpass', 1); o_twinkle(t + 5.75, [65, 69, 72, 77, 81, 84, 89, 93], 'bell', .3, .05); note('stomp', 60, t + 5.78, .4); [41, 53, 57, 60, 65].forEach(m => note('horn', m, t + 5.78, .3, 2.2)); slide(t + 6.35, 46, 58, .3, .05); note('log', 60, t + 6.75, .4); note('log', 60, t + 6.85, .3); } },
  { s: .15, bar: o_bar(2, 'box'), once(t) { note('bell', 89, t + .2, .16, 9, bus, .9); for (const [i, d] of [2.3, 2.4, 2.55, 2.65, 2.75, 2.85, 2.95, 3.1, 3.2, 3.35, 3.5].entries()) note('pluck', 74 + i * 3 % 14, t + d, .22, 9, bus, .7); [3.05, 3.35, 3.7].forEach((d, i) => slide(t + d, 62 + i * 5, 72 + i * 5, .16, .05));
    note('stomp', 60, t + 4.95, .5); for (let i = 0; i < 26; i++) { note(i % 2 ? 'tock' : 'block', 60, t + 5 + i * .15, .1 + i * .006); if (i % 4 === 0) note('skin', 60, t + 5 + i * .15, .2 + i * .012); } [[5, 38], [6, 41], [7, 45], [8, 46]].forEach(([d, m]) => { note('bass', m, t + d, .5, .9); note('horn', m + 12, t + d, .16 + (d - 5) * .05, .95); }); note('block', 60, t + 7.75, .35); slide(t + 7.75, 77, 86, .14, .05); rush(t + 8, 1.3, .16, 300, 1600); } },
  { silent: true, once(t) { for (const [d, v] of [[.62, .8], [1.3, 1]]) { note('stomp', 60, t + d, v); note('log', 60, t + d + .01, v * .7); rush(t + d, .5, .2 * v, 320, 120, 'lowpass', 2); note('lid', 60, t + d + .02, .2); } [41, 53, 57, 60].forEach(m => note('horn', m, t + .62, .34, .62)); [41, 53, 58, 62, 65].forEach(m => note('horn', m, t + 1.3, .36, 1)); [41, 53, 57, 60, 65, 69].forEach(m => note('horn', m, t + 2.35, .34, 1.7)); note('bass', 29, t + 2.35, .6, 1.8); o_twinkle(t + 2.35, [77, 81, 84, 89, 93], 'bell', .26, .06); for (let i = 0; i < 6; i++) note('skin', 60, t + 1.7 + i * .1, .18 + i * .05); note('stomp', 60, t + 2.35, .6); } }];


function wire(ctx) { ac = ctx; made = {}; out = ac.createGain(); const press = ac.createDynamicsCompressor(); press.threshold.value = -15; press.ratio.value = 5; press.attack.value = .004; press.release.value = .2; const last = ac.createGain(); last.gain.value = .62; out.connect(press); press.connect(last); last.connect(Teller.tail(ac)); hiss = ac.createBuffer(1, RATE * 2, RATE); const d = hiss.getChannelData(0); let seed = 7; for (let i = 0; i < d.length; i++) { seed = seed * 16807 % 2147483647; d[i] = seed / 1073741823.5 - 1; }
  room = ac.createGain(); const L = ac.createDelay(1), R = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); L.delayTime.value = .19; R.delayTime.value = .27; f.gain.value = .42; lp.frequency.value = 2400; room.connect(L); L.connect(lp); lp.connect(R); R.connect(f); f.connect(L); L.connect(out); R.connect(out); }
function open(i, t, secs = 0) { const old = bus; if (old) { old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => old.disconnect(), 1600); } bus = ac.createGain(); bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + .03); bus.connect(out); if (i) { rush(t, .5, .13, 240, 130, 'lowpass', 2, out); note('stomp', 60, t + .5, .5, 9, out); note('log', 60, t + .51, .4, 9, out); } lead = { i, at: t, n: 0 }; under(true); pace = { i, at: t }; PAGE[i].once(t, secs); pace = null; }
// lay down bars a little before they are due
// The recorded bed (reel.js) plays under every page that isn't scored for silence, in place of its tune. The tune written here plays if the file is missing or late.
const bed = root.Reels && root.Reels.story; if (bed) bed.load(); let laid = false; const BED = .32;
const under = want => laid = !!bed && bed.want(ac, out, want && !!lead && !PAGE[lead.i].silent, BED);
function feed(upto) { if (!lead) return; const p = PAGE[lead.i]; under(true); if (p.silent) return; const long = 16 * p.s; while (lead.at + lead.n * long < upto && !(p.last && lead.n >= p.last)) { if (!laid) p.bar(lead.n, lead.at + lead.n * long, p.s); lead.n++; } }
const fade = (v, len) => { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(v, t + len); };
let nap;
const Tune = {
  start() { try { if (bed) bed.reset(); if (!ac) wire(new (root.AudioContext || root.webkitAudioContext)()); bus = null; held = false; clearTimeout(nap); ac.resume(); out.gain.cancelScheduledValues(0); out.gain.value = muted ? 0 : 1; clearInterval(timer); timer = setInterval(() => { if (!held) feed(ac.currentTime + .5); }, 120); } catch (e) { ac = null; } },
  page(i, secs) { if (ac) { open(i, ac.currentTime + .03, secs); feed(ac.currentTime + .5); } },
  hold(v) { if (!ac || held === v) return; held = v; clearTimeout(nap); if (v) { fade(0, .08); nap = setTimeout(() => ac.suspend(), 110); } else { ac.resume(); fade(muted ? 0 : 1, .12); } },
  mute(v) { muted = v; if (ac && !held) fade(v ? 0 : 1, .1); },
  stop() { if (!ac) return; clearInterval(timer); under(false); lead = null; fade(0, .3); clearTimeout(nap); const b = bus; bus = null; nap = setTimeout(() => { if (b) b.disconnect(); ac.suspend(); }, 420); },
  end() { under(false); lead = null; clearInterval(timer); },
  // for tests: the whole story as numbers, given the length of each page
  async render(secs) { const keep = [ac, out, bus, room, made, hiss, lead], all = secs.reduce((a, b) => a + b, 0) + 4, o = new OfflineAudioContext(1, Math.ceil(all * 44100), 44100); wire(o); bus = null; let t = 0; secs.forEach((s, i) => { if (bus) { bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + .5); } bus = o.createGain(); bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + .03); bus.connect(out); PAGE[i].once(t, s); lead = { i, at: t, n: 0 }; feed(t + s); t += s; }); const r = await o.startRendering(); [ac, out, bus, room, made, hiss, lead] = keep; return r.getChannelData(0); },
  get _() { return { ac, out, held }; }
};
Tune.pace = pacing; root.OpeningTune = Tune;
})(globalThis);
