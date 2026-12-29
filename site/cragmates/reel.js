// Recorded music. A reel plays one file in place of a tune made in code. Ask it many times a second whether its tune is wanted:
// it answers true while it has the music, and false when the tune made in code should play (not wanted, missing, or late).
// A recording that is over a second and a half late waits for the next time it is wanted, so a tune never changes halfway through.
// from: where the music starts in the file. loop: [start, end] goes round for ever. After a break it carries on from where it was, until reset().
// Unpacked, a whole tune takes 25 to 40 MB. So it is unpacked eight seconds at a time, a little before it is heard, and each piece is let go as it ends.
(function (root) {
const all = root.Recorded = { off: false }, LATE = 1500, PIECE = 8, SOON = 3, JOIN = .02, IDLE = 30000, WARM = 10, TAIL = 3, EARLY = 1105; // an MP3 is made of small frames. A piece starts WARM frames early, because a frame leans on those before it. EARLY is the silence every MP3 decoder adds, in samples.
const RATE = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000], FRAME = 1152;
// Where each frame starts. Nothing, if this isn't a plain MP3: then it is unpacked whole. The first frame only describes the file.
function frames(buf) {
  const b = new Uint8Array(buf), l = []; let i = b[0] === 73 && b[1] === 68 && b[2] === 51 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, hz = 0;
  while (i + 4 < b.length && b[i] === 255 && (b[i + 1] & 254) === 250) { const r = RATE[b[i + 2] >> 4], h = HZ[b[i + 2] >> 2 & 3]; if (!r || !h || hz && h !== hz) return null; hz = h; l.push(i); i += Math.floor(144000 * r / h) + (b[i + 2] >> 1 & 1); }
  return l.length > 100 && b.length - i < 4096 ? { l: [...l.slice(1), Math.min(i, b.length)], hz } : null;
}
const decode = (b, hz) => new (root.OfflineAudioContext || root.webkitOfflineAudioContext)(2, 1, hz).decodeAudioData(b);
const Reel = root.Reel = function (file, { gain = 1, from = 0, loop }) {
  let data = null, map = null, busy = false, tries = 0, clip = null, asking = -1, ctx = null, g = null, playing = [], since = 0, late = false, t0 = 0, due = 0, next = from, pos = from, now = 0, idle = 0;
  const live = () => !!g, rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (!live()) clip = null; }, IDLE); };
  // Unpacks the music from "at" up to eight seconds on, or to the end of the loop.
  const unpack = at => {
    if (!data || asking === at || clip && clip.at === at) return; asking = at; const end = loop[1] - at < PIECE * 1.4 ? loop[1] : at + PIECE; let skip = at, part = data;
    if (map) { const { l, hz } = map, a = Math.floor(at * hz) + EARLY, w = Math.max(0, Math.floor(a / FRAME) - WARM); skip = (at * hz + EARLY - w * FRAME) / hz; part = data.slice(l[w], l[Math.min(l.length - 1, Math.ceil(((end + JOIN) * hz + EARLY) / FRAME) + TAIL)]); } else part = data.slice(0);
    decode(part, map ? map.hz : 44100).then(buf => { if (asking !== at) return; asking = -1; if (buf.duration < skip + end - at) { tries = 9; data = null; late = true; return; } clip = { at, end, skip, buf }; rest(); }, () => { if (asking === at) asking = -1; tries = 9; data = null; late = true; });
  };
  const load = () => {
    if (data) { if (!live()) unpack(pos); return; } if (busy || tries > 2) return; busy = true; tries++;
    fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { data = b; map = frames(b); busy = false; unpack(live() ? next : pos); }, () => { busy = false; late = true; });
  };
  const start = to => { g = ctx.createGain(); g.gain.value = 0; g.connect(to); next = pos; due = ctx.currentTime + .01; t0 = due - pos; now = 0; pump(); };
  // Lays the next piece down before the last one ends. They overlap for a moment and hold the same notes there, so the join can't be heard.
  const pump = () => {
    const t = ctx.currentTime; if (clip && clip.at === next && due - t < SOON) {
      const { end, skip, buf, at } = clip, len = end - at, miss = Math.max(0, t + .01 - due);   // on a phone too busy to unpack in time, the music goes on from where it should be by now
      if (miss < len) { const s = ctx.createBufferSource(), v = ctx.createGain(), a = due + miss, p = v.gain; s.buffer = buf; s.connect(v); v.connect(g); if (playing.length || miss) { p.setValueAtTime(0, a); p.linearRampToValueAtTime(1, a + JOIN); } p.setValueAtTime(1, due + len); p.linearRampToValueAtTime(0, due + len + JOIN); s.start(a, skip + miss); s.stop(due + len + JOIN); playing.push(s); s.onended = () => { playing = playing.filter(x => x !== s); s.disconnect(); }; }
      due += len; next = end >= loop[1] ? loop[0] : end; clip = null;
    }
    if (due - t < SOON) unpack(next);
  };
  const stop = () => { if (!live()) return; const t = ctx.currentTime, p = t - t0, old = g; pos = p < loop[1] ? Math.max(p, from) : loop[0] + (p - loop[0]) % (loop[1] - loop[0]); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1); for (const s of playing) try { s.stop(t + .8); } catch { /* already over */ } g = null; playing = []; clip = null; asking = -1; setTimeout(() => old.disconnect(), 1500); unpack(pos); };
  return { load, get on() { return live(); }, get ready() { return live() || !!clip && clip.at === pos; }, get at() { return live() ? ctx.currentTime - t0 - from : -1; },   // seconds since the music's first beat
    reset() { if (!live()) pos = from; },
    want(c, to, yes, vol = 1) {
      if (c !== ctx) { g = null; playing = []; ctx = c; }
      if (!yes || all.off) { stop(); since = 0; late = false; return false; }
      if (late) return false;
      if (!live()) { if (!clip || clip.at !== pos) { load(); since = since || performance.now(); if (tries > 2 && !data && !busy || performance.now() - since > LATE) { late = true; return false; } return true; } start(to); } else pump();
      if (Math.abs(vol - now) > .01) { g.gain.setTargetAtTime(gain * vol, c.currentTime, now ? .25 : .03); now = vol; } return true;
    } };
};
// Battles and bosses run at 128 beats a minute, and every loop there is a whole number of bars.
root.Reels = {
  map: Reel('music-map-795748.mp3', { gain: 1.18, from: .25, loop: [.25, 48.7809] }),
  temple: Reel('music-temple-f6dd22.mp3', { gain: 3.2, from: .25, loop: [13.375, 73.375] }),
  summit: Reel('music-summit-8c7d33.mp3', { gain: 4.1, from: .25, loop: [.25, 75.25] }),
  kettle: Reel('music-kettle-ea6434.mp3', { gain: 5.3, from: .25, loop: [13.375, 103.375] }),
  wood: Reel('music-wood-5dd89a.mp3', { gain: 3.4, from: .25, loop: [.25, 75.25] }),
  story: Reel('music-story-1c4469.mp3', { gain: 1, from: .25, loop: [.25, 94] }),   // under the narrator, in chapters
  // Bosses, by their letter in core.js
  B: Reel('music-stonegaze-f53154.mp3', { gain: 3.6, from: .25, loop: [2.125, 101.5] }),
  Y: Reel('music-brumble-229dd5.mp3', { gain: 4.5, from: .25, loop: [11.5, 71.5] }),
  Z: Reel('music-grumblepot-af3f55.mp3', { gain: 5, from: .25, loop: [11.5, 75.25] }),
  W: Reel('music-loomlegs-3ef102.mp3', { gain: 3.4, from: .25, loop: [7.75, 77.125] })
};
})(globalThis);
