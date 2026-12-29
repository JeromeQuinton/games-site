// Named moves: strings of different actions, spotted from what the rules report. Nothing here changes the ride.
(function (root) {
const LIST = [
  { id: 'needle', name: 'Thread the Needle', how: 'Slip past a thorn or bell by a whisker, then land smoothly.', did: 'A whisker past a thorn, then a smooth landing.', pay: 3 },
  { id: 'silk', name: 'Silkskip', how: 'Bounce, glide, then land smoothly, all in one flight.', did: 'A bounce, a glide and a smooth landing.', pay: 4 },
  { id: 'song', name: 'Skipping Song', how: 'Three bounces in a row without touching the ground.', did: 'Three bounces without touching the ground.', pay: 4 },
  { id: 'gold', name: 'Goldthread', how: 'Three perfect moments, one soon after another.', did: 'Three perfect moments close together.', pay: 5 },
  { id: 'cloud', name: 'Cloudwalker', how: 'Use three different things in the air without landing: a bloom, a moth, wind, a line, a star post, a ring, a hoop.', did: 'Three different things in one flight.', pay: 6 },
  { id: 'star', name: 'Star Dancer', how: 'Swing round two star posts without landing.', did: 'Round two star posts in one flight.', pay: 6, region: 1 },
  { id: 'chase', name: 'Stormchaser', how: 'Two of cannon, lightning rod and magnet in one flight.', did: 'Two machines in one flight.', pay: 6, region: 2 },
  { id: 'weave', name: 'Skyweaver', how: 'Five different actions in quick succession, with no hits or falls.', did: 'Five different actions in quick succession.', pay: 8 }
];
const AIR = new Set(['bloom', 'moth', 'wind', 'line', 'post', 'ring', 'cannon', 'bolt', 'magnet', 'hoop']), NAME = { bounce: 'bloom', stomp: 'moth', tail: 'wind', draft: 'wind', ring: 'ring', boom: 'cannon', strike: 'bolt', stick: 'magnet', hoop: 'hoop', skim: 'skim', clean: 'clean', perfect: 'perfect', gust: 'gust', launch: 'launch' };
let air, posts, bounces, glide, glid, needle, golds, chain, off;
function lift() { air = new Set(); posts = new Set(); bounces = 0; glide = 0; glid = false; off = {}; }
function start() { lift(); needle = -9; golds = []; chain = []; }
// Call once a step, after the rules and before their events are used up. Returns the moves just finished.
function watch(S, C) {
  const won = [], win = id => { if (!off[id]) { off[id] = 1; won.push(id); } }, t = S.t;
  if (S.on < 0 && S.down && S.vy > 0 && !S.ride && !S.carry && S.rope < 0 && !S.swing) { glide += Core.DT; if (glide > .4 && bounces && !glid) { glid = true; note('glide'); } } else if (S.vy < 0) glide = 0;
  function note(k) { chain = chain.filter(q => q[0] !== k && t - q[1] < 9); if (chain.length && t - chain[chain.length - 1][1] > 3.2) chain = []; chain.push([k, t]); if (chain.length >= 5) { won.push('weave'); chain = []; } }
  for (const [e, a] of S.ev) {
    if (e === 'hit' || e === 'fall' || e === 'saved') { start(); continue; }
    const k = e === 'hook' ? C.items[a].t === 'post' ? 'post' : 'line' : NAME[e]; if (!k) continue;
    if (AIR.has(k)) { air.add(k); if (air.size >= 3) win('cloud'); if (['cannon', 'bolt', 'magnet'].filter(q => air.has(q)).length > 1) win('chase'); }
    if (k === 'post') { posts.add(a); if (posts.size > 1) win('star'); } if (k === 'bloom' || k === 'moth') { if (++bounces > 2) win('song'); }
    if (k === 'skim' && !S.ev.some(q => q[0] === 'passed')) needle = t; if (k === 'clean') { if (t - needle < 2.5) { needle = -9; won.push('needle'); } if (bounces && glid) won.push('silk'); }
    if (k === 'perfect') { golds = golds.filter(q => t - q < 9); if (golds.length && t - golds[golds.length - 1] > 4.5) golds = []; golds.push(t); if (golds.length > 2) { golds = []; won.push('gold'); } }
    note(k);
  }
  if (S.on >= 0 && !S.ev.some(e => e[0] === 'jump')) lift();
  return won;
}
root.Moves = { LIST, find: id => LIST.find(m => m.id === id), start, watch };
})(globalThis);
