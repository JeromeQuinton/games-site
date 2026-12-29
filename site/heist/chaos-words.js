// The chain-reaction floor's words and feel. The rules are in chaos.js.
((root) => {
  const GOLD = '#ffd95e', MINT = '#8ff0ea', CREAM = '#fff6e2', inside = (v, a = 66, b = 294) => Math.max(a, Math.min(b, v)), high = y => Math.max(44, y);
  const NAME = { chandelier: 'Chandelier', trolley: 'Dessert trolley', cake: 'Wedding cake', champagne: 'Champagne tower', screens: 'Painted screens', piano: 'Grand piano', jelly: 'Jelly', waiter: 'Best plates', grand: 'The grand chandelier' };
  const TELL = { cake: 'It’s leaning...', waiter: 'Whoa, whoa...', piano: 'The brake’s off!' }, BANG = { trolley: 'CLATTER!', cake: 'SPLAT!', champagne: 'FIZZ!', screens: 'FLOMP!', piano: 'KER-PLONG!', jelly: 'GLOOP!', waiter: 'SMASH!', chandelier: 'CRASH!' }, COUNT = { 5: 'Oh dear!', 9: 'Not the china!', 14: 'EVERYTHING?!' };
  const OOF = ['Waaah!', 'Not again!', 'Mother!', 'I quit!', 'My good hat!'], WASNT = ['It was like that.', 'Wasn’t me.', 'Nobody saw that.', 'It slipped.'];
  const later = (S, ms, f) => { const r = S.run(); S.after(ms, () => { if (S.run() === r) f(); }); }; // never into the next room
  const count = (e, S) => { if (COUNT[e.n]) later(S, 150, () => S.shout(180, e.y < 320 ? 520 : 110, COUNT[e.n], GOLD, 38)); }, sum = S => S.hint(`Damage so far: ${S.n(S.run().floor.chaos.damage)}`, 4);
  let said = -9;
  const EVENTS = {
    chaosTell(e, S) { S.buzz(12); if (TELL[e.kind] && e.n < 5) S.pop(inside(e.x, 92, 268), high(e.y - 74), TELL[e.kind], CREAM); count(e, S); },
    chaosRoll() {}, chaosPop(e, S) { S.buzz(10); S.pop(inside(e.x), high(e.y - 60), 'Pop!', CREAM); }, chaosFall(e, S) { S.buzz(8); S.shake(0.08); },
    chaosHit(e, S) { S.hold(0.07); S.shake(Math.min(0.45, (e.kind === 'piano' ? 0.34 : 0.18) + e.n * 0.015)); S.buzz([30, 20, 45]); S.burst(e.x, e.y - 14, 12 + Math.min(12, e.n)); S.star(e.x, e.y - 34, 40 + Math.min(20, e.n * 2)); { const w = BANG[e.kind] || 'CRASH!', z = Math.min(40, 27 + e.n), m = w.length * z * 0.31 + 12; S.shout(inside(e.x, m, 360 - m), high(e.y - 32), w, '#fff', z); } sum(S); },
    chaosBowl(e, S) { S.hold(0.05); S.shake(0.12); S.buzz(20); S.star(e.x, e.y - 40, 30); if (!(Math.abs(S.run().time - said) < 0.8)) { said = S.run().time; S.shout(inside(e.x), high(e.y - 92), OOF[e.n % OOF.length], CREAM, 20); } count(e, S); },
    chaosThud(e, S) { S.shake(0.12); S.buzz(18); if (!S.calm()) for (let i = 0; i < 6; i++) S.spark(e.x, e.y, '#e8dcc0', 70, 0.4, 3); },
    chaosHat(e, S) { S.hold(0.05); S.buzz(25); S.burst(e.x, e.y - 34, 10); if (e.g) { S.shout(inside(e.x, 100, 260), high(e.y - 66), 'Who put the lights out?', '#fff', 18); count(e, S); } else { S.shout(inside(e.x, 90, 270), high(e.y - 70), 'You’re a cake!', MINT, 26); S.hint('Nobody can see you under there. Run!', 3); } },
    chaosSlip(e, S) { S.buzz(15); if (!e.g) S.shout(inside(e.x), high(e.y - 56), 'Wheee!', MINT, 26); },
    chaosBoing(e, S) { S.buzz([10, 15, 25]); S.shout(inside(e.x), high(e.y - 60), 'BOING!', '#ff9fc4', 32); count(e, S); },
    chaosOuch(e, S) { S.shake(0.25); S.buzz([50, 30, 60]); S.star(e.x, e.y - 60, 36); S.shout(inside(e.x), high(e.y - 60), 'Ow!', '#ff9d8a', 30); if (e.lost) S.hint('You dropped something. Go back for it, or run?', 3); },
    chaosHush(e, S) { S.buzz([10, 600, 10, 600, 10]); later(S, 500, () => S.shout(180, 300, 'Uh-oh...', CREAM, 34)); },
    chaosBig(e, S) { said = S.run().time; S.hold(0.2); S.shake(0.8); S.buzz([80, 40, 160]); S.burst(e.x, e.y - 10, 30); if (!S.calm()) for (let i = 0; i < 30; i++) S.spark(e.x, e.y - 20, ['#fff6e2', '#ffd95e', '#bfe3ff'][i % 3], 250, 1, 4); S.shout(180, high(e.y - 70), 'KER-RASHHH!', GOLD, 44); sum(S); },
    chaosTing(e, S) { later(S, 340, () => S.pop(e.x, e.y - 18, 'ting', CREAM)); },
    chaosMutter(e, S) { S.shout(inside(e.x, 100, 260), high(e.y - 82), 'Mm... keep it down.', CREAM, 22); },
    chaosEnd(e, S) { const r = S.run(); if (e.n > 4) later(S, 1000, () => S.shout(inside(r.x, 90, 270), high(r.y - 62), WASNT[e.n % WASNT.length], MINT, 22)); later(S, e.n > 4 ? 2100 : 200, () => S.shout(180, 180, `${e.n} in one go!`, GOLD, 34)); }
  };
  // What it all cost, for the end of the floor.
  const bill = chaos => ({ rows: Object.entries(chaos.bill).map(([k, n]) => [`${NAME[k]}${n > 1 ? ` × ${n}` : ''}`, n * root.Chaos.COST[k]]).sort((a, b) => b[1] - a[1]), total: chaos.damage, spoon: !!chaos.spoon, door: !!chaos.door, best: Math.max(chaos.best, chaos.chain.n), people: chaos.people });
  const LESSONS = () => ({
    chaos: ['The Wedding Breakfast', 'Everything here falls over, and takes something else down with it. Run into things and see. Or walk past slowly, and nothing moves.', [g => pair(g)]]
  });
  const ART = root.ChaosArt, thing = (g, kind, x, y, k, more) => { g.save(); g.translate(x, y); g.scale(k, k); ART.things[kind](g, { kind, x: 0, y: 0, mode: 'idle', t: 0, secs: 1, dir: 0, k: 0, wob: 0, ...more }, 0, true); g.restore(); };
  const pair = g => { thing(g, 'cake', 24, 8, 0.72, {}); thing(g, 'trolley', -30, 10, 0.8, {}); };
  if (root.Chaos && ART && ART.things) {
    const own = f => g => { g.save(); try { f(g); } finally { g.restore(); } }, on = (r, F) => !!F.chaos, met = kind => (r, F) => !!F.chaos && (F.chaos.bill[kind] > 0 || F.chaos.things.some(o => o.kind === kind && o.mode !== 'idle'));
    (root.Hideouts = root.Hideouts || []).push({ id: 'hotel', journal: [
      { id: 'breakfast', group: 'traps', from: 'floor 3, on some nights', name: 'The Wedding Breakfast', line: 'The happy couple have asked for separate bills.', know: 'Run into something and it hits the next thing. Walk, and nothing moves. The longer the chain, the bigger the tip.', see: on },
      { id: 'jelly', group: 'handy', from: 'floor 3, at the wedding breakfast', name: 'Giant jelly', line: 'Strawberry and lime. Load-bearing.', know: 'Run at it and it throws you clear over the furniture. It gives up after three goes.', see: (r, F) => !!F.chaos && F.chaos.things.some(o => o.kind === 'jelly' && o.hits < 3) },
      { id: 'icing', group: 'traps', from: 'floor 3, at the wedding breakfast', name: 'Spilt icing', line: 'It was going to say Congratulations.', know: 'You slide on it, and so does anybody chasing you.', see: (r, F) => !!F.chaos && F.chaos.mess.some(m => m.kind === 'icing') },
      { id: 'grandlight', group: 'traps', from: 'floor 3, at the wedding breakfast', name: 'The grand chandelier', line: 'Two hundred candles and one bolt.', know: 'It waits for ten things to fall. When the room goes quiet, stay out of the gold ring.', see: met('grand') }
    ] });
    const art = { breakfast: own(g => pair(g)), jelly: own(g => thing(g, 'jelly', 0, 8, 1.1, { hits: 3, boing: 0 })), icing: own(g => { g.translate(0, -6); g.scale(1.9, 1.9); ART.mess.icing(g, { kind: 'icing', x: 0, y: 0, r: 21, k: 0, uses: 4 }, 0, true); }), grandlight: own(g => { g.translate(0, 34); g.scale(0.5, 0.5); ART.things.chandelier(g, { kind: 'chandelier', big: true, x: 0, y: 0, mode: 'idle', t: 0, secs: 1, dir: 0, k: 0, wob: 0 }, 0, true); }) };
    if (root.Pages) Object.assign(root.Pages.PIC, art); else (root.Portraits = root.Portraits || []).push(() => art);
  }

  // Up the stairs and out: the door frame falls off the wall behind you, then the bill, a line at a time. The stairs are already behind it and the run is already saved, so closing the game here loses nothing.
  // G: { run(), still(), back(), el, some, n, sound(name, o), event(e), shake(s), buzz(p), spark(...), shout(...) } from game.js.
  function leave(G) {
    const run = G.run(), S = run && run.floor.chaos; if (!S || !S.damage || S.left && S.billed === S.damage) return false; S.left = true; S.billed = S.damage; const D = S.door = { t: 0, wait: 0.55, fall: 0.6 }, box = document.getElementById('wreck'), still = G.still(), going = () => G.run() === run && !box.hidden; box.hidden = false; box.className = 'screen quiet'; box.replaceChildren(); box.focus({ preventScroll: true });
    let then = performance.now(), said = 0, open = false, timer = 0; const done = () => { clearTimeout(timer); box.onclick = null; box.hidden = true; box.replaceChildren(); if (G.run() === run) G.back(); };
    const step = () => {
      if (open || !going()) return; const now = performance.now(); D.t += Math.min(0.05, (now - then) / 1000); then = now;
      if (said < 1 && D.t >= D.wait) { said = 1; G.event({ type: 'chaosDoor', k: 0, x: run.x }); }
      if (said < 2 && D.t >= D.wait + D.fall) { said = 2; G.event({ type: 'chaosDoor', k: 1, x: run.x }); G.shake(0.7); G.buzz([80, 40, 60]); if (!still) for (let i = 0; i < 16; i++) G.spark(run.x + (i % 8 - 4) * 9, run.y + 30, '#e8dcc0', 120, 0.7, 4); }
      if (said < 3 && D.t >= D.wait + D.fall + 0.7) { said = 3; G.shout(180, 150, 'Sorry!', MINT, 34); }
      if (D.t >= D.wait + D.fall + 1.5) return show(); requestAnimationFrame(step);
    };
    const show = () => {
      if (open || !going()) return; open = true; D.t = 9; const B = bill(S), { el, n, some } = G, d = el('div', 'card receipt'), rows = []; d.append(el('strong', '', 'The hotel’s bill'));
      const list = [...B.rows, ...(B.people ? [[`${some(B.people, 'person', 'people')} knocked over`, 'Priceless']] : []), ...(B.spoon ? [['One teaspoon', 2]] : []), ['The door, on the way out', 85]], total = B.total + (B.spoon ? 2 : 0) + 85;
      for (const [k, c] of list) { const r = el('p'); r.append(el('span', '', k), el('b', '', typeof c === 'number' ? n(c) : c)); d.append(r); rows.push(r); }
      const s = el('p', 'owed'), stamp = el('i', 'stamp', 'NOT PAID'), go = el('button', '', 'Carry on'); s.append(el('span', '', 'Damage'), el('b', '', n(total))); d.append(s, stamp); go.onclick = e => { e.stopPropagation(); done(); };
      box.className = 'screen'; box.onclick = null; box.replaceChildren(d, go); go.focus({ preventScroll: true }); const all = [...rows, s, stamp]; let moved = false; box.addEventListener('pointerdown', () => { moved = true; }, { once: true }); if (!still) all.forEach(r => r.classList.add('wait'));
      const next = i => { if (!d.isConnected || !going()) return; const r = all[i]; r.classList.remove('wait'); if (!moved) (r === stamp ? s : r).scrollIntoView({ block: 'nearest' }); G.sound(r === stamp ? 'ch-stamp' : r === s ? 'ch-total' : 'ch-line', { k: i }); if (r === stamp) G.buzz(60); if (i + 1 < all.length) timer = setTimeout(next, r === s ? 650 : rows.length > 7 ? 150 : 210, i + 1); };
      if (still) { G.sound('ch-total'); G.sound('ch-stamp', { at: 0.6 }); s.scrollIntoView({ block: 'nearest' }); } else timer = setTimeout(next, 300, 0);
    };
    box.onclick = () => { if (D.t > 0.4) show(); }; step(); return true;
  }
  root.ChaosWords = { event(e, S) { const r = S.run(); if (!r || !r.floor.chaos || !Object.hasOwn(EVENTS, e.type)) return false; EVENTS[e.type](e, S); return true; }, lessons: LESSONS, notes: { chaos: 'Everything in here falls over.' }, tips: { chaos: 'What a mess!' }, bill, leave };
})(globalThis);
