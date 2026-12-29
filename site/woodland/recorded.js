// Recorded music. A tune listed here is played from its file in place of the one made in code. If the file is missing or late, the tune made in code plays instead, and a late one is used the next time its tune comes round. The village file is only fetched once the title tune or the village needs it.
(function (root) {
'use strict';
const TAKES = { title: { file: 'music-title-m1-08186c.mp3', gain: 1, key: -2, gap: 1.2 }, village: { file: 'music-village-m2-2c5c02.mp3', gain: .9, key: -3, gap: 1.5 } }, LATE = 2500;
const S = root.Sound; if (!S || !S.tape || typeof fetch === 'undefined') return;
const made = S.music, bytes = {}; let now = '', at = 'title', turn = 0, tape = null, fell = '';
const get = id => bytes[id] || (bytes[id] = fetch(TAKES[id].file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }));
const reading = () => { const b = root.document && root.document.getElementById('book'); return !!b && !b.hidden; }; // a storybook keeps its own quiet tunes under the voice
const stop = fade => { turn++; if (tape) { tape.stop(fade); tape = null; } };
function play(id) {
  const me = ++turn, T = TAKES[id]; let buf = null, asked = false, bad = false, ran = 0;
  get(id).catch(() => { bad = true; delete bytes[id]; });
  const look = () => {
    if (me !== turn) return;
    if (S.awake()) { if (!ran) ran = Date.now(); if (!asked && !bad) { asked = true; get(id).then(b => S.read(b.slice(0))).then(b => { buf = b; }).catch(() => { bad = true; }); } if (buf) { if (id === 'title') get('village').catch(() => { delete bytes.village; }); const go = () => { if (me === turn) tape = S.tape(buf, T.gain, T.key, () => { if (me === turn) setTimeout(go, T.gap * 1000); }); }; go(); return; } }
    if (bad || ran && Date.now() - ran > LATE) { now = ''; fell = id; made.call(S, id); return; }
    setTimeout(look, 80);
  };
  look();
}
S.music = function (name, danger, th) {
  made.call(S, name, danger, th); const id = S._.state.track;
  if (!id && name) return; // no tune of that name: whatever is playing carries on
  if (id) at = id;
  if (id !== fell) fell = '';
  if (TAKES[id] && !fell && !reading()) { made.call(S, ''); if (id === now) return; if (now) stop(.9); now = id; play(id); }
  else if (now) { stop(.9); now = ''; }
};
root.Recorded = { get here() { return !!TAKES[at]; }, get playing() { return !!tape; } };
})(typeof window !== 'undefined' ? window : globalThis);
