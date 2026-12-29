// Sorrel's Errand. The Ferry Queue at night, with a lantern in somebody's hands. It opens only after the ending, and only after Somebody's Home, and nothing before then may mention it.
// The rule: whoever you steer holds the lantern. Strike swings it, and a swing that lands spends a little light. Lit lamps fill it. Swap and it flies across, burning what is between. With no light left a Strike is an ordinary Strike, and nobody ever fails for want of light.
(function (root) {
'use strict';
const C = root.Content, clone = o => JSON.parse(JSON.stringify(o)), { min, max, hypot, atan2, cos, sin } = Math, ID = 'errand-lantern', QUEST = 'sorrels-errand';
const RULE = { hit: .08, heavy: .24, low: .12, rest: .35, trickle: .03, fill: .4, wet: .03, floor: .1, dark: 2.9, bright: 4.1, more: 1.1, burn: 2.5, catchWait: 2.5 };
const crowd = (...l) => l.flatMap(([n, k]) => Array(n).fill(k)), say = (lines, more) => ({ do: 'say', lines, ...more });
const PACKS = { '%': crowd([1, 'porter'], [4, 'eel'], [2, 'moth']), '&': crowd([1, 'magpie'], [4, 'eel'], [4, 'moth']), '>': crowd([1, 'snail'], [3, 'eel'], [2, 'spitter'], [3, 'moth']), '?': crowd([1, 'geyser'], [4, 'eel'], [4, 'moth']), Z: crowd([2, 'porter'], [4, 'moth']) };
const put = (A, x, y, c) => { const r = A.map[y]; if ('TWx#'.includes(r[x])) throw Error('no room for ' + c); A.map[y] = r.slice(0, x) + c + r.slice(x + 1); };
const LVL = root.ERRAND_LEVEL || 34, FINDS = 25, NEW = { 'errand-begun': false }, TURNS = { rounds: 'turns' }, WITH = { rounds: 'together' };
// The Ferry Queue grew a ticket office later (patches/longer). At night it's shut: this story is four lamps and a bell, and is told on the ground it was written for.
const OLD = 42, whole = A => { const lost = new Set, edge = OLD - 1; A.map = A.map.slice(0, OLD).map((r, y) => y < 22 ? r : y < edge ? r.slice(0, 77) + 'T'.repeat(r.length - 77) : r.replace(/[^TW]/g, 'T')); for (const c in A.marks) if (!A.map.some(r => r.includes(c))) { delete A.marks[c]; lost.add(c); } delete A.was; for (const c in A.marks) if (A.marks[c].door) delete A.marks[c].if; };
function build() {
  const A = clone(C.areas['ferry-queue']), M = A.marks; whole(A); const open = A.events.find(e => e.on === 'start' && e.if && e.if.rung).then[0]; Object.assign(A, { id: ID, name: 'The Ferry Queue, After Dark', level: LVL, finds: FINDS, night: true, errand: true, road: false, hint: '' });
  for (const k in PACKS) M[k] = { pack: PACKS[k] };
  for (const k of ['z', '0', '1', '3', '4', '5', '6', '7', '9', 'E', 'F', 'G', 'L', 'M', 'R', 'S', 'U', 'a', 'e', 'h', 'j', 'k', 'l', 'n', 'v', 'K']) M[k] = {};
  for (const k of ['V', 'X', 'Y', 'y']) M[k] = { chest: 'small' };
  put(A, 6, 20, 'i'); put(A, 9, 23, 'd'); put(A, 25, 20, 'f'); put(A, 52, 20, 'o'); put(A, 66, 21, 's');
  M.i = { friend: 'alder', name: 'Alder', say: [] };
  M.d = { friend: 'passenger', name: 'Mr Tuft', if: TURNS, say: [['passenger', 'I’m minding this one. I said it could go in front of me.', 'proud']] };
  M.f = { friend: 'brass', name: 'Brass', if: TURNS, say: [['brass', 'I’ve done the hinge. Somebody had mended it with a sock.', 'calm']] };
  M.o = { friend: 'purl', name: 'Purl', if: TURNS, say: [['purl', 'I’ve been here an hour and I haven’t sneezed at it once.', 'proud']] };
  M.s = { friend: 'nim', name: 'Nim', if: TURNS, say: [['nim', 'Four lamps, one lantern, no complaints. I’m writing that down.', 'proud']] };
  M.P = { prop: 'bell-rope', name: 'Ferry bell', use: 'Ring for the ferry', solid: true, on: '=', then: [say([['ferrywoman', 'Coming! Keep that light where I can see it!', 'surprised'], ['kit', 'I think everybody can see it.', 'worried']]),
    { do: 'spawn', pack: crowd([5, 'eel'], [2, 'moth']), at: 'N' }, { do: 'spawn', pack: crowd([5, 'eel'], [1, 'spitter']), at: 'O', wait: 4 }, { do: 'spawn', pack: crowd([4, 'eel'], [1, 'porter'], [3, 'moth']), at: 'N', wait: 12 }, { do: 'spawn', pack: crowd([6, 'eel'], [1, 'porter']), at: 'O', wait: 20 }, { do: 'spawn', pack: crowd([7, 'eel'], [2, 'spitter'], [1, 'magpie']), at: 'N', wait: 30 }] };
  A.goals = [{ do: 'light', count: 1, text: 'Light the landing lamp' }, { do: 'light', count: 2, text: 'Carry the light to the boardwalk' }, { do: 'light', count: 3, text: 'Carry it on to the halfway lamp' }, { do: 'light', count: 4, text: 'Light the last lamp, on the quay' }, { do: 'use', at: 'P', text: 'Ring for the ferry' }, { do: 'beat', foe: 'eel', count: 24, text: 'Hold the quay till the ferry comes' }];
  A.events = [{ on: 'start', then: [open, say([['alder', 'It’s still lit. I kept an eye on it.', 'proud'], ['sorrel', 'Where were we?', 'happy']], { if: { 'errand-begun': true } }), say([['alder', 'Four lamps. They’re all out. I did look.', 'worried'], ['sorrel', 'Landing first, then along the boards.', 'calm']], { if: NEW, when: { lit: 0 } }), { do: 'flag', when: { lit: 0 }, set: { 'errand-begun': true } }] },
    { on: 'lit:landing-lamp', then: [{ do: 'spawn', pack: crowd([5, 'moth'], [3, 'eel'], [1, 'snail']), at: 'z', wait: 9 }] },
    { on: 'goal:0', then: [say([['sorrel', 'That’s one.', 'calm'], ['alder', 'They never last till morning, lit from anything else.', 'calm']]), say([['moss', 'Flask?', 'happy'], ['sorrel', 'After this next one.', 'calm']], { if: WITH })] },
    { on: 'lit:walk-lamp', then: [{ do: 'spawn', pack: crowd([6, 'moth'], [1, 'magpie']), at: '&', wait: 2 }, { do: 'spawn', pack: crowd([5, 'eel'], [1, 'porter']), at: '&', wait: 9 }] },
    { on: 'goal:1', then: [say([['kit', 'I keep looking back to see if it’s still lit.', 'worried'], ['sorrel', 'So do I.', 'happy']]), say([['moss', 'It’s nettle. You like nettle.', 'happy'], ['sorrel', 'After this next one.', 'calm']], { if: WITH })] },
    { on: 'lit:halfway-lamp', then: [{ do: 'spawn', pack: crowd([6, 'moth'], [1, 'porter']), at: '>', wait: 2 }, { do: 'spawn', pack: crowd([6, 'eel'], [1, 'spitter']), at: '>', wait: 9 }] },
    { on: 'goal:2', then: [say([['sorrel', 'I used to think it was only me, out here.', 'sad'], ['kit', 'It’s quite crowded, if anything.', 'happy']]), say([['moss', 'It’s going cold, you know.', 'worried'], ['sorrel', 'One more.', 'calm']], { if: WITH })] },
    { on: 'lit:quay-lamp', then: [{ do: 'spawn', pack: crowd([7, 'moth'], [1, 'magpie']), at: 'O', wait: 2 }] },
    { on: 'goal:3', then: [say([['sorrel', 'Four. That’s all of them.', 'happy']]), say([['sorrel', 'Go on, then. Pour it out.', 'happy'], ['moss', 'It’s stone cold.', 'worried'], ['sorrel', 'It’s lovely.', 'happy']], { if: WITH })] },
    { on: 'goal:5', then: [say([['', 'The ferry comes over with a cottage aboard. It’s sitting up to see the lights.', 'happy']], { if: { ferry: 'share' } }), say([['', 'The ferry comes over, low in the water with barley. Somebody aboard is waving.', 'happy']], { if: { ferry: 'harvest' } }), say([['ferrywoman', 'I steered by those the whole way. Where’s it off to next?', 'happy'], ['sorrel', 'Home. It’s a bit late.', 'calm']]), { do: 'flag', set: { 'errand-begun': false } }] }];
  return A;
}
if (C.areas['ferry-queue'].high) C.areas[ID] = build();
C.scene({ id: 'light-in-the-snow', place: 'inn', night: true, lines: [
  ['', 'Alder is on the step with something under a coat. The coat is glowing.'],
  ['alder', 'I looked for you, that winter. This is all I ever found.', 'sad'],
  ['sorrel', 'That’s my lantern.', 'surprised'],
  ['kit', 'Has it been lit this WHOLE time?', 'surprised'],
  ['alder', 'I didn’t like to put it out. It hadn’t got where it was going.', 'sad'],
  ['sorrel', 'No. It was meant to light the lamps on the marsh, and then come home.', 'calm'],
  ['moss', 'I’ll bring the flask. You bring the worrying.', 'happy', WITH],
  ['nim', 'Everybody takes a turn. It’s on the list. Off you go, we’ll meet you there.', 'proud', TURNS],
  ['sorrel', 'Get your coats, then.', 'happy'] ] });
C.scene({ id: 'light-on-the-porch', place: 'inn', night: true, lines: [
  ['', 'Four lamps, all the way along the marsh. You can see them from the step.'],
  ['kit', 'There’s a hook by the door. I always thought it was for hats.', 'surprised'],
  ['', 'Sorrel hangs the lantern on it. It fits. It lights up the step, the path and most of Kit.'],
  ['sorrel', 'There. That’s home.', 'happy'],
  ['alder', 'It took a hundred years.', 'sad'],
  ['sorrel', 'I said I’d be back by supper. I didn’t say which.', 'happy'] ] });
C.page({ id: 'back-by-supper', title: 'A label off a lantern', text: 'It’s tied to the handle with blue wool. On the front, in a cub’s best writing: “Back by supper. Sorrel.” On the back, in Alder’s: “Found. Still lit.” Underneath, in fresh ink: “Home.”' });
C.quest({ id: QUEST, chapter: 2, order: 40, optional: true, expedition: true, name: 'Sorrel’s Errand', prize: '300 buttons', blurb: 'Alder has brought back a lantern. It’s still lit, and it never got where it was going. Carry it across the marsh.', map: { x: .33, y: .84 }, needs: { 'quest-hundred-year-table': true, 'quest-somebodys-home': true }, steps: [{ scene: 'light-in-the-snow', if: NEW }, { area: ID }, { scene: 'light-on-the-porch' }, { give: { page: 'back-by-supper', buttons: 300 } }] });
(C.lastChats = C.lastChats || []).push(
  ['quest:' + QUEST, 'sorrel', 'I took a lantern back. It was a bit late.', 'ferrywoman', 'We could all see where we were going, pet.'],
  ['quest:' + QUEST, 'kit', 'Who’s going to blow out that lantern?', 'sorrel', 'Nobody is, Kit.']);

// ---- the light ----
const flame = W => W.flame || (W.flame = { v: 1, by: W.lead, lit: Object.keys(W.lit).length, used: 0, fires: 0, plain: 0, fx: [], caught: -9, low: false }), glow = F => RULE.dark + RULE.bright * F.v;
const near = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, k = max(0, min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return hypot(p.x - a.x - x * k, p.y - a.y - y * k); };
function spend(W, K, F, u, n) { F.v = max(0, F.v - n); F.used += n; F.fires++; if (F.v < RULE.low && !F.low) { F.low = true; K.say(W, 'flame', { n: 'low', x: u.x, y: u.y }); } }
// Called when the hero you steer lets a blow go. The ordinary blow has already been thrown; this adds the fire.
function blow(W, K, u, heavy) {
  const F = flame(W), H = u.H, P = u.kit.power * H.power * RULE.more; if (F.v < RULE.low) { F.plain++; return; } const cost = heavy ? RULE.heavy : RULE.hit;
  if (H.shot) { K.later(W, u.actD * .2 + .02, () => { for (const s of W.shots) if (s.by === u && s.side === 'hero' && !s.ember && s.t > .9) { s.ember = true; let paid = false; const was = s.knack; s.knack = g => { if (was) was(g); if (!paid) { paid = true; spend(W, K, F, u, cost); } const r = heavy ? 2.4 : 1.5; F.fx.push({ k: 'ring', x: g.x, y: g.y, r, t: 0, T: .35 }); K.area(W, g.x, g.y, r, f => { K.hurt(W, f, P * (heavy ? 2 : .8), u, { quiet: true }); K.burn(W, f, RULE.burn, u); }); }; } }); return; }
  const r = heavy ? 3.3 : H.reach + 1.3, arc = heavy ? 3.2 : min(1.9, H.arc * 1.35);
  F.fx.push({ k: heavy ? 'ring' : 'arc', on: u, x: u.x, y: u.y, dir: u.dir, r, arc, way: u.swing % 2 ? 1 : -1, t: 0, T: heavy ? .42 : .3 });
  K.later(W, u.actD * .28, () => { if (u.down) return; const hit = f => { K.hurt(W, f, P * (heavy ? 2.2 : 1), u, { quiet: true }); K.burn(W, f, RULE.burn, u); K.shove(W, f, atan2(f.y - u.y, f.x - u.x), heavy ? 6 : 2.2); }, n = heavy ? K.area(W, u.x, u.y, r, hit) : K.cone(W, u, r, arc, hit); if (n) { spend(W, K, F, u, cost); K.say(W, 'flame', { n: heavy ? 'ring' : 'swing', x: u.x, y: u.y }); } });
}
// Whoever came with you isn't waiting at a lamp as well. Coming back with the bell already rung, the marsh sends the same crowd again.
function begin(W, F) {
  F.begun = true; for (const t of W.things) if (t.kind === 'friend' && W.units.some(u => u.side === 'hero' && u.id === t.look)) t.gone = true;
  const g = W.goals[W.goal], bell = W.things.find(t => t.c === 'P'); if (g && g.do === 'beat' && bell) { bell.used = true; root.World.effects(W, bell.m.then.filter(e => e.do === 'spawn'), bell); }
}
function step(W, K, dt) {
  const F = flame(W), L = K.lead(W); if (!F.begun) begin(W, F); for (const f of F.fx) { f.t += dt; if (f.on) { f.x = f.on.x; f.y = f.on.y; } } F.fx = F.fx.filter(f => f.t < f.T);
  if (F.by !== W.lead) { const a = W.units.find(u => u.id === F.by && u.side === 'hero'); F.by = W.lead; if (a) { const fire = !a.down && !W.over && F.v >= RULE.low && W.t - F.caught > RULE.catchWait && K.dist(a, L) > 1 && K.dist(a, L) < 14, hit = []; F.fx.push({ k: 'throw', x: a.x, y: a.y, to: L, fire, t: 0, T: .28 });
    if (fire) { F.caught = W.t; const from = { x: a.x, y: a.y }; K.later(W, .16, () => { for (const f of [...W.foes]) if (!f.dead && near(f, from, L) < f.r + 1.2) { hit.push(f); K.hurt(W, f, L.kit.power * L.H.power * 1.8, L, { quiet: true }); K.burn(W, f, RULE.burn, L); } if (hit.length) { F.fires++; F.catches = (F.catches || 0) + 1; } K.say(W, 'flame', { n: 'catch', x: L.x, y: L.y, hit: hit.length }); }); } } }
  const lit = Object.keys(W.lit).length; if (lit > F.lit) { const t = W.things.filter(t => t.kind === 'lantern' && t.lit).reduce((a, b) => !a || b.t < a.t ? b : a, null); F.lit = lit; if (t) { const r = 3 + 4 * F.v; F.fx.push({ k: 'ring', x: t.x, y: t.y, r, t: 0, T: .7 }); K.area(W, t.x, t.y, r, f => { K.hurt(W, f, L.kit.power * L.H.power * 3, L, { quiet: true }); K.burn(W, f, 4, L); }); } F.v = 1; }
  let full = false; for (const t of W.things) if (t.kind === 'lantern' && t.lit && K.dist(t, L) < 2.4) full = true;
  if (full) { if (F.v < .5 && !F.filling) K.say(W, 'flame', { n: 'fill', x: L.x, y: L.y }); F.filling = F.v < 1; F.v = min(1, F.v + RULE.fill * dt); }
  else { F.filling = false; if (!L.down && !L.air && K.tile(W, L.x, L.y) === '~' && F.v > RULE.floor) { F.v = max(RULE.floor, F.v - RULE.wet * dt); if (W.t > (F.hiss || 0)) { F.hiss = W.t + 1.4; K.say(W, 'steam', { x: L.x, y: L.y }); if (!F.damp) { F.damp = true; K.say(W, 'flame', { n: 'damp', x: L.x, y: L.y }); } } } else if (F.v < RULE.rest) F.v = min(RULE.rest, F.v + RULE.trickle * dt); }
  if (F.v > .3) F.low = false;
  if (!F.told && W.foes.some(f => f.awake && K.dist(f, L) < 5)) { F.told = W.t; K.say(W, 'flame', { n: 'first', x: L.x, y: L.y }); } if (F.told && !F.tag && W.t - F.told > 16 && W.heat > .1 && K.standing(W).length > 1) { F.tag = true; K.say(W, 'flame', { n: 'pass', x: L.x, y: L.y }); }
}

const HINTS = { first: 'You’re holding the lantern. Strike swings it. Every swing that lands uses a little light.', low: 'The light’s low. Strikes still work. Stand by a lit lamp to fill it.', pass: 'Swap friends and the lantern flies across. It burns whatever’s in between.', damp: 'Water puts the light down. Boards are dry.' };
root.Errand = { ID, QUEST, RULE, HINTS, build, flame, glow, blow, step };
if (typeof module !== 'undefined') module.exports = root.Errand;
})(typeof window === 'undefined' ? globalThis : window);
