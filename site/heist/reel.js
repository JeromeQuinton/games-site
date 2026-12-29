// Recorded music. A reel plays one file in place of a tune made in code. Ask it many times a second whether its tune is wanted:
// it answers true while it has the music, and false when the tune made in code should play (not wanted, missing, or late; a late one is used the next time its tune comes round).
// The file is fetched the first time it's wanted. from: where the music starts in the file. loop: [start, end] goes round for ever; without it the tune plays through and rests for "gap" seconds.
// back: after a break of up to this many seconds it carries on from where it was, and after a longer one it starts again. late: seconds of quiet allowed before the tune made in code takes over. friend: gives another reel to have ready while this one is wanted. foe: gives one to let go of when this one is made ready.
// Unpacked music is big (23 MB a minute), so two are held at most: title and calm, or calm and chase. One nobody has asked for in a minute goes, even with the sound off or the game put away.
// A file that can't be had is asked for again after half a minute, then a minute, and so on up to eight. Until it comes the tune made in code plays at once.
(function (root) {
const all = root.Recorded = { off: false, get playing() { return reels.some(r => r.on); } }, reels = [], IDLE = 60000;
root.Reel = function (file, { gain = 1, gap = 1, from = 0, loop = null, back = 0, late = 2.5, friend = null, foe = null } = {}) {
  let bytes = null, buf = null, bad = 0, retry = 0, shed = false, busy = false, gave = false, used = 0, ctx = null, s = null, g = null, again = 0, since = 0, t0 = 0, pos = from, left = -1e9, now = 0;
  const round = p => loop && p >= loop[1] ? loop[0] + (p - loop[0]) % (loop[1] - loop[0]) : p;
  const start = () => { const gone = ctx.currentTime - left; if (gone < .8) pos = round(pos + gone); /* its last notes are still fading: go along with them */ else if (gone > back) pos = from; const o = s = ctx.createBufferSource(); g = ctx.createGain(); g.gain.value = 0; o.buffer = buf; if (loop) { o.loop = true; [o.loopStart, o.loopEnd] = loop; } o.connect(g); o.start(0, pos); t0 = ctx.currentTime - pos; now = 0; o.onended = () => { if (s === o) { s = null; pos = from; again = ctx.currentTime + gap; } }; };
  const stop = () => { if (!s) return; const t = ctx.currentTime, o = s; s = null; o.onended = null; pos = round(t - t0); left = t; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1); try { o.stop(t + .8); } catch { /* already over */ } };
  const me = { get on() { return !!s; }, reset() { if (!s) { pos = from; left = -1e9; } }, get held() { return buf ? buf.length * buf.numberOfChannels * 4 : 0; }, letGo() { if (!s && performance.now() - used > 100) buf = null; },
    tidy() { if (!buf || performance.now() - used < IDLE) return; const o = s; stop(); buf = null; since = 0; shed = true; if (o) try { o.disconnect(); o.buffer = null; } catch { /* it goes when it ends */ } },
    ready(c) {
      used = performance.now(); const f = foe && foe(); if (f) f.letGo(); if (buf || busy || used < retry) return; busy = true;
      (bytes ? Promise.resolve(bytes) : fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })).then(b => { bytes = b; return c.decodeAudioData(b.slice(0)); }).then(b => { buf = b; bad = 0; busy = false; }).catch(() => { bytes = null; retry = performance.now() + Math.min(16, 2 ** bad++) * 30000; busy = false; });
    },
    want(c, to, yes, vol = 1) {
      if (c !== ctx) { const on = !!s; stop(); ctx = c; again = 0; left = on ? c.currentTime : -1e9; } // a fresh start of the sound picks the tune up where it was
      if (!yes || all.off) { stop(); again = since = 0; gave = false; return false; }
      me.ready(c); if (buf) { const f = friend && friend(); if (f) f.ready(c); } if (gave) return false;
      if (buf) { shed = false; if (!s && c.currentTime >= again) { start(); g.connect(to); } if (s && Math.abs(vol - now) > .01) { g.gain.setTargetAtTime(gain * vol, c.currentTime, now ? .25 : pos === from ? .003 : .03); now = vol; } return true; }
      since = since || performance.now(); if (bad || performance.now() - since > (shed ? 2.5 : late) * 1000) { gave = true; return false; } return true;
    } };
  reels.push(me); return me;
};
if (root.document) setInterval(() => reels.forEach(r => r.tidy()), 10000);
// The recordings. The web page only carries files named in full here.
root.ReelTitle = root.Reel('music-title-h1-3a0c3c.mp3', { gain: .92, friend: () => document.documentElement.dataset.place === 'hotel' && root.ReelCalm, foe: () => root.ReelChase });
root.ReelChase = root.Reel('music-hotel-chase-h4-92cc45.mp3', { gain: 1.6, from: .25, loop: [.25, 58.81056], back: 3, late: .4, friend: () => root.ReelCalm });
root.ReelCalm = root.Reel('music-hotel-calm-h4-3d147d.mp3', { gain: 1.04, from: .25, loop: [2.19069, 60.41119], back: Infinity, friend: () => root.ReelChase, foe: () => root.ReelTitle });
})(globalThis);
