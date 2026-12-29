// Today's wood: one Deep Wood run that is the same for everybody on the same date, worked out from the date alone. Rules only; loads in Node after deep.js.
// Heroes, skills and strength are lent for the day, so everybody starts level. Go as often as you like: the deepest counts. Nothing here touches save.deep.
// In the save, only if used: save.daily { day, depth, foes, tries, best, prize, run }. run is a Deep run { depth, start, seed, gifts, lands, day, foes, found }.
(function (root) {
'use strict';
const C = root.Content, { floor, round, min, max } = Math;
const HEROES = ['sorrel', 'kit', 'moss', 'purl', 'brass', 'nim'], START = 5, LANDS = 3;
// The gift everybody starts with. This list is only ever added to at the end, and a new order starts on a new day, or people on two versions would get two woods.
const GIFTS = ['shadow', 'marbles', 'band', 'scarf', 'egg', 'chairs', 'grudge', 'stick', 'springs', 'spoon'];
const make = (...n) => { let s = 2166136261; for (const v of n) { s = Math.imul(s ^ v, 16777619); s ^= s >>> 13; } return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const dayOf = (d = new Date()) => floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); // the date on your own clock, so it turns over at your midnight
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = day => { const d = new Date(day * 864e5); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; };
const mix = (l, R) => { l = [...l]; for (let i = l.length; --i > 0;) { const j = floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const PARTIES = HEROES.flatMap((a, i) => HEROES.slice(i + 1).flatMap((b, j) => HEROES.slice(i + j + 2).map(c => [a, b, c]))); // all twenty
const cards = () => Object.values(C.perks || {});

function of(day) {
  const R = make(day, 1), seed = 1 + floor(R() * 9999), party = mix(PARTIES[((day * 7 + floor(day / 20) * 3) % 20 + 20) % 20], R);
  const skills = {}; for (const h of HEROES) { const own = cards().filter(p => p.kind === 'skill' && p.hero === h).map(p => p.skill), left = floor(R() * own.length); skills[h] = own.filter((_, i) => i !== left).map(id => { const t = cards().filter(p => p.kind === 'twist' && p.skill === id), a = R(); return { id, rank: 2, twist: t.length ? t[floor(a * t.length)].id : null, power: 1, cool: .9, size: 1.1 }; }); }
  return { day, seed, party, skills, gift: GIFTS[((day * 3 + floor(day / 10)) % 10 + 10) % 10] };
}
const fresh = day => { const d = of(day); return { depth: 1, start: START, seed: d.seed, gifts: [d.gift], lands: LANDS, day, foes: 0, found: 0 }; };
// Strength is lent too: it keeps pace with the foes, so what's left is how you fight and what you pick.
function kit(run, hero, look) { const n = root.Deep.level(run) - 1, s = 1 + .16 * n; return { hp: round(115 * s), power: round(106 * s) / 10, crit: .07, armour: min(.25, .015 * n), haste: 1, speed: 1, water: 1, spark: 1, frost: 1, fire: 1, push: 1, cool: 1, magnet: 1.1, skills: of(run.day).skills[hero].map(q => ({ ...q })), knacks: [], look: look || {} }; }
const picks = run => make(run.day, 2, run.depth), chance = run => make(run.day, 3, run.depth);
// At a tall lamp the depth is the score, so today's wood offers two kinds of help and never buttons: the same two for everybody.
const rests = (day, depth) => mix(root.Deep.RESTS, make(day, 4, depth)).slice(0, 2);

const num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? max(0, floor(v)) : d;
// What the save says about today. A new day clears yesterday away without a word; a damaged one starts again. best is kept.
function today(save, day = dayOf()) {
  const s = save.daily && typeof save.daily === 'object' ? save.daily : {}, best = num(s.best); if (s.day !== day) return { day, depth: 0, foes: 0, tries: 0, best, prize: false, run: null };
  const r = s.run && typeof s.run === 'object' && s.run.day === day && num(s.run.depth) > 0 && Array.isArray(s.run.gifts) ? { ...fresh(day), ...s.run, depth: num(s.run.depth, 1), foes: num(s.run.foes), found: num(s.run.found), gifts: s.run.gifts.filter(root.Deep.gift), rest: num(s.run.rest) % root.Deep.EVERY ? 0 : num(s.run.rest), rests: Array.isArray(s.run.rests) ? s.run.rests.filter(id => root.Deep.RESTS.some(q => q.id === id)) : [] } : null; return { ...s, day, depth: num(s.depth), foes: num(s.foes), tries: num(s.tries), best, prize: !!s.prize, run: r };
}
// The run is over at this depth. Deeper is better, then more foes. Returns { better: than earlier today, record: than any day }.
function finish(save, run) { const t = today(save, run.day), better = run.depth > t.depth || run.depth === t.depth && run.foes > t.foes, record = run.depth > t.best; if (better) { t.depth = run.depth; t.foes = run.foes; } t.best = max(t.best, run.depth); t.tries++; t.run = null; save.daily = t; return { better, record, today: t }; }
// The day changed with a run still open: it is finished where it stood and what it owes is handed back, once. finish() clears the run, so there is nothing left to pay twice.
function overdue(save, day = dayOf()) {
  const s = save.daily; if (!s || typeof s !== 'object' || !Number.isInteger(s.day) || s.day === day) return null; const r = today(save, s.day).run; if (!r) return null;
  const q = r.done; delete r.done; if (!r.over && q && q.depth === r.depth) { r.foes += num(q.kills); r.found = max(r.found, num(q.found)); r.depth++; }
  const t = finish(save, r).today, gear = r.depth > 5 && !t.prize; if (gear) t.prize = true; return { day: s.day, depth: r.depth, found: r.found, gear };
}
const share = (t, title) => `${title}, the wood of ${date(t.day)}\n${'🏮'.repeat(min(20, t.depth))} depth ${t.depth}\n${t.foes} foes seen off${t.tries > 1 ? `, best of ${t.tries} goes` : ''}`;
root.Daily = { START, LANDS, GIFTS, HEROES, dayOf, date, of, fresh, kit, picks, chance, rests, today, finish, overdue, share };
if (typeof module !== 'undefined') module.exports = root.Daily;
})(typeof window === 'undefined' ? globalThis : window);
