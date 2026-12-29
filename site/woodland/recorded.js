// Recorded music. A tune listed here is played from its file in place of the one made in code. If the file is missing or late, the tune made in code plays instead, and a late one is used the next time its tune comes round. The village file is only fetched once the title tune or the village needs it.
// A whole tune takes 30 to 50 MB once unpacked, so it is unpacked eight seconds at a time, a little ahead of being heard, and each piece is let go as it ends.
(function (root) {
'use strict';
const TAKES = { title: { file: 'music-title-m1-08186c.mp3', gain: 1, key: -2, gap: 1.2 }, village: { file: 'music-village-m2-2c5c02.mp3', gain: .9, key: 0, gap: 1.5 } }, LATE = 2500, PIECE = 8, JOIN = .02, WARM = 10, TAIL = 3, EARLY = 1105; // an MP3 is made of small frames. Each piece starts WARM frames early, because a frame leans on those before it, and runs TAIL frames long. EARLY is the silence every MP3 decoder adds, in samples.
const S = root.Sound; if (!S || !S.deck || typeof fetch === 'undefined') return;
const made = S.music, given = S.set, files = {}; let now = '', at = 'title', turn = 0, deck = null, fell = '', allowed = true; const on = { music: true, volume: true };
const RATE = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000];
// Where each frame starts. Nothing, if this isn't a plain MP3: then it is unpacked whole.
function frames(buf) {
  const b = new Uint8Array(buf), l = []; let i = b[0] === 73 && b[1] === 68 && b[2] === 51 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, hz = 0;
  while (i + 4 < b.length && b[i] === 255 && (b[i + 1] & 254) === 250) { const r = RATE[b[i + 2] >> 4], h = HZ[b[i + 2] >> 2 & 3]; if (!r || !h || hz && h !== hz) return null; hz = h; l.push(i); i += Math.floor(144000 * r / h) + (b[i + 2] >> 1 & 1); }
  return l.length > 100 && b.length - i < 4096 ? { l: [...l, Math.min(i, b.length)], hz } : null;
}
const get = id => files[id] || (files[id] = fetch(TAKES[id].file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(buf => {
  const f = frames(buf); if (!f) return { buf, pieces: [{ a: 0, b: buf.byteLength, skip: 0, len: 0 }] };
  const { l, hz } = f, n = l.length - 1, one = 1152 / hz, step = Math.round(PIECE / one), pieces = []; // frame 0 only describes the file
  for (let s = 1; s < n;) { let e = s + step; if (n - e < step / 2) e = n; const w = Math.max(1, s - WARM), last = e === n; pieces.push({ a: l[w], b: l[Math.min(n, e + TAIL)], skip: (s - w) * one + EARLY / hz, len: (e - s) * one - (last ? EARLY / hz : 0) }); s = e; }
  return { buf, pieces };
}));
const reading = () => { const b = root.document && root.document.getElementById('book'); return !!b && !b.hidden; }; // a storybook keeps its own quiet tunes under the voice
const stop = fade => { turn++; if (deck) { deck.stop(fade); deck = null; } };
const unpack = (f, k) => { const p = f.pieces[k]; return S.read(f.buf.slice(p.a, p.b)).then(b => { if (p.len && b.duration < p.skip + p.len - .03) throw Error('short'); return b; }); };
function play(id) {
  const me = ++turn, T = TAKES[id]; let f = null, k = 0, next = null, asked = false, bad = false, ran = 0, due = 0;
  get(id).then(x => { f = x; }).catch(() => { bad = true; delete files[id]; });
  const ask = () => { asked = true; unpack(f, k).then(b => { next = b; }).catch(() => { bad = true; }); };
  const look = () => {
    if (me !== turn) return;
    if (bad || !deck && ran && !next && Date.now() - ran > LATE) { if (deck) { deck.stop(.9); deck = null; } turn++; now = ''; fell = id; made.call(S, id); return; }
    if (S.awake()) {
      if (!ran) ran = Date.now(); if (f && !asked && (!deck || due - deck.now < PIECE - 2)) ask();
      if (next && (deck || !S.busy())) {
        if (!deck) { deck = S.deck(T.gain, T.key); due = deck.from; for (const x in files) if (x !== id) delete files[x]; if (id === 'title') get('village').catch(() => { delete files.village; }); }
        const p = f.pieces[k], len = p.len || next.duration, last = k === f.pieces.length - 1; if (due < deck.now + .03) due = deck.now + .03; deck.put(next, due, p.skip, len, JOIN, !k, last); due += len; next = null; asked = false; if (last) { k = 0; due += T.gap; } else k++;
      }
    }
    setTimeout(look, deck ? 400 : 60);
  };
  look();
}
S.music = function (name, danger, th) {
  made.call(S, name, danger, th); const id = S._.state.track;
  if (!id && name) return; // no tune of that name: whatever is playing carries on
  if (id) at = id;
  if (id !== fell) fell = '';
  if (TAKES[id] && !fell && !reading()) { made.call(S, ''); if (id === now || !allowed) return; if (now) stop(.9); now = id; play(id); }
  else if (now) { stop(.9); now = ''; }
};
// With Music switched off nothing is fetched, unpacked or played.
S.set = function (o = {}) {
  const r = given.call(S, o), v = o.volume; if (o.music !== undefined) on.music = !!o.music; if (v && v.music !== undefined) on.volume = v.music > 0; const ok = on.music && on.volume; if (ok === allowed) return r; allowed = ok;
  if (!ok && now) { stop(.3); now = ''; } else if (ok && !S._.state.track && TAKES[at]) S.music(at); return r;
};
root.Recorded = { get here() { return !!TAKES[at]; }, get playing() { return !!deck; }, get pieces() { return deck ? deck.length : 0; } };
})(typeof window !== 'undefined' ? window : globalThis);
