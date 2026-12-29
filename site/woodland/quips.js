// What people say about the second ways to fight (styles.js) and the Guardian Trials (trials.js). Quiet moments only, each once, and nothing is won by it.
// The save keeps save.quips: one letter for each thing said, in any order. LETTERS says whose is whose; add new ones at the END.
(function (root) {
'use strict';
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// The first time a friend walks beside somebody's new way of fighting: [who notices, what they say], and the answer, which fits either.
const STYLES = {
  pole: { hero: 'sorrel', seen: { kit: 'Is somebody’s lamp missing a pole, Sorrel?', brass: 'That’s the pole off somebody’s lamp, that is.' }, say: ['I’ll put it back on the way home.', 'calm'] },
  skates: { hero: 'kit', seen: { sorrel: 'There isn’t any ice, Kit.', moss: 'You do need ice for those, as a rule.' }, say: ['I know. Don’t tell the skates.', 'happy'] },
  boots: { hero: 'moss', seen: { purl: 'Do your wellies keep the water out, Moss?', brass: 'Big boots, for a frog. Keep the water out, do they?' }, say: ['Out? No. They’re for keeping it in.', 'proud'] },
  fan: { hero: 'purl', seen: { kit: 'You went backwards again, Purl.', sorrel: 'Is that fan meant to blow you backwards?' }, say: ['Backwards is my favourite way to go.', 'proud'] },
  tacks: { hero: 'brass', seen: { nim: 'Two hammers, Brass. Both very small.', moss: 'Those are ever such little hammers.' }, say: ['The big one’s having a rest.', 'calm'] },
  book: { hero: 'nim', seen: { purl: 'You THREW a book, Nim.', kit: 'I thought nobody was allowed to throw books.' }, say: ['It’s overdue. It knows what it did.', 'cross'] }
};
// The guardians live at home now and do this for fun. They don't use words, so somebody tells us what they did. before: as the last one sits down and this one gets ready. won: you calmed it again. lost: it was too much today.
const GUARDS = {
  stag: { before: 'Old Brambleback wipes his feet, all four, and bows.', won: 'Old Brambleback lies down. He’s had a lovely time.', lost: 'Old Brambleback stands over you till you’re up. He’d like it known he isn’t worried.' },
  starter: { before: 'The Starter has had a second breakfast, specially.', won: 'The Starter goes flat, all at once, and burps.', lost: 'The Starter has risen two whole inches. It’s only proud.' },
  bell: { before: 'The Barge Bell clears its throat. This takes some time.', won: 'The Barge Bell hums one low note. It means “again”.', lost: 'The Barge Bell rings once, very softly, so as not to make a fuss.' },
  engine: { before: 'The Orchard Engine has taken all its socks off.', won: 'The Orchard Engine ticks, and ticks, and sighs. That was a good one.', lost: 'The Orchard Engine puffs warm air at you until you feel better.' },
  root: { before: 'The Wilder-Root puts down the letter it was holding. Carefully.', won: 'The Wilder-Root lets go of everybody, one at a time.', lost: 'The Wilder-Root helps you all up at once. It’s got the arms for it.' }
};
const WHEN = ['before', 'won', 'lost'], IDS = [...Object.keys(STYLES), ...Object.keys(GUARDS).flatMap(g => WHEN.map(w => g + ':' + w))], LETTERS = Object.fromEntries(IDS.map((id, i) => [id, String.fromCharCode(97 + i)])), ALL = Object.values(LETTERS).join('');
const has = (save, id) => typeof save.quips === 'string' && save.quips.includes(LETTERS[id]);
function tell(save, q) { const id = typeof q === 'string' ? q : q && q.id; if (!LETTERS[id] || has(save, id)) return false; save.quips = [...new Set([...(typeof save.quips === 'string' ? save.quips : ''), LETTERS[id]])].filter(c => ALL.includes(c)).join(''); return true; }
// Two of those present, about what one of them is really holding. using(hero) says which style that is, or null.
function next(save, here, using, rng = Math.random) {
  const l = []; for (const id in STYLES) { const s = STYLES[id]; if (has(save, id) || !here.includes(s.hero) || using(s.hero) !== id) continue; for (const who in s.seen) if (here.includes(who)) l.push({ id, pair: who + '+' + s.hero, lines: [[who, s.seen[who], 'surprised'], [s.hero, ...s.say]] }); }
  return l.length ? l[Math.floor(rng() * l.length)] : null;
}
const guard = (save, who, when) => { const id = who + ':' + when; return GUARDS[who] && LETTERS[id] && !has(save, id) ? { id, text: GUARDS[who][when] } : null; };
// In the breather after one guardian: how the next gets ready, or else how this one took it. One line, so nobody is kept waiting.
const breather = (save, done, then) => then && guard(save, then, 'before') || guard(save, done, 'won');
root.Quips = { STYLES, GUARDS, LETTERS, ALL, has, tell, next, guard, breather };
if (typeof module !== 'undefined') module.exports = root.Quips;
})(typeof window !== 'undefined' ? window : globalThis);
