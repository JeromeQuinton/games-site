// The last walk: Kindlewick some months later, the way you chose. Nothing to fight. Words come from Content.epilogue in tales.js.
(function (root) {
'use strict';
const C = root.Content, NAMES = { sorrel: 'Sorrel', kit: 'Kit', moss: 'Moss', purl: 'Purl', brass: 'Brass', nim: 'Nim', alder: 'Alder', miller: 'Miller', baker: 'Baker', ferrywoman: 'Ferrywoman', stag: 'Old Brambleback', apprentice: 'Apprentice', astronomer: 'Astronomer', passenger: 'Mr Tuft', worker: 'Night shift', spirit: 'Somebody small', owlet: 'Owlet' };
const WAYS = {
  travel: { name: 'Spring, on the road', theme: 'canopy', text: 'Keep up with the houses', end: 'Sit down where the houses stop', walk: true },
  anchor: { name: 'Summer, at home', theme: 'butterbank', text: 'Walk through the village', end: 'Sit down at the long table' },
  seasons: { name: 'Autumn, going home', theme: 'orchard', text: 'Walk home before the frost', end: 'Sit down by the fire', walk: 'half' },
};
const rank = id => id === 'alder' ? 0 : C.heroes[id] ? 1 : 2;
function build() {
  const save = root.Game ? root.Game.save : { flags: {}, party: [] }, way = WAYS[save.flags.home] ? save.flags.home : 'anchor', V = WAYS[way], w = 46, h = 19, M = Array.from({ length: h }, () => Array(w).fill('T')), marks = {}, at = [];
  const road = x => Math.round(9 + 1.7 * Math.sin(x / 6)), put = (c, x, y, m) => { marks[c] = m; M[y][x] = c; };
  for (let x = 3; x < w - 3; x++) { const y = road(x), wide = x > w - 13 ? 5 : 4; for (let j = y - wide - 1; j <= y + wide; j++) if (j > 1 && j < h - 2) M[j][x] = '.'; for (const j of [y, y + 1]) M[j][x] = 'p'; }
  put('@', 5, road(5), { start: true });
  // houses behind the road; in the travelling endings some of them are on it
  const homes = ['bakery', 'forge', 'school', 'inn', 'garden', 'archive'].map(id => id === 'school' && save.flags.mill === 'divert' ? 'bathhouse' : id);
  homes.forEach((id, i) => { const x = 8 + i * 6, y = Math.max(4, road(x) - 2), walks = V.walk === true || V.walk && i % 2 === 0; put('abcdef'[i], x, y, { house: id, walk: walks ? .55 + (i % 3) * .12 : 0 }); });
  const lines = ((C.epilogue || {})[way] || []).filter(l => C.has(save.flags, l[3])).slice(0, 9);
  lines.forEach(([who, text, mood], i) => { const x = 9 + Math.round(i * (w - 21) / Math.max(1, lines.length - 1)), up = i % 2, y = road(x) + (up ? 2 : 3), say = [[who, text, mood]]; put('ABCDEFGHI'[i], x, y, !who || (save.party || []).slice(0, 3).includes(who) ? { enter: 2.4, then: [{ do: 'say', lines: say }] } : { friend: who, name: NAMES[who] || '', say }); });
  put('1', 17, road(17) - 1, { lantern: 'spring-1', name: 'First lamp' }); put('2', 29, road(29) - 1, { lantern: 'spring-2', name: 'Last lamp' }); // between the houses, never behind one
  const x = w - 7, y = road(x); put('t', x, y - 1, { prop: 'table', name: 'The long table', use: 'Sit down', solid: true }); /* art: the long table is wide, so its two end chairs stand further out */ put('u', x - 3, y - 1, { prop: 'chair', name: '' }); put('v', x + 3, y - 1, { prop: 'chair', name: '' }); put('h', x + 2, y - 3, { prop: 'hearth', name: '' });
  // sitting down brings everybody to the far side of the table: whoever had a line on the way, and whoever didn't
  const seats = [-3, -2, -1, 0, 1, 2].map(d => [x + d, y - 2]), here = 'ABCDEFGHI'.split('').filter(c => marks[c] && marks[c].friend).sort((a, b) => rank(marks[a].friend) - rank(marks[b].friend)), ids = here.map(c => marks[c].friend);
  marks.t.then = here.slice(0, seats.length).map((c, i) => ({ do: 'seat', at: c, x: seats[i][0], y: seats[i][1] }));
  Object.keys(C.heroes).filter(id => save.heroes && save.heroes.includes(id) && !ids.includes(id) && !save.party.slice(0, 3).includes(id)).slice(0, Math.max(0, seats.length - here.length)).forEach((id, i) => { const [X, Y] = seats[here.length + i]; put('jkmnqs'[i], X, Y, { friend: id, name: NAMES[id], say: [] }); });
  return { id: 'epilogue', wide: true, name: V.name, theme: V.theme, level: 1, music: 'ending', peace: true, bright: true, map: M.map(r => r.join('')), marks, goals: [{ do: 'light', count: 2, text: V.text }, { do: 'use', at: 't', text: V.end }], events: [] };
}
Object.defineProperty(C.areas, 'epilogue', { get: build, enumerable: false, configurable: true });
const Q = C.quests['hundred-year-table']; if (Q && !Q.steps.some(s => s.area === 'epilogue')) { const i = Q.steps.findIndex(s => s.scene === 'one-chair-left'); Q.steps.splice(i < 0 ? Q.steps.length : i, 0, { area: 'epilogue' }); }
})(typeof window === 'undefined' ? globalThis : window);
