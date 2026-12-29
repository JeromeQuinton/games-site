// Journeys: three or four finished courses in a row with the same lights, a camp between them, and night at the end. Rules and words only; game.js rides and draws them.
(function (root) {
const LIST = [
  { id: 'dough', name: 'The Bread Run', zone: 0, item: 'a pot of bread dough, still rising', legs: ['dew', 'moth', 'bough'], lend: [['silk', 'thistle'], ['magnet', 'comet']],
    camps: ['The dough has doubled. Nobody at camp knows why.', 'It is pushing the lid off. Somebody sits on it while you eat.'], end: 'The whole village had toast. It is still rising.',
    stops: [{ who: 'The Bell Keeper', ask: 'I have rung for breakfast. Do hurry.' }, { leg: 'light', who: 'Marnie', ask: 'I am allowed to stay up if there is baking.', end: 'Marnie had the crust in bed. The dough had the pillow.' }] },
  { id: 'kite', name: 'The Stray Kite', zone: 1, item: 'a kite with nobody on the end of it', legs: ['line', 'wind', 'glass'], lend: [['hook', 'comet'], ['silk', 'stone']],
    camps: ['It keeps pulling north. You have decided to trust it.', 'Someone in the next valley is calling a name. The kite answers.'], end: 'A small voice said thank you, and then told the kite off.',
    stops: [{ who: 'A small voice', ask: 'It is mine. It is not allowed out this late.' }, { leg: 'star', who: 'The Night Clerk', ask: 'I can see it from here. I think it is waving.', end: 'It has been higher than the telescope can see. It will not say what is there.' }] },
  { id: 'clock', name: 'The Backwards Clock', zone: 2, item: 'a clock that runs the wrong way', legs: ['belt', 'boom', 'storm'], lend: [['boots', 'stone'], ['comet', 'magnet']],
    camps: ['It says you have not set off yet.', 'It says you were late tomorrow.'], end: 'The clockmaker turned it over. It struck hello.',
    stops: [{ who: 'The clockmaker', ask: 'Bring it round the back. I mean the front.' }, { leg: 'plate', who: 'Gaffer Tull', ask: 'Hang it on my stairs. It can argue with the others.', end: 'Gaffer Tull hung it by the top step. Now the shift ends before it starts.', hard: 1 }] },
  { id: 'jar', name: 'The Lullaby Jar', zone: 3, item: 'a lullaby in a jar', legs: ['shore', 'chime', 'drift'], lend: [['thistle', 'silk'], ['stone', 'hook']],
    camps: ['You can hear it humming through the lid.', 'Everyone at camp has fallen asleep. You should go.'], end: 'They opened the jar at bedtime. Even Hollow lay down to listen.',
    stops: [{ who: 'Miss Amberley', ask: 'My pupils say they are too old for bedtime.' }, { leg: 'pale', who: 'Nurse Sorrel', ask: 'Nobody here has slept. Open it slowly, please.', end: 'Nurse Sorrel meant to hear it to the end. Four notes, and out went the lamp.', hard: 1 }] },
  { id: 'letter', name: 'The First Letter', zone: 3, item: 'the oldest letter in the satchel', legs: ['fork', 'star', 'thrum', 'hollow'], lend: [['silk', 'comet'], ['hook', 'boots'], ['magnet', 'thistle']],
    camps: ['It is the same hand as on the old lamp posts. The stamp is a leaf.', 'The ink glows a little when you run.', 'It is addressed to whoever is still awake.'], last: true, end: '' }
];
const find = id => LIST.find(t => t.id === id), start = (id, gear) => ({ id, leg: 0, lights: 3, sum: 0, slips: 0, each: [], gear });
const need = t => t.legs.length * 5 - 1, spare = t => t.legs.length, night = t => t.legs.length - 1;
// A road is finished. Lights in hand are counted and carried on, and an empty hand is given one at camp.
const arrive = (q, S) => { q.sum += S.lights; q.each.push(S.lights); q.slips += S.falls + S.hits; q.lights = Math.max(1, S.lights); q.leg++; return q.leg >= find(q.id).legs.length; };
// What a camp offers for the next road only: two more lights, or one of two things to wear.
const offers = (q, own) => ['lights'].concat(find(q.id).lend[q.leg - 1].filter(g => g !== own));
const pack = (q, pick, own) => { if (pick === 'lights') { q.lights += 2; q.gear = own; } else q.gear = pick; return q; };
const stamps = q => { const t = find(q.id); return [true, q.sum >= need(t), q.slips <= spare(t)]; };
// Two places to stop. on() is the journey with the chosen last road in it. Endings seen sit in two spare bits of the journey's stamps: 8 the first, 16 the other.
const on = (t, stop) => stop && t.stops ? Object.assign({}, t, { legs: t.legs.slice(0, -1).concat(t.stops[1].leg), end: t.stops[1].end }) : t;
const seen = bits => (bits & 1 && !(bits & 24) ? bits | 8 : bits) & 24, saw = (bits, ends, stop) => bits | ends | (stop ? 16 : 8); // `ends` is what had been seen before setting off
const mend = s => { for (const t of LIST) if (t.stops && s.trips[t.id] & 1) s.trips[t.id] |= seen(s.trips[t.id]); };
const PAY = 40;
root.Trips = { on, seen, saw, mend, PAY, LIST, find, start, need, spare, night, arrive, offers, pack, stamps };
})(typeof window === 'undefined' ? globalThis : window);
