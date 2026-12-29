// What the game says about the Showstopper, the theatre's floor 4 on some nights: its events, its teaching card, its journal pages and their pictures. Loaded after the drawings and before game.js.
(root => {
  const GOLD = '#ffd95e', MINT = '#8ff0ea', inside = (v, a, b) => Math.max(a, Math.min(b, v)), told = new WeakSet(), TWIRL = ['Twirl!', 'And turn!', 'May I?', 'Wheee!', 'Mind my toes!'];
  const EVENTS = {
    encore(e, S) { S.hold(0.18); S.shake(0.4); S.buzz([40, 30, 60]); S.shout(180, 250, 'Encore!', GOLD, 58); S.hint('Got it! The way out opens in a moment. Hold on!', 4); },
    called() { /* the encore has just said it, and the top corner counts it down */ },
    arrived(e, S) { S.buzz(60); S.shout(180, 250, 'GO!', MINT, 72); S.hint('The way out is open. Get to the stairs!', 4); },
    mlamp(e, S, run) { S.star(run.x, run.y - 68, 38, '#ffd9d2'); S.hold(0.14); S.shake(0.5); S.buzz([60, 40, 90]); S.shout(inside(run.x, 70, 290), run.y - 50, 'Clang!', '#ff8a9d', 34); S.burst(run.x, run.y - 14, 16); if (e.lost) S.hint('You dropped something. Go back for it, or run?', 4); },
    mtwirl(e, S, run) { S.buzz([15, 40, 15]); S.shout(inside(run.x, 80, 280), run.y - 62, TWIRL[e.i % TWIRL.length], '#ffb3cf', 28); S.burst(run.x, run.y - 14, 8); },
    bonk(e, S) { if (!e.lamp) return false; S.hold(0.12); S.shake(0.2); S.buzz(35); S.star(e.x, e.y - 66, 46); S.shout(inside(e.x, 85, 275), e.y - 60, 'Lights out!', GOLD, 32); S.burst(e.x, e.y - 30, 12); },
    mbrass(e, S, run) { if (told.has(run.floor)) return; told.add(run.floor); S.hint('The star is down!', 3); }
  };
  const lamp = (g, x, y) => { g.fillStyle = '#ffe9a040'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = '#5a2c12'; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); };
  const own = f => g => { g.save(); try { f(g); } finally { g.restore(); } }, A = root.MusicalArt, ready = !!(root.Musical && A), was = (root.Houses = root.Houses || {}).theatre || {};
  if (!ready) return;
  root.Houses.theatre = { ...was,
    notes: { ...was.notes, musical: 'Everything moves in time with the tune. Watch for the glow.' },
    lessons: K => ({ ...(was.lessons ? was.lessons(K) : {}), musical: ['The Showstopper', 'Glowing paths show what moves next, in time with the tune. When all four lamps are lit, the star comes down. Take it, wait for the way out to open, then run!', [g => { for (const x of [-1, 1]) for (const y of [-52, 2]) lamp(g, x * 52, y); }, K.pic('star', 0, -8, 1.7)]] }),
    mood: (F, run) => F.musical && F.musical.beat < 0 ? 'Drum roll' : was.mood ? was.mood(F, run) : '',
    event(e, S) { const run = S.run(), f = run.floor.musical && Object.hasOwn(EVENTS, e.type) && EVENTS[e.type]; return f ? f(e, S, run) !== false : was.event ? was.event(e, S) : false; }
  };
  const near = (r, o, d) => Math.hypot(o.x - r.x, o.y - r.y) < d;
  (root.Hideouts = root.Hideouts || []).push({ id: 'theatre', journal: [
    { id: 'chandelier', group: 'traps', from: 'floor 4, on some nights', name: 'Swinging chandelier', line: 'Two hundred candles. Nobody has ever asked who lights them.', know: 'It leans back before it swings, and its path glows. A hit knocks two things out of your bag, but it flattens guards too.', see: (r, F) => !!F.musical && [0, 1].some(i => near(r, root.Musical.lampAt(F, i), 130)) },
    { id: 'chorus', group: 'traps', from: 'floor 4, on some nights', name: 'Chorus line', line: 'Five dancers, one routine, and no room for a sixth.', know: 'Slip between two of them when they land. A bump only spins you round, but guards close by come to look.', see: (r, F) => !!F.musical && root.Musical.lineAt(F).dancers.some(d => near(r, d, 90)) },
    { id: 'starlift', group: 'handy', from: 'floor 4, on some nights', name: 'Star’s lift', line: 'Even the star waits for a cue.', know: 'Watch the four lamps round it. When all four are lit it comes down, and stays down for a moment.', see: (r, F) => !!F.musical && near(r, root.Musical.M.lift, 110) }
  ] });
  const art = {
    chandelier: own(g => { g.translate(0, -23); A.lustre(g); }),
    chorus: own(g => { for (const [i, x] of [[0, -34], [1, 0], [2, 34]]) { g.save(); g.translate(x, 8); g.scale(0.92, 0.92); (i % 2 ? A.gent : A.girl)(g, i, 1, 1); g.restore(); } }),
    starlift: own(g => { g.save(); g.translate(0, -16); A.podium(g, 0); g.translate(0, -8); root.Scenery.item(g, { x: 0, y: 0, kind: 'star', on: false, v: 1 }, 1); g.restore(); for (const x of [-1, 1]) for (const y of [-52, 2]) lamp(g, x * 40, y); })
  };
  if (root.Pages) Object.assign(root.Pages.PIC, art); else (root.Portraits = root.Portraits || []).push(() => art);
  root.MusicalWords = { EVENTS };
})(globalThis);
