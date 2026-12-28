// Journeys: three or four finished courses in a row with the same lights, a camp between them, and night at the end. Rules and words only; game.js rides and draws them.
(function (root) {
const LIST = [
  { id: 'dough', name: 'The Bread Run', zone: 0, item: 'a pot of bread dough, still rising', legs: ['dew', 'moth', 'bough'], lend: [['silk', 'thistle'], ['magnet', 'comet']],
    camps: ['The dough has doubled. Nobody at camp knows why.', 'It is pushing the lid off. Somebody sits on it while you eat.'], end: 'The whole village had toast. It is still rising.' },
  { id: 'kite', name: 'The Stray Kite', zone: 1, item: 'a kite with nobody on the end of it', legs: ['line', 'wind', 'glass'], lend: [['hook', 'comet'], ['silk', 'stone']],
    camps: ['It keeps pulling north. You have decided to trust it.', 'Someone in the next valley is calling a name. The kite answers.'], end: 'A small voice said thank you, and then told the kite off.' },
  { id: 'clock', name: 'The Backwards Clock', zone: 2, item: 'a clock that runs the wrong way', legs: ['belt', 'boom', 'storm'], lend: [['boots', 'stone'], ['comet', 'magnet']],
    camps: ['It says you have not set off yet.', 'It says you were late tomorrow.'], end: 'The clockmaker turned it over. It struck hello.' },
  { id: 'jar', name: 'The Lullaby Jar', zone: 3, item: 'a lullaby in a jar', legs: ['shore', 'chime', 'drift'], lend: [['thistle', 'silk'], ['stone', 'hook']],
    camps: ['You can hear it humming through the lid.', 'Everyone at camp has fallen asleep. You should go.'], end: 'They opened the jar at bedtime. Even Hollow lay down to listen.' },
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
root.Trips = { LIST, find, start, need, spare, night, arrive, offers, pack, stamps };
})(typeof window === 'undefined' ? globalThis : window);
