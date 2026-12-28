// Help that waits for the right moment: trying each new mate, and rules that make most sense when they are about to matter. No drawing here.
// The save remembers it in "hints": try4 is 1 once Toll has been offered and 2 once it has been placed.
(function (root) {
const R = root.Rules, cells = g => g.cells.flat().filter(Boolean), mates = g => cells(g).filter(q => q.mate), at = (g, c, r) => (g.cells[r] || [])[c];
// "say" is shown while the ledge glows. "sees" is the event that shows the mate at work, and "then" says what just happened.
const TRY = {
  4: { say: 'Try Toll! It rings critters back down, so put it where they climb past.', sees: 'ring', then: 'Toll knocks everything nearby back down. That gives Tuff and Pebble more time.' },
  5: { say: 'Try Cinder! It burns critters close by and keeps the mates around it from freezing.', sees: 'burn', then: 'Cinder only burns what comes close, so keep it near a busy column.' },
  6: { say: 'Try Twine! It pulls critters into its own column. Put it under Tuff.', sees: 'pull', then: 'Twine pulled one into its own column. Now Tuff’s boulders can hit it.' },
  7: { say: 'Try Thrum! It drums to make the mates around it faster, so put it in the middle of them.', sees: 'thrum', then: 'Every mate and stone inside Thrum’s ring is acting faster.' },
  8: { say: 'Try Lob! It boots critters off the wall, so put it beside a busy column.', sees: 'kick', then: 'Lob boots one at a time. In a crowd, it can knock others down too.' },
  9: { say: 'Try Marl! Its rocks roll along the ledge and drop down the first gap.', sees: 'roll', then: 'Marl’s rock hits everything on its row, then falls down the gap.' },
  10: { say: 'Try Glimmer! It lights up the toughest critter, and everything hurts that one more.', sees: 'beam', then: 'That critter is lit. It takes more damage from everyone until the light fades.' } };
const SECS = 16;   // how long the offer stays up
let now = null, wait = 0, due = [], rest = 0, second = false;   // someone still waiting gets a turn from wave 5, once the first newcomer is placed

// How good a ledge is for a newcomer, from what already stands around it. Bigger is better.
function worth(g, k, q) {
  const all = mates(g), heat = c => g.critters.filter(o => !o.fall && Math.abs(o.x - c) < .6).length, around = all.filter(o => Math.abs(o.c - q.c) < 2 && Math.abs(o.r - q.r) < 2).reduce((n, o) => n + (k !== 7 || R.MATES[o.mate.kind].fights ? 1 : .3), 0), tuff = c => all.some(o => o.mate.kind === 0 && o.c === c && o.r > q.r), near = Math.max(heat(q.c - 1), heat(q.c + 1));
  let v = -Math.abs(q.r - 2) - Math.abs(q.c - 2) * .3 - (q.stone ? .5 : 0);   // the middle, a little below half way, where most things pass
  if (k === 4) v += heat(q.c) + near * .5; if (k === 5) v += heat(q.c) + near * .5 + around * .6; if (k === 6) v += tuff(q.c) ? 6 : 0; if (k === 7) v += around * 3; if (k === 8) v += near + heat(q.c) * .5; if (k === 10) v += q.r === 3 ? 2 : 0;
  if (k === 9) for (const d of [-1, 1]) for (let c = q.c + d, n = 1; c >= 0 && c < R.COLS; c += d, n++) if (!at(g, c, q.r)) { v += 3 + n * .3; break; }
  return v;
}
const ledge = (g, k) => { const free = cells(g).filter(q => !q.mate).map(q => [worth(g, k, q), q]).sort((a, b) => b[0] - a[0])[0]; return free ? [free[1].c, free[1].r] : null; };

const allowed = g => !g.lesson && !g.trial && !g.special && !g.over;
// Who gets a turn next: whoever has waited longest, and anyone already offered goes to the back. Cinder goes first where mates freeze.
function turn(g, H) { const left = g.team.filter(k => TRY[k] && R.has(g, k) && (H['try' + k] || 0) < 2), fresh = left.filter(k => !H['try' + k]); return R.STAGES[g.stage].wind && left.includes(5) ? 5 : fresh.length ? fresh[0] : left[0]; }
// Who to suggest leaving behind when a newcomer finds the team full: someone the player has already tried, if there is one. Never the first four.
const room = (team, H) => { const others = team.filter(k => k > 3); return others.length ? others.find(k => H['try' + k] === 2) || others[0] : team[3]; };
// Call when a run starts.
function begin(g, save) { due = []; wait = rest = 0; second = false; const k = allowed(g) && g.team ? turn(g, save.hints) : undefined; now = k === undefined ? null : { k, left: SECS, open: false, gift: !save.hints['try' + k] }; }
// Call once a frame with the seconds passed. "quiet" means nothing else is being said. Returns something to say: { note, id, text } stops the game, { id, text } doesn't.
function tick(g, save, dt, quiet) {
  if (!allowed(g) || g.hold) return null;
  const line = due.findIndex(o => g.time >= o.at); if (line >= 0) return due.splice(line, 1)[0];
  if (now && now.open) { now.left -= dt; if (g.show && !g.show.left || now.left <= 0 || g.critters.some(k => k.boss && !k.fall)) now = null; else if (!now.cell || (at(g, ...now.cell) || {}).mate) { now.cell = ledge(g, now.k); if (!now.cell) now = null; } return null; }
  if (second && !now && g.wave > 4) { second = false; const k = g.team ? turn(g, save.hints) : undefined; if (k !== undefined && !save.hints['try' + k]) now = { k, left: SECS, open: false, gift: true }; }
  rest -= dt; const climbing = g.critters.filter(k => !k.fall && !k.rush), H = save.hints, boss = climbing.some(k => k.boss);
  if (!H.drive && rest <= 0 && R.canDrive(g) && climbing.length > 3 && !boss) return { note: true, id: 'drive', text: `It’s getting busy! Tap Fast Beat, below ${R.POWERS.find(p => p.id === g.bring).name}, and every mate and stone speeds up for a few seconds. It costs coins, and more each time.` };
  if (!quiet) { wait = 1.5; return null; } if ((wait -= dt) > 0) return null;
  if (now && g.wave > 1 && !boss && !(g.show && !g.show.left)) { now.cell = ledge(g, now.k); if (now.cell) { now.open = true; H['try' + now.k] = Math.max(1, H['try' + now.k] || 0); if (now.gift) g.coins += R.MATES[now.k].cost; return { open: true, k: now.k, gift: now.gift ? R.MATES[now.k].cost : 0 }; } }
  if (!H.slam && g.wave > 0 && climbing.length) { const q = mates(g).find(q => q.mate.level === 1 && !q.stone && q.r > 0 && climbing.filter(k => Math.hypot(k.x - q.c, k.y - q.r - .3) < R.SLAM).length > 2), name = q && R.MATES[q.mate.kind].name; if (q && save.gift) return { id: 'slam', text: `${name} is surrounded! Turn it to stone to slam them, and the rest have to climb round it.` }; if (!save.gift && (q && g.wave > 1 || g.wave > 3)) return { note: true, id: 'slam', text: `${q ? `${name} is surrounded! Tap it` : 'Tap a mate'} and turn it to stone. It slams every critter near it, the rest have to climb round it, and you can build on top.` }; }
  if (!H.carve && g.wave > 4 && g.coins > 150 && cells(g).some(q => q.stone && q.stone.level < 3)) return { id: 'carve', text: 'Spare coins? Tap a stone to carve it stronger.' };
  if (!H.early && save.runs > 2 && g.wave > 1 && R.canSend(g) && !climbing.length && g.gap > 1.5) return { id: 'early', text: 'All clear? Tap Next wave to bring it early for extra coins.' };
  return null;
}
// Call for every game event. Returns a line to say the first time a newcomer does its job.
function see(e, save) {
  if (e.t === 'place' && TRY[e.kind] && (save.hints['try' + e.kind] || 0) < 2) { save.hints['try' + e.kind] = 2; if (now && now.k === e.kind) { now = null; second = true; } }
  const k = Object.keys(TRY).find(k => TRY[k].sees === e.t); return k && save.hints['try' + k] === 2 && !save.hints['did' + k] ? { id: 'did' + k, text: TRY[k].then } : null;
}
// The card and ledge to point at, for the page to draw.
const tip = pick => now && now.open ? { text: pick === now.k ? 'Tap the glowing ledge, or any other.' : TRY[now.k].say, card: pick === now.k ? undefined : now.k, cell: pick === now.k ? now.cell : null } : null;
const later = (at, o) => { due.push({ at, ...o }); };
// Call when a note closes, so that the next one doesn't follow straight on.
const breathe = () => { rest = 10; };
root.Coach = { room, breathe, TRY, SECS, begin, tick, see, tip, later, ledge, worth };
if (typeof module !== 'undefined') module.exports = root.Coach;
})(globalThis);
