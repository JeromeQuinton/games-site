// Weapons grow: two steps each, bought with sparks. What is for sale, what is kept, and the page. What a step does in a ride is in arms.js (KIND.more and grown()).
// Kept in save.arms: up (steps bought), wins (rides finished with each weapon found), turn (times each shadow ride was finished, which decides how its shadows stand next). Only shadow rides use it, so no other road, time or mark can change.
(function (root) {
const A = root.Arms, WINS = 3, COST = [150, 300], IDS = ['bow', 'star', 'bell', 'glass'], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, whole = v => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
const SAY = { bow: ['10 arrows, not 7', 'Arrows fly back. Catch one to keep it'], star: ['8 seconds of fire, not 6', 'Let go and an ember rolls on ahead'], bell: ['10 slams, not 7', 'Slam and keep holding to spring back up'], glass: ['11 turns, not 8', 'A perfect tap turns every ball in the air'] };
const fresh = () => ({ arms: { up: {}, wins: {}, turn: {} } });
// Names this version does not know are kept, for a later one.
function mend(s) { const q = obj(s.arms), keep = (o, top) => Object.fromEntries(Object.entries(obj(o)).map(([k, v]) => [k, Math.min(top, whole(v))]).filter(([k, v]) => v && /^[a-z][\w-]{0,24}$/.test(k))); s.arms = Object.assign({}, q, { up: keep(q.up, 2), wins: keep(q.wins, 1e6), turn: keep(q.turn, 1e6) }); return s; }
// Two phones' progress joined: the better half of each.
function join(a, b) { const q = mend({ arms: b.arms }).arms; mend(a); for (const k of ['up', 'wins', 'turn']) for (const id in q[k]) a.arms[k][id] = Math.max(a.arms[k][id] || 0, q[k][id]); return a; }
const step = (s, id) => obj(obj(s.arms).up)[id] || 0, wins = (s, id) => obj(obj(s.arms).wins)[id] || 0;
// Somebody who finished these rides before weapons could grow has found the weapons in them.
const found = (s, id) => wins(s, id) > 0 || step(s, id) > 0 || !!obj(s.best)[{ bell: 'a-gather', glass: 'a-glass' }[id] || 'a-first'];
// Why the next step cannot be bought yet: '' when it can, null when there is none left.
function bar(s, id) { const n = step(s, id), w = WINS - wins(s, id); return n > 1 ? null : !found(s, id) ? 'Not found yet' : n && w > 0 ? `${w} more ride${w > 1 ? 's' : ''} with it` : s.sparks < COST[n] ? `${COST[n] - s.sparks} more spark${COST[n] - s.sparks > 1 ? 's' : ''}` : ''; }
function buy(s, id) { if (bar(s, id) !== '') return false; s.sparks -= COST[step(s, id)]; s.arms.up[id] = step(s, id) + 1; return true; }
// The three steps in the order of the weapons' numbers, for a ride.
const grow = s => [0].concat(IDS.map(id => step(s, id))), any = s => IDS.some(id => bar(s, id) === '');
// Which arrangement ride n has now: the first until it has been finished once, then each in turn. Somebody who finished it before arrangements existed goes to the second.
const turn = (s, n) => { const id = A.LIST[n] ? A.LIST[n].id : ''; return Math.max(obj(obj(s.arms).turn)[id] || 0, obj(s.best)[id] ? 1 : 0) % (A.LIST[n] && A.LIST[n].turns || A.TURNS); };
// Called before the ride's own result is written down.
function finished(s, n) { const id = A.LIST[n].id, was = Math.max(s.arms.turn[id] || 0, obj(s.best)[id] ? 1 : 0); s.arms.turn[id] = was + 1; }
// A ride with these weapons was finished.
function count(s, S) { for (const k in S.used || {}) { const id = IDS[k - 1]; if (id) s.arms.wins[id] = wins(s, id) + 1; } }
function page(x, back) {
  const s = x.save();
  x.card(`<div class="head"><h2>Weapons</h2><button id="v">Back</button></div><p>You have ✦ ${s.sparks}. Weapons grow for shadow rides only.</p><div class="wpns">${IDS.map((id, i) => { const n = step(s, id), b = bar(s, id); return `<div><canvas width="120" height="120" data-w="${i + 1}"></canvas><b>${A.KIND[i + 1].name}</b><ol>${SAY[id].map((t, j) => `<li class="${j < n ? 'got' : j === n ? 'next' : ''}">${j < n ? '✓ ' : ''}${t}</li>`).join('')}</ol><button data-b="${id}" ${b === '' ? 'class="buy"' : 'disabled'}>${b === null ? 'Fully grown' : b === '' ? `Grow ✦ ${COST[n]}` : b}</button></div>`; }).join('')}</div>`, true);
  document.querySelectorAll('#card [data-w]').forEach(c => { const g = c.getContext('2d'), k = +c.dataset.w; g.translate(k === 1 ? 52 : 60, 60); g.scale(k === 1 ? 34 : 46, k === 1 ? 34 : 46); A.weapon(g, k, 0, 0); });
  document.getElementById('v').onclick = () => { x.Sound.play('tap'); back(); };
  document.querySelectorAll('#card [data-b]').forEach(q => q.onclick = () => { if (!buy(s, q.dataset.b)) return; x.store(); x.Sound.wake(); if (x.Sound.arms) x.Sound.arms('take' + (IDS.indexOf(q.dataset.b) + 1)); page(x, back); });
}
Object.assign(A, { Grow: { WINS, COST, IDS, fresh, mend, join, step, wins, found, bar, buy, grow, any, count, turn, finished, page } });
})(globalThis);
