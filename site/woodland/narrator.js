// The narrator: recorded readings of a few lines that are told, not spoken by anybody.
// A reading starts when its words appear and stops when they are tapped away. With no recordings this file does nothing at all, and nobody sees a switch for it.
(function (root) {
'use strict';
// Filled in by add-voice.js, never by hand: which lines have a recording, and the file each one is in.
const FILES = {"C1":"narrator-C1-7d3171.mp3","C2":"narrator-C2-001a83.mp3","C3":"narrator-C3-8eb083.mp3","C4":"narrator-C4-7af150.mp3","S1":"narrator-S1-498ec3.mp3","S2":"narrator-S2-1e811c.mp3","E1":"narrator-E1-4d05ad.mp3","E2":"narrator-E2-dc4d03.mp3","E3":"narrator-E3-9e9c2d.mp3","E4":"narrator-E4-3f388e.mp3","E5":"narrator-E5-2231e7.mp3","E6":"narrator-E6-5f41f2.mp3","E7":"narrator-E7-26ccbe.mp3","E8":"narrator-E8-3c6ff9.mp3","E9":"narrator-E9-dedc52.mp3","G1":"narrator-G1-936632.mp3","G2":"narrator-G2-6cb5f4.mp3","G3":"narrator-G3-d7a34c.mp3","G4":"narrator-G4-6e8583.mp3","L1":"narrator-L1-09aac7.mp3"};
// The words must match the game's own exactly. test/narrator.test.js checks that they do.
const LINES = {
  C1: 'The bakery has walked out, and it has taken the baker.',
  C2: 'The houses are queuing for the ferry, very politely.',
  C3: 'An old engine is still trying to keep everybody warm.',
  C4: 'Below the market there is a table laid for a whole town.',
  S1: 'Supper. Alder stands in the doorway, holding a hat, and doesn’t come in.',
  S2: 'Everybody budges up.',
  E1: 'In spring the bakery gets up first. Then the forge, then the school, then everybody.',
  E2: 'The Crooked Kettle is already half a mile ahead, whistling.',
  E3: 'The halfway lamp is lit. Reedwater said it would be.',
  E4: 'Bidewell doesn’t come. But there’s somebody at every window, waving.',
  E5: 'The houses settle and go still. In spring the villagers set out instead, with the names in their pockets.',
  E6: 'They go by way of Cinder Orchard, to be impressed. It’s in writing.',
  E7: 'Bidewell sends a card. It says “We did tell you.” There’s soup with it.',
  E8: 'They go with the first swallow and come home with the first frost. The orchard keeps a light on.',
  E9: 'Bidewell minds the spare key. It has never lost a key.',
  G1: 'Old Brambleback walks to Nettlecombe and back each morning, to check. It is always there.',
  G2: 'The Starter makes breakfast for the whole green. Nobody has managed to finish it.',
  G3: 'The Barge Bell rings whenever somebody new comes up the road. It likes to be first.',
  G4: 'The Orchard Engine is keeping a row of seedlings warm. They’re all called Middle.',
  L1: 'The fourth face of the Hearthstone lights. The guest book lies open at a new page.'
};
const LATE = 2500, find = text => Object.keys(FILES).find(id => LINES[id] === text), any = Object.keys(FILES).length > 0;
let turn = 0, voice = null; const got = new Map();
const set = () => (root.Game && Game.save && Game.save.settings) || {}, on = () => set().narrator !== false, wanted = () => any && on() && !!set().sound;
function load(id) {
  if (!got.has(id)) { const p = fetch(FILES[id]).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => Sound.read(b)); p.catch(() => got.delete(id)); got.set(id, p); }
  return got.get(id);
}
root.Narrator = {
  LINES, FILES, any, on, has: text => !!find(text), get talking() { return !!voice; },
  // Fetch what is about to be read, and nothing else.
  ready(texts) { if (wanted()) for (const t of texts) { const id = find(t); if (id) load(id).catch(() => {}); } },
  // begun(seconds) is called when the voice starts. A reading that arrives too late is left out.
  tell(text, begun) {
    Narrator.hush(); const id = wanted() && find(text); if (!id) return; const me = turn, asked = Date.now();
    load(id).then(b => { got.delete(id); if (me !== turn || !wanted() || Date.now() - asked > LATE) return; const v = Sound.recite(b, () => { if (voice === v) voice = null; }); voice = v; if (v && begun) begun(v.len); }).catch(() => {});
  },
  hush() { turn++; if (voice) { const v = voice; voice = null; v.stop(); } },
  // after any change to the settings
  check() { if (!wanted()) Narrator.hush(); }
};
})(typeof window !== 'undefined' ? window : globalThis);
