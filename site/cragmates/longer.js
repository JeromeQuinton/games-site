// The second half of the longer towers. An ordinary run goes on past wave 10: 13, 15 and 18 waves across each land, and Dawn stays at ten. Must load before core.js.
// Heroic, Storm, score runs, special battles, Endless and the lesson keep the ten waves in STAGES, and so does a run that was saved before this file.
(function (root) {
const FIRST = 10;
// One list a tower, in STAGES order: waves 11 on. A tower without a list stays at ten. Each second half opens with a short breath and a new mix, brings critters from the lands before it, has one pack (PACK) and ends on its hardest wave.
const MORE = [
  [],
  ['nnjj ss hh', 'hhd rr mm !jj', 'hhd B rr jj !ssss nnnnd mm'],
  ['jj ss cc', 'hhhd mm rr !jj', 'hhhdddh jjhhdd', 'hhdd rrr jjj !ssss dd', 'rrr hhd mmm B jjj !ssss nnnnd'],
  ['pp hh ss', 'iid jj mm !pp', 'iid Y ppp nnnn rr !ssss'],
  ['pp jj hh', 'iid mm rr !pp', 'iidiirr iidii', 'ppp ss jj !ss', 'jjj Y iid rr pp !sss'],
  ['iii ss jj', 'pppd rr mm !ii', 'jjj iid cc !ssss', 'Y pppd rrr !jj', 'ii ss hh', 'iiiddiirr hhddiirr', 'iiid jjj mmm rr !pppd', 'rrr pppd Y jjj mmm B !iiid ssss'],
  ['ff hh ss', 'ood jj mm !ff', 'ood Z fff rr mm !ssss nnn'],
  ['ff jj hh', 'ood mm rr !ff', 'oodoor oodoo', 'fffd rr jj !sss', 'oood jjj mm Z rr !fofd sss'],
  ['oo ss jj', 'fofd rr mm !oo', 'jjj ood cc !ssss', 'Z fofd rrr !jj', 'oo ss hh', 'ooddoor hhddoo', 'oood iii mmm rr !fffd', 'rrr fofd Z jjj mmm B !ood ssss'],
  ['ttt ss', 'hhd tt rr !j', 'pp tt ss', 'W ttt rr !jj', 'tt ss hh', 'hhdhhr ttdtt', 'tt oo mm !hh', 'jjj W ttd rr !hh ss'],
  ['nn ss jj', 'hhd nnnn rr !ss', 'jjj mm hh ssss', 'nnn Y hhd rr !jj', 'nn ss hh', 'hhdhhr jjdjj', 'jjj mm rrr !hhd', 'rrr hhd B jjj mm !ssss nnnnd']];
// Bosses come at least three waves apart: a team needs two waves to get its strength back after one. Back to back, the same boss climbed eight ledges instead of two.
const PACK = [0, 0, 13, 0, 13, 16, 0, 13, 16, 16, 16];   // which of them comes close together, like wave 7
const LATE = [0, .7, 1.3, .4, 0, .6, .7, .8, 1.3, 0, .7];   // how fast grip grows from wave 11, as a share of the tower's own "grow"
// Giant Hoppers answer a tower that is nearly finished, as on Long Night (NIGHT in core.js), so coins and slams still matter late on. None below "need" mates at level 3, one more for every "per" after that. Not in a pack, nor in the breath at wave 11.
const GIANTS = { from: 12, need: 6, per: 2, most: [0, 0, 2, 0, 0, 4, 0, 1, 1, 0, 0] };
const giants = (i, w, done) => w < GIANTS.from || PACK[i] === w || done < GIANTS.need ? 0 : Math.min(GIANTS.most[i], 1 + Math.floor((done - GIANTS.need) / GIANTS.per));
// Midnight and Long Night answer the run. When a wave from "from" on ends with nothing past ledge "low" and no lantern lost, waves 12 on bring "step" more giants, and half as many after one that got past "high" or lost a lantern. Strong teams that win with stone hardly have a mate at level 3, so GIANTS alone never met them, and tougher waves for everybody only cost the weaker players. Elsewhere the late waves already climb, and more giants there cost wins.
const ANSWER = { high: 3, low: 1.7, from: 8, most: [0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0], step: 2, order: 'JRJRJRJR' };
const watch = g => { for (const k of g.critters) if (!k.fall && !k.rush && k.y > (g.peak || 0)) g.peak = k.y; if (g.lit === undefined || g.lights > g.lit) g.lit = g.lights; };
const settle = g => { if (g.wave < ANSWER.from) return; const bit = g.peak > ANSWER.high || g.lights < g.lit; g.calm = bit ? Math.floor((g.calm || 0) / 2) : Math.min(ANSWER.most[g.stage], (g.calm || 0) + (g.peak < ANSWER.low ? 1 : 0)); g.peak = 0; g.lit = g.lights; };
const extra = (g, w, done) => 'J'.repeat(giants(g.stage, w, done)) + (w < GIANTS.from ? '' : ANSWER.order.slice(0, (g.calm || 0) * ANSWER.step));
const PAY = 1;   // amber for each extra wave of a tower won, so an hour of play earns about what it did
const has = i => !!(MORE[i] && MORE[i].length), plans = new Map();
// A tower as an ordinary run plays it: everything in STAGES, with the second half on the end.
const plan = (S, i) => { let o = plans.get(S); if (!o) plans.set(S, o = { ...S, waves: S.waves.concat(MORE[i]) }); return o; };
const last = (S, i) => S.waves.length + (has(i) ? MORE[i].length : 0);
// The wave number that grip is worked out from.
const steep = (i, w) => w <= FIRST ? w : FIRST + (w - FIRST) * LATE[i];
const pack = (i, w) => has(i) && PACK[i] === w;
const pay = g => g.long ? PAY * Math.max(0, g.wave - FIRST) : 0;
root.Longer = { ANSWER, watch, settle, extra, GIANTS, giants, FIRST, MORE, PACK, LATE, has, plan, last, steep, pack, pay };
if (typeof module !== 'undefined') module.exports = root.Longer;
})(globalThis);
