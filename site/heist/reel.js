// Recorded music. A reel plays one file in place of a tune made in code. Ask it many times a second whether its tune is wanted:
// it answers true while it has the music, and false when the tune made in code should play (not wanted, missing, or late; a late one is used the next time its tune comes round).
// The file is fetched the first time it's wanted. from: where the music starts in the file. loop: [start, end] goes round for ever; without it the tune plays through and rests for "gap" seconds.
// back: after a break of up to this many seconds it carries on from where it was, and after a longer one it starts again. late: seconds of quiet allowed before the tune made in code takes over. friend: gives another reel to have ready while this one is wanted.
// want(c, to, yes, vol, rate): rate is the speed, 1 to 1.3. It may change at any time, and the tune gets there in about .15 seconds.
// Unpacked music is big (23 MB a minute), so a file is unpacked PIECE seconds at a time, and what comes next is always planned at least LEAD seconds ahead: a page held up for that long goes on playing.
// A tune that is only ready keeps its first piece and the place it left off. One nobody has asked for in a minute keeps nothing, even with the sound off or the game put away. The files themselves are small: the last KEEP asked for are kept.
// A file that can't be cut up is unpacked whole. One that can't be had is asked for again after half a minute, then a minute, and so on up to eight. Until it comes the tune made in code plays at once.
(function (root) {
const PIECE = 8, LEAD = 5, NEAR = 2.5, JOIN = .01, WARM = 10, TAIL = 3, KEEP = 6, IDLE = 60000, FADE = .8, BLOCK = 128; // NEAR: what a tune at rest keeps from where it left off. JOIN: two pieces overlap by this much, both at the same place in the music. A browser changes speed only every BLOCK samples.
const KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000], gcd = (a, b) => b ? gcd(b, a % b) : a, clock = () => performance.now();
const all = root.Recorded = { off: false, whole: false, get playing() { return reels.some(r => r.on); } }, reels = []; // whole: this browser gave a piece back at a wrong length, so nothing is cut up any more
// Where each frame of an MP3 starts. l[0] is the first with music in it, and the first "early" samples of that are the silence an encoder adds. Nothing, if this isn't a plain MP3.
function frames(b) {
  const l = []; let i = b[0] === 73 && b[1] === 68 && b[2] === 51 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, hz = 0, early = 0;
  while (i + 4 < b.length && b[i] === 255 && (b[i + 1] & 254) === 250) {
    const r = KBPS[b[i + 2] >> 4], h = HZ[b[i + 2] >> 2 & 3]; if (!r || !h || hz && h !== hz) return null; const x = i + (b[i + 3] >> 6 === 3 ? 21 : 36), tag = !hz && /^(Xing|Info)$/.test(String.fromCharCode(...b.subarray(x, x + 4))); hz = h;
    if (tag) { const f = b[x + 7], y = x + 8 + (f & 1) * 4 + (f & 2) * 2 + (f & 4 ? 100 : 0) + (f & 8 ? 4 : 0) + 21; early = (b[y] << 4 | b[y + 1] >> 4) + 529; } else l.push(i); // a first frame that only describes the file
    i += Math.floor(144000 * r / h) + (b[i + 2] >> 1 & 1);
  }
  return l.length > 100 && b.length - i < 4096 ? { l: [...l, Math.min(i, b.length)], hz, early, n: l.length } : null;
}
root.Reel = function (file, { gain = 1, gap = 1, from = 0, loop = null, back = 0, late = 2.5, friend = null } = {}) {
  // Places in the music (q) are counted in unpacked samples, R a second. Times (T) and the way gone since the start (u) are in the sound clock's samples, C a second. k is R / C, nearly always 1.
  let bytes = null, cut = null, pieces = [], busy = false, bad = 0, retry = 0, used = 0, R = 0, C = 0, k = 1, FROM = 0, A = 0, Z = 0;
  let ctx = null, g = null, on = false, line = [], segs = [], end = null, rate = 1, pos = null, left = -1e9, again = 0, since = 0, now = 0, shed = false, gave = false;
  // the way gone by a time, and the other way about: straight stretches, each at one speed
  const way = T => { const L = line.findLast(l => l.T <= T) || line[0]; return L.u + (T - L.T) * L.r; }, when = u => { const L = line.findLast(l => l.u <= u) || line[0]; return L.T + (u - L.u) / L.r; };
  const place = u => { const s = segs.find(s => u < s.u1); return s ? s.q0 + (u - s.u0) * k : end.q ?? FROM; };
  const here = () => place(way(Math.max(ctx.currentTime * C, line[0].T)));
  const find = q => pieces.reduce((a, p) => p.lo <= q && q < p.hi && (!a || p.hi > a.hi) ? p : a, null), after = q => q < Z ? q : loop ? A : null;
  const set = r => { R = r; FROM = Math.round(from * R); A = loop ? Math.round(loop[0] * R) : 0; Z = loop ? A + Math.round((loop[1] - loop[0]) * R) : Infinity; if (cut) Z = Math.min(Z, Math.floor((cut.n * 1152 - cut.early) * R / cut.hz)); };
  const tune = c => { const r = c.sampleRate; if (r === R || c.startRendering && pieces.some(p => p.whole)) return; if (R) { if (pos !== null) pos = Math.round(pos * r / R); pieces = []; } set(r); };
  // Unpack from q on. A frame leans on the ones before it, so a piece starts WARM frames early. It starts only where a frame begins on the same fraction of a sample as every other piece's (every fifth at 44,100), or the joins would be up to half a sample out.
  function ask(c, q) {
    if (busy || !bytes) return; busy = true; const r = R, one = cut && 1152 * R / cut.hz, whole = !cut || all.whole || !!c.startRendering; let data, p, len; // a tape is made in one go, with no time to unpack
    if (whole) { data = bytes.slice(0); p = { o: 0, lo: 0, whole: true }; }
    else {
      const step = cut.hz / gcd(cut.hz, 1152 * R), f = Math.max(0, Math.floor((q / R * cut.hz + cut.early) / 1152)); let w = Math.max(0, f - WARM); w -= w % step; const o = Math.round((w * 1152 - cut.early) * R / cut.hz), lo = w ? o + Math.ceil(WARM * one) : Math.max(0, o);
      let hi = q + PIECE * R; if (Z - hi < 2 * R) hi = Z; const e = Math.min(cut.n, Math.ceil((hi - o) / one) + w + TAIL); data = bytes.slice(cut.l[w], cut.l[e]); len = (e - w) * one; p = { o, lo: Math.min(lo, q), hi };
    }
    c.decodeAudioData(data).then(b => {
      busy = false; if (b.sampleRate !== r || r !== R) return; const short = whole ? 0 : len - b.length;
      if (whole) { p.hi = b.length; if (!loop || Z > p.hi) Z = p.hi; if (!c.startRendering) for (const o of reels) if (o !== me) o.yield(); } // a few of these are all a phone can hold
      else if (Math.abs(short) > 2400 || Math.abs(short - (all.trim ??= short)) > 48) { all.whole = true; return; } // a browser may trim every piece alike, but not one more than another
      p.buf = b; pieces.push(p); bad = 0; if (on) feed();
    }).catch(() => { busy = false; if (c.state === 'closed') return; if (!whole) { cut = null; return; } bytes = null; retry = clock() + Math.min(16, 2 ** bad++) * 30000; });
  }
  // Play a stretch of a piece. u0 to u1 is the way it covers, and both ends overlap the next by the length of a join.
  function cue(p) {
    const q0 = end.q, q1 = Math.min(p.hi, Z), u0 = end.u, u1 = u0 + (q1 - q0) / k, o = ctx.createBufferSource(), v = ctx.createGain(), t = when(u0), pace = (line.findLast(l => l.T <= t + .001) || line[0]).r, T0 = pace === 1 ? Math.round(t) : Math.ceil(t - .001), at = pace === 1 ? q0 : q0 + (T0 - t) * pace * k;
    const s = { p, q0, q1, u0, u1, T0, o, v, in: end.x, x: Math.max(1, Math.min(JOIN * C, Math.floor((p.buf.length - (q1 - p.o)) / k))) };
    o.buffer = p.buf; o.connect(v); v.connect(g); o.playbackRate.setValueAtTime(pace, 0); for (const l of line) if (l.T > T0) o.playbackRate.setValueAtTime(l.r, (l.T - BLOCK / 2) / C);
    if (s.in) { v.gain.value = 0; v.gain.setValueAtTime(0, T0 / C); v.gain.linearRampToValueAtTime(1, (T0 + s.in) / C); }
    // Browsers begin only on a whole sample, so at a quicker speed it begins, unheard, up to 32 samples early, where the place comes nearest to one.
    let j = 0; if (s.in && pace !== 1) { const miss = i => { const f = at - i * pace * k; return Math.abs(f - Math.round(f)); }; for (let i = 1; i <= 32; i++) if (miss(i) < miss(j) - .001) j = i; }
    o.start((T0 - j) / C, Math.max(0, Math.round(at - j * pace * k - p.o)) / R); over(s); segs.push(s); end = { u: u1, q: after(q1), x: s.x };
  }
  function over(s) { const T = when(s.u1); s.v.gain.setValueAtTime(1, T / C); s.v.gain.linearRampToValueAtTime(0, (T + s.x) / C); s.T1 = T + s.x; s.o.stop((s.T1 + 1) / C); }
  const kill = s => { try { s.o.stop(); s.o.disconnect(); s.v.disconnect(); } catch { /* already over */ } };
  // Plan what comes next, and ask for what isn't unpacked yet.
  function feed(fresh) {
    const T = ctx.currentTime * C; segs = segs.filter(s => s.T1 > T); while (line.length > 1 && line[1].T < T - C) line.shift();
    while (end.q !== null) {
      const t = when(end.u), p = find(end.q); if (t - T > LEAD * C) break; if (!p) { ask(ctx, end.q); break; }
      if (!fresh && t < T + .002 * C) { line = [{ T: Math.ceil(T + .01 * C), u: end.u, r: rate }]; end.x = Math.round(JOIN * C); } // it ran dry, so it goes on from where it stopped
      cue(p);
    }
    keep();
  }
  // Let go of what isn't needed: all but the first piece, what is being played or is next, and the place it left off.
  function keep() {
    const need = new Set([find(FROM), ...segs.map(s => s.p)]); if (on) { if (end.q !== null) need.add(find(end.q)); } else if (pos !== null) { const p = find(pos); need.add(p); if (p && p.hi - pos < NEAR * R) need.add(find(after(p.hi) ?? FROM)); }
    pieces = pieces.filter(p => need.has(p));
  }
  function start(to) {
    const gone = ctx.currentTime - left, was = gone < FADE && segs.length ? segs : null; if (gone >= FADE && gone > back) pos = null;
    if (!find(pos ?? FROM)) return ask(ctx, pos ?? FROM);
    for (const wait of [.004, .012, .03]) { // it has to be asked for before the sound clock gets there, or the joins would be out
      const T = Math.ceil((ctx.currentTime + wait) * C), L = was && line, S = segs, E = end; let q = pos ?? FROM; if (was) { q = Math.round(place(way(T))); if (!find(q)) { ask(ctx, q); return; } } // its last notes are still fading: go along with them
      g = ctx.createGain(); g.gain.value = 0; line = [{ T, u: 0, r: rate }]; since = 0; segs = []; end = { u: 0, q, x: 0 }; now = 0; on = true; pos = q === FROM ? null : q; feed(true); g.connect(to);
      if (ctx.currentTime * C < T || wait === .03) return; segs.forEach(kill); if (was) { line = L; segs = S; end = E; }
    }
  }
  function stop() {
    if (!on) return; const t = ctx.currentTime, T = t * C, q = Math.round(here()); on = false; pos = q === FROM ? null : q; left = t; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1);
    segs = segs.filter(s => { if (s.T0 > T + FADE * C) { kill(s); return false; } if (s.T1 > T + FADE * C) try { s.o.stop(t + FADE); } catch { /* already over */ } return true; });
  }
  // A new speed, in small steps that fall just where the browser looks at it, so that the way gone is known to the sample. What hasn't begun is planned again.
  function hurry(r) {
    const B = Math.ceil((ctx.currentTime + .02) * C / BLOCK) * BLOCK, n = Math.round(.15 * C / BLOCK), a = (line.findLast(l => l.T <= B) || line[0]).r, u = way(B); line = line.filter(l => l.T < B); rate = r; let w = u;
    for (let i = 0; i < n; i++) { let v = a + (r - a) * (i + 1) / n; if (r === 1 && i === n - 2) v = (Math.round(w + v * BLOCK) - w) / BLOCK; /* back at its own speed it is on a whole sample again */ line.push({ T: B + i * BLOCK, u: w, r: v }); w += v * BLOCK; }
    const i = segs.findIndex(s => s.T0 >= B); if (i >= 0) { const s = segs[i]; end = { u: s.u0, q: s.q0, x: s.in }; segs.splice(i).forEach(kill); }
    for (const s of segs) { if (s.u1 <= u) continue; s.v.gain.cancelScheduledValues((s.T0 + s.in + 1) / C); s.o.playbackRate.cancelScheduledValues((B - BLOCK / 2) / C); for (const l of line) if (l.T >= B) s.o.playbackRate.setValueAtTime(l.r, (l.T - BLOCK / 2) / C); over(s); }
    feed();
  }
  const letGo = () => { stop(); segs.forEach(kill); segs = []; pieces = []; };
  const me = { get on() { return on; }, get at() { return on ? here() / R : (pos ?? FROM) / (R || 1); }, get ahead() { return on ? when(end.u) / C - ctx.currentTime : 0; }, get packed() { return bytes ? bytes.byteLength : 0; }, get used() { return used; },
    get held() { return [...new Set([...pieces, ...segs.map(s => s.p)])].reduce((n, p) => n + p.buf.length * p.buf.numberOfChannels * 4, 0); },
    reset() { if (!on) { pos = null; left = -1e9; } }, drop() { letGo(); bytes = cut = null; }, yield() { if (!on && clock() - used > 1000 && pieces.some(p => p.whole)) pieces = []; },
    tidy() { if (!pieces.length || clock() - used < IDLE) return; letGo(); since = 0; shed = true; },
    ready(c) {
      used = clock(); tune(c); if (busy || used < retry) return;
      if (bytes) { if (on) return; const q = pos === null || ctx && ctx === c && c.currentTime - left > Math.max(back, FADE) ? (pos = null, FROM) : pos, p = find(q); keep(); if (!find(FROM)) return ask(c, FROM); if (!p) return ask(c, q); const n = after(p.hi); if (p.hi - q < NEAR * R && n !== null && !find(n)) ask(c, n); return; }
      busy = true; fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => {
        bytes = b; cut = frames(new Uint8Array(b)); set(R); busy = false; const old = reels.filter(r => r.packed && !r.on && clock() - r.used > 1000).sort((a, b) => a.used - b.used); let n = reels.filter(r => r.packed).length; while (!c.startRendering && n-- > KEEP && old.length) old.shift().drop(); ask(c, FROM);
      }).catch(() => { bytes = null; retry = clock() + Math.min(16, 2 ** bad++) * 30000; busy = false; });
    },
    want(c, to, yes, vol = 1, speed = 1) {
      if (c !== ctx) { const was = on; stop(); segs = []; ctx = c; again = 0; left = was ? c.currentTime : -1e9; } // a fresh start of the sound picks the tune up where it was
      if (!yes || all.off) { stop(); again = since = 0; gave = false; return false; }
      me.ready(c); C = c.sampleRate; k = R / C; speed = Math.min(1.3, Math.max(1, speed)); if (pieces.length) { const f = friend && friend(); if (f) f.ready(c); } if (gave) return false;
      if (on) {
        const dry = () => c.currentTime * C - when(end.u); if (end.q === null && dry() >= 0) { on = false; again = when(end.u) / C + gap; pos = null; left = -1e9; } else { feed(); if (dry() <= 0) since = 0; else { since = since || clock(); if (bad || clock() - since > 2500) { stop(); gave = true; return false; } } }
      }
      if (!on && !(again > c.currentTime)) { rate = speed; start(to); }
      if (on) { shed = false; if (Math.abs(speed - rate) > .004) hurry(speed); if (Math.abs(vol - now) > .01) { g.gain.setTargetAtTime(gain * vol, now ? c.currentTime : line[0].T / C, now ? .25 : pos === null ? .003 : .03); now = vol; } return true; }
      if (again > c.currentTime) return true;
      since = since || clock(); if (bad || clock() - since > (shed ? 2.5 : late) * 1000) { gave = true; return false; } return true;
    } };
  reels.push(me); return me;
};
if (root.document) setInterval(() => reels.forEach(r => r.tidy()), 10000);
// The recordings, and where each is heard: a song's calm tune and its chase, with the key each is in, so that effects fit. The web page only carries files named in full here.
// hurry: with no recording for a chase, the calm one plays a little louder, speeds up and climbs this many semitones. also: another song this one can turn into at any moment.
const R = root.Reel, calm = { back: Infinity, late: .8 }, chase = { back: 3, late: .4 };
root.ReelTitle = R('music-title-h1-3a0c3c.mp3', { gain: .92 });
root.ReelChase = R('music-hotel-chase-h4-92cc45.mp3', { gain: 1.6, from: .25, loop: [.25, 58.81056], ...chase });
root.ReelCalm = R('music-hotel-calm-h4-3d147d.mp3', { gain: 1.04, from: .25, loop: [2.19069, 60.41119], ...calm });
root.Tunes = {
  title: { calm: { reel: root.ReelTitle, key: 60, minor: true } },
  hotel: { calm: { reel: root.ReelCalm, key: 57, minor: true }, chase: { reel: root.ReelChase, key: 55, minor: true } },
  den: { calm: { reel: R('music-hideout-h2-4ab12d.mp3', { gain: 1.19, from: .25, loop: [14.94058, 88.99192], ...calm }), key: 53 } }, // the hideout
  away: { chase: { reel: R('music-getaway-h3-5afbc0.mp3', { gain: 1.38, from: .25, loop: [.35, 55.58156], ...chase }), key: 60 } }, // the getaway
  museum: {
    calm: { reel: R('music-museum-calm-h5-ead702.mp3', { gain: 1.1, from: .25, loop: [.35, 57.95], ...calm }), key: 53, minor: true },
    chase: { reel: R('music-museum-chase-h5-9b635c.mp3', { gain: 1.45, from: .25, loop: [.35, 61.16017], ...chase }), key: 53, minor: true }
  },
  factory: {
    calm: { reel: R('music-factory-calm-h6-142564.mp3', { gain: 1.12, from: .25, loop: [.35, 65.08723], ...calm }), key: 60 },
    chase: { reel: R('music-factory-chase-h6-a970f7.mp3', { gain: 1.44, from: .25, loop: [.35, 53.61077], ...chase }), key: 60 }
  },
  ship: {
    calm: { reel: R('music-ship-calm-h7-d08416.mp3', { gain: 1.33, from: .25, loop: [.35, 66.19308], ...calm }), key: 55, minor: true },
    chase: { reel: R('music-ship-chase-h7-c39d62.mp3', { gain: 1.32, from: .25, loop: [.35, 78.30229], ...chase }), key: 55, minor: true }
  },
  palace: {
    calm: { reel: R('music-palace-calm-h9-80b7a7.mp3', { gain: 1.18, from: .25, loop: [7.2, 86.72835], ...calm }), key: 51 },
    chase: { reel: R('music-palace-chase-h9-b01ec5.mp3', { gain: 1.47, from: .25, loop: [.35, 70.6194], ...chase }), key: 51 }
  },
  library: {
    calm: { reel: R('music-library-calm-h12-546a92.mp3', { gain: 1.72, from: .25, loop: [14.79431, 81.01181], ...calm }), key: 60 },
    chase: { reel: R('music-library-chase-h12-805ce4.mp3', { gain: 1.55, from: .25, loop: [.35, 64.20488], ...chase }), key: 55 }
  },
  wedding: {
    calm: { reel: R('music-wedding-calm-h10-b7a48f.mp3', { gain: 1.23, from: .25, loop: [.35, 71.25794], ...calm }), key: 51 },
    chase: { reel: R('music-wedding-chase-h10-3320ba.mp3', { gain: 1.58, from: .25, loop: [.35, 51.5471], ...chase }), key: 51 }
  },
  weddingout: { chase: { reel: R('music-wedding-tipsy-chase-h10-da63b2.mp3', { gain: 1.3, from: .25, loop: [.35, 51.54419], ...chase }), key: 51 } }, // after the party: calm has no recording yet
  weddingwaltz: { calm: { reel: R('music-waltz-slow-h11-a3245c.mp3', { gain: .94, from: .25, loop: [16.94, 82.38835], ...calm }), key: 58 }, hurry: 2, also: 'weddingwhirl' },
  weddingwhirl: { calm: { reel: R('music-waltz-fast-h11-dc9f98.mp3', { gain: 1.19, from: .25, loop: [.35, 58.45796], ...calm }), key: 58 }, hurry: 2, also: 'weddingwaltz' },
  pinball: { calm: { reel: R('music-pinball-h13-ee5291.mp3', { gain: 1.05, from: .25, loop: [.35, 45.44606], ...calm }), key: 60 }, hurry: 3 },
  puppies: { calm: { reel: R('music-puppies-h14-43d73d.mp3', { gain: 1.03, from: .25, loop: [.35, 46.4271], ...calm }), key: 53 }, hurry: 3 },
  party: { calm: { reel: R('music-party-h15-38f1ad.mp3', { gain: 1.24, from: .25, loop: [.35, 57.63363], ...calm }), key: 58 }, hurry: 3 },
  giant: { calm: { reel: R('music-giant-h16-f5b02a.mp3', { gain: 1.19, from: .25, loop: [.35, 46.20071], ...calm }), key: 60 }, hurry: 3 },
  ice: { calm: { reel: R('music-ice-h17-d4a727.mp3', { gain: 1.14, from: .25, loop: [.35, 54.26673], ...calm }), key: 53 }, hurry: 3 },
  contest: { calm: { reel: R('music-contest-h18-7cd186.mp3', { gain: 1, from: .25, loop: [.35, 50.51381], ...calm }), key: 58 }, hurry: 3 }
};
})(globalThis);
