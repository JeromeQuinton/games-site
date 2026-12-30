// Ladders and rams: the crews who bring them, and the battle called The Siege. Rules and numbers only. Loads after hollow.js and before core.js.
// Two critters carry each one, a front and a back. Runglers stand a ladder against the first stone in their way, and while either of them holds it, everybody climbs straight over. Thudders swing a log: each blow takes one level off a stone, and stone at level 3 throws it back.
// One rule answers both. Whatever they carry falls when nobody is left holding it, whether they were knocked off or only knocked down, and sweeps the column below it clear. So the best moment is when the ladder is full.
// Every ladder takes "raise" seconds to stand and every blow "wind" seconds to come, so there is always time to answer.
(function (root) {
const { SPECIALS } = root.Battles || require('./battles.js'), STAGE = 10;
const SIEGE = { gap: .82, raise: 1.8, stand: 9, wind: 1.9, rungs: 1.15, rate: 1.25, alone: .5, foot: .12, side: .4, tall: 1.6, reach: .62, far: 1.5, v: 2, heavy: .25 };
const BATTLE = { id: 'siege', name: 'The Siege', lead: 'Critters bring ladders and rams.', hint: 'Knock off both carriers and their ladder sweeps the column. The fuller, the better!', stones: [[2, 1, 1], [1, 2, 4], [3, 2, 1, 3]], tough: 3.2, grow: 1.1,
  waves: ['nn lnn', 'lnnn ss', 'unn n lnnn', 'lnnnn hh unn', 'rr lnnnn ss unn', 'unnn lhnnn ssss lnnnn', 'lnnnnn unnh rr lsssnn hh lnnnnn'] };
if (!SPECIALS[STAGE]) SPECIALS[STAGE] = BATTLE;
// "o" is what this needs from core.js.
function make(o) {
  const { cell, say, hurt, lit, CRITTERS, ROWS, DT } = o, crews = g => g.crews || [], who = (g, id) => g.critters.find(k => k.id === id), firm = k => k && !k.fall && !(k.slip > 0) && !k.push, of = (g, k) => k.crew === undefined ? null : crews(g).find(L => L.id === k.crew && L.state !== 'fall') || null;
  // The front one has just set off: its partner follows with the other end.
  function enlist(g, k) {
    if (g.enlisting) return; g.enlisting = true; const p = o.spawn(g, k.type, k.x); g.enlisting = false; p.y = k.y - SIEGE.gap; p.early = k.early; k.crew = p.crew = k.id;
    (g.crews ||= []).push({ id: k.id, kind: CRITTERS[k.type].crew, ids: [k.id, p.id], state: 'carry', t: 0, c: k.x, r: 0, x: k.x, y: k.y, born: g.time });
  }
  // Is a ladder standing against this stone?
  const over = (g, c, r) => crews(g).some(L => L.kind === 'ladder' && L.state === 'up' && L.c === c && L.r === r);
  // Whoever comes up behind a crew falls in below it. While a ladder goes up they queue for a turn instead of going round.
  const tail = (g, L) => who(g, L.ids[L.ids.length - 1]) || L;
  const queues = (g, k) => crews(g).some(L => L.state === 'carry' && Math.abs(k.x - L.x) < .3 ? !L.ids.includes(k.id) && k.y < (who(g, L.ids[0]) || L).y && k.y >= tail(g, L).y - .55 - k.id % 3 * .3 : L.kind === 'ladder' && L.state === 'set' && Math.abs(k.x - L.c) < .3 && k.y < L.r + .3 && k.y >= L.r - .3 - k.id % 3 * .3);
  // The next moment a carried thing does something, 0 to 1, for the pictures.
  const wound = L => L.state === 'set' ? Math.max(0, Math.min(1, 1 - L.t / (L.kind === 'log' ? SIEGE.wind : SIEGE.raise))) : L.state === 'up' ? 1 : 0;
  const posted = (k, L) => firm(k) && Math.abs(k.x - L.c) < .7 && Math.abs(k.y - L.r + SIEGE.foot) < .5;
  const walk = (k, x, y, v) => { const dx = x - k.x, dy = y - k.y; k.x += Math.sign(dx) * Math.min(Math.abs(dx), v * 1.4); k.y += Math.sign(dy) * Math.min(Math.abs(dy), v); };
  // Called for every carrier before it climbs, once it isn't slipping, tied up or being pushed. True when it has had its move.
  function act(g, k) {
    const L = of(g, k); if (!L) return false; const v = k.speed * (k.slow > 0 ? .45 : 1) * DT, i = L.ids.indexOf(k.id), front = i === 0;
    if (L.state !== 'carry') { walk(k, L.c + (front ? -1 : 1) * SIEGE.side, L.r - SIEGE.foot, v * 2); return true; }
    if (!front) { const f = who(g, L.ids[0]); if (!f) return false; const y = f.y - SIEGE.gap; walk(k, f.x, Math.max(k.y, y), v * 1.7); return true; }
    const p = L.ids[1] !== undefined && who(g, L.ids[1]); if (p && !p.fall && Math.hypot(k.x - p.x, k.y - p.y) > SIEGE.far) return true;   // wait for the other end
    if (k.x !== Math.round(k.x)) { walk(k, Math.round(k.x), k.y, v * 1.5); return true; }
    const r = Math.floor(k.y + .2), c = k.x, q = cell(g, c, r); if (!q || !q.stone || k.y >= r + .3) return false;
    if (over(g, c, r)) { k.rungs = SIEGE.rungs; return true; }
    Object.assign(L, { state: 'set', c, r, t: L.kind === 'log' ? SIEGE.wind : SIEGE.raise }); say(g, L.kind === 'log' ? 'logset' : 'ladderset', { c, r, x: k.x, y: k.y, id: L.id, level: q.stone.level }); return true;
  }
  function topple(g, L, chain, why) {
    for (const id of L.ids) { const k = who(g, id); if (k) k.crew = undefined; }
    const y = L.state === 'carry' ? L.y + .5 : L.r - SIEGE.foot + (L.kind === 'log' ? .1 : SIEGE.tall); Object.assign(L, { was: L.state, state: 'fall', ids: [], x: L.state === 'carry' ? L.x : L.c, y, top: y, v: SIEGE.v, chain: chain || { n: 0 }, met: {}, n: 0, at: g.time }); g.tally.toppled = (g.tally.toppled || 0) + 1;
    say(g, 'timber', { x: L.x, y, kind: L.kind, why, full: g.critters.filter(k => under(L, k, y)).length });
  }
  const under = (L, k, y) => !k.fall && !k.rush && !CRITTERS[k.type].fly && Math.abs(k.x - L.x) < SIEGE.reach && k.y < y + .1;
  // Who would be swept away if it fell now.
  const below = (g, L) => { const y = L.state === 'carry' ? L.y + .5 : L.r + SIEGE.tall; return g.critters.filter(k => under(L.state === 'carry' ? L : { x: L.c }, k, y)); };
  function blow(g, L) {
    const q = cell(g, L.c, L.r), s = q.stone; g.tally.blows = (g.tally.blows || 0) + 1;
    if (s.level >= 3) { s.act = 0; say(g, 'thrown', { c: L.c, r: L.r }); g.tally.thrown = (g.tally.thrown || 0) + 1; return topple(g, L, null, 'thrown'); }
    say(g, 'rammed', { c: L.c, r: L.r, level: s.level - 1 }); if (s.level > 1) { const m = (1 + .5 * (s.level - 2)) / (1 + .5 * (s.level - 1)); s.level--; s.max *= m; s.hp = Math.min(s.hp, s.max); s.hurt = 0; L.t = SIEGE.wind; } else { q.stone = null; say(g, 'smash', { c: L.c, r: L.r, look: s.look }); L.state = 'carry'; }
  }
  function step(g) {
    if (!g.crews || !g.crews.length) return;
    for (const L of g.crews) {
      if (L.state === 'fall') {
        const y0 = L.y; L.v += 20 * DT; L.y -= L.v * DT;
        for (const k of g.critters.slice()) if (!L.met[k.id] && under(L, k, y0 + .2) && k.y > L.y - .2) { L.met[k.id] = 1; L.n++; g.tally.swept = (g.tally.swept || 0) + 1; const tough = k.boss || k.giant; lit(() => hurt(g, k, tough ? k.max * SIEGE.heavy : k.max + k.grip, true, L.chain)); if (!k.fall) { k.slip = Math.max(k.slip || 0, .8); k.slow = 1.2; } }
        if (L.y < -1.2) { L.done = true; say(g, 'sweptout', { x: L.x, n: L.n, chain: L.chain.n, kind: L.kind }); } continue;
      }
      const was = L.ids.length; let chain = null; L.ids = L.ids.filter(id => { const k = who(g, id); if (k && !k.fall) return true; if (k) chain = k.fall.chain; return false; });
      if (!L.ids.length) { if (chain) topple(g, L, chain, 'off'); else L.done = true; continue; }
      if (L.ids.length < was && chain) { const k = who(g, L.ids[0]); say(g, 'onedown', { x: k.x, y: k.y, id: L.id }); }
      const f = who(g, L.ids[0]); if (L.state === 'carry') { L.x = f.x; L.y = f.y; continue; }
      const q = cell(g, L.c, L.r); if (!q || !q.stone) { L.state = 'carry'; continue; }
      const hands = L.ids.map(id => who(g, id)).filter(k => posted(k, L)); if (!hands.length) { if (L.state === 'up' || L.kind === 'log' || L.t < SIEGE.raise * .5) topple(g, L, null, 'down'); else L.state = 'carry'; continue; }
      const held = hands.filter(k => !(k.held > 0)).length; if (!held && L.state === 'set') continue;   // tied up, so nothing gets built or swung
      L.t -= DT * (L.state === 'up' || held > 1 ? 1 : SIEGE.alone); if (L.t > 0) continue;
      if (L.state === 'set' && L.kind === 'log') { blow(g, L); continue; }
      if (L.state === 'set') { L.state = 'up'; L.t = SIEGE.stand; g.tally.ladders = (g.tally.ladders || 0) + 1; say(g, 'ladderup', { c: L.c, r: L.r }); continue; }
      L.state = 'carry'; f.x = L.c; f.rungs = SIEGE.rungs;   // over they go, and the ladder comes too
    }
    g.crews = g.crews.filter(L => !L.done);
  }
  // Anyone on a ladder. True while still on the rungs.
  function rungs(g, k) { if (!(k.rungs > 0)) return false; const d = Math.min(k.rungs, SIEGE.rate * (k.slow > 0 ? .45 : 1) * DT); k.rungs -= d; k.y += d; return true; }
  // Stones a log is about to break, with the seconds left.
  const breaking = g => crews(g).filter(L => L.kind === 'log' && L.state === 'set' && (cell(g, L.c, L.r).stone || {}).level === 1).map(L => ({ q: cell(g, L.c, L.r), left: L.t }));
  return { enlist, act, step, over, queues, rungs, topple, below, wound, breaking, crews, who };
}
root.Siege = { SIEGE, BATTLE, STAGE, make };
if (typeof module !== 'undefined') module.exports = root.Siege;
})(globalThis);
