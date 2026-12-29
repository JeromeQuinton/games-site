// Recorded music. A reel plays one file in place of a tune made in code. Ask it many times a second whether its tune is wanted:
// it answers true while it has the music, and false when the tune made in code should play (not wanted, missing, or late; a late one is used the next time its tune comes round).
// The file is fetched the first time it's wanted. from: where the music starts in the file. loop: [start, end] goes round for ever; without it the tune plays through and rests for "gap" seconds.
// keep: after a break it carries on from where it was. late: seconds of quiet allowed before the tune made in code takes over. friend: gives another reel to have ready while this one plays.
(function (root) {
const all = root.Recorded = { off: false, get playing() { return reels.some(r => r.on); } }, reels = [], IDLE = 60000;
root.Reel = function (file, { gain = 1, gap = 1, from = 0, loop = null, keep = false, late = 2.5, friend = null } = {}) {
  let bytes = null, buf = null, bad = false, busy = false, gave = false, used = 0, ctx = null, s = null, g = null, again = 0, since = 0, t0 = 0, pos = from, now = 0;
  const start = () => { const o = s = ctx.createBufferSource(); g = ctx.createGain(); g.gain.value = 0; o.buffer = buf; if (loop) { o.loop = true; [o.loopStart, o.loopEnd] = loop; } o.connect(g); o.start(0, pos); t0 = ctx.currentTime - pos; now = 0; o.onended = () => { if (s === o) { s = null; pos = from; again = ctx.currentTime + gap; } }; };
  const stop = () => { if (!s) return; const t = ctx.currentTime, o = s; s = null; o.onended = null; let p = t - t0; if (loop && p >= loop[1]) p = loop[0] + (p - loop[0]) % (loop[1] - loop[0]); pos = keep ? p : from; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1); try { o.stop(t + .8); } catch { /* already over */ } };
  const me = { get on() { return !!s; }, reset() { if (!s) pos = from; },
    ready(c) {
      used = performance.now(); if (buf || busy || bad) return; busy = true;
      (bytes ? Promise.resolve(bytes) : fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })).then(b => { bytes = b; return c.decodeAudioData(b.slice(0)); }).then(b => { buf = b; busy = false; }).catch(() => { bad = true; busy = false; });
    },
    want(c, to, yes, vol = 1) {
      if (c !== ctx) { s = null; ctx = c; again = 0; }
      if (!yes || all.off || bad) { stop(); again = since = 0; gave = false; if (buf && performance.now() - used > IDLE) buf = null; return false; } // unpacked music is big, so it isn't held for long
      me.ready(c); if (gave) return false;
      if (buf) { const f = friend && friend(); if (f) f.ready(c); if (!s && c.currentTime >= again) { start(); g.connect(to); } if (s && Math.abs(vol - now) > .01) { g.gain.setTargetAtTime(gain * vol, c.currentTime, now ? .25 : .03); now = vol; } return true; }
      since = since || performance.now(); if (performance.now() - since > late * 1000) { gave = true; return false; } return true;
    } };
  reels.push(me); return me;
};
// The recordings. The web page only carries files named in full here.
root.ReelTitle = root.Reel('music-title-h1-3a0c3c.mp3', { gain: .92, friend: () => document.documentElement.dataset.place === 'hotel' && root.ReelCalm });
root.ReelChase = root.Reel('music-hotel-chase-h4-92cc45.mp3', { gain: 1.6, from: .25, loop: [.25, 58.81056], late: .4 });
root.ReelCalm = root.Reel('music-hotel-calm-h4-3d147d.mp3', { gain: 1.04, from: .25, loop: [2.19069, 60.41119], keep: true, friend: () => root.ReelChase });
})(globalThis);
