// Recorded music. A reel plays one file in place of a tune made in code. Ask it many times a second whether its tune is wanted:
// it answers true while it has the music, and false when the tune made in code should play (not wanted, missing, or late).
// A recording that is over a second and a half late waits for the next time it is wanted, so a tune never changes halfway through.
// from: where the music starts in the file. loop: [start, end] goes round for ever. After a break it carries on from where it was, until reset().
(function (root) {
const all = root.Recorded = { off: false }, LATE = 1500;
const Reel = function (file, { gain = 1, from = 0, loop }) {
  let buf = null, busy = false, tries = 0, ctx = null, s = null, g = null, since = 0, late = false, t0 = 0, pos = from, now = 0;
  const load = () => {
    if (buf || busy || tries > 2) return; busy = true; tries++;
    fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => new (root.OfflineAudioContext || root.webkitOfflineAudioContext)(2, 1, 44100).decodeAudioData(b)).then(b => { buf = b; busy = false; }, () => { busy = false; late = true; });
  };
  const start = to => { s = ctx.createBufferSource(); g = ctx.createGain(); g.gain.value = 0; s.buffer = buf; s.loop = true; [s.loopStart, s.loopEnd] = loop; s.connect(g); g.connect(to); s.start(0, pos); t0 = ctx.currentTime - pos; now = 0; };
  const stop = () => { if (!s) return; const t = ctx.currentTime, p = t - t0; pos = p < loop[1] ? p : loop[0] + (p - loop[0]) % (loop[1] - loop[0]); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1); try { s.stop(t + .8); } catch { /* already over */ } s = null; };
  return { load, get on() { return !!s; }, get ready() { return !!buf; }, get at() { return s ? ctx.currentTime - t0 - from : -1; },   // seconds since the music's first beat
     reset() { if (!s) pos = from; },
    want(c, to, yes, vol = 1) {
      if (c !== ctx) { s = null; ctx = c; }
      if (!yes || all.off) { stop(); since = 0; late = false; return false; }
      if (late) return false;
      if (!buf) { load(); since = since || performance.now(); if (!busy || performance.now() - since > LATE) { late = true; return false; } return true; }
      if (!s) start(to); if (Math.abs(vol - now) > .01) { g.gain.setTargetAtTime(gain * vol, c.currentTime, now ? .25 : .03); now = vol; } return true;
    } };
};
root.Reels = {
  map: Reel('music-map-795748.mp3', { gain: 1.18, from: .25, loop: [.25, 48.7809] }),
  temple: Reel('music-temple-f6dd22.mp3', { gain: 3.2, from: .25, loop: [13.375, 73.375] })   // 128 beats a minute, like every tune in a battle
};
})(globalThis);
