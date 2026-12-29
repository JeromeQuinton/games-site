// The Royal Palace: words, teaching cards, what each event says and shows, and the pictures in the journal. Rules are in rules-palace.js, drawings in palace.js and royals.js.
(function (root) {
  const C = root.Core, S = root.Sprites, one = a => a[Math.floor(Math.random() * a.length)];
  const rug = (g, r = 32) => { g.fillStyle = '#d9b04a'; g.fillRect(-r, -r * 0.62, r * 2, r * 1.24); g.fillStyle = '#c1272d'; g.fillRect(-r + 4, -r * 0.62 + 4, r * 2 - 8, r * 1.24 - 8); };
  const sentry = o => g => { rug(g); S.guard(g, 'palace', { dir: 1.57, m: 0, t: 0, ...o }); };
  const band = (g, xs) => { let k = 0; for (const x of xs) { g.save(); g.translate(x, 4); S.folk(g, 'band', k++, { dir: 0, m: 1, t: 0.2 }); g.restore(); } };
  const lessons = ({ pic, who, me }) => ({
    sentry: ['A guard of honour', 'They can’t move, but they can hope. Never run on their carpet. To rob it, stand still on a corner until they salute, then help yourself. Anything else is the excuse they’re hoping for.', [who(sentry({ post: 1, act: 'itch', eyes: 1 }), 0, 14, 0.95)], 'When a boot comes up, run past the dotted line. Off the carpet isn’t far enough.'],
    herald: ['The herald', 'Come close and they take a deep breath. Then everybody on the floor hears about you. Get away first, or throw something down the trumpet.', [who((g, o) => S.folk(g, 'herald', 0, o), 0, 4, 1.4, { dir: 0, m: 0, t: 0, puff: 2 })]],
    parade: ['The Changing of the Guard', 'Don’t bump into the band. Slip into a space and stop: you march along with them, and nobody sees you. The golden carriage is in the middle.', [g => band(g, [-48, -26, 40, 62]), g => { g.translate(8, 4); S.thief(g, me(), { dir: 0, m: 1, t: 0.1, w: 0 }); }]],
    topPalace: ['Long Live You', 'Put the Crown on and every guard has to bow. But seven corgis want it back. If one takes it, catch that corgi, or throw something for it to fetch.', [pic('regalia', 0, -4, 1.4)]]
  });
  const event = (e, K) => {
    const o = e.o, g = e.g, run = K.run();
    if (e.type === 'itch') { K.buzz([12, 30, 12, 30, 12, 30, 20]); K.shake(0.1); if (e.why === 'toy') K.pop(g.x, g.y - 72, 'Litter!', '#ffb3a0'); else K.shout(g.x, g.y - 78, e.why === 'ran' ? 'Running?!' : 'Oh, YES!', '#fff', 26); if (run.stats.excuses < 3) K.hint('Run! Past the dotted line!', 3); }
    else if (e.type === 'bolt') { K.buzz(40); if (!e.prey) K.shake(0.25); }
    else if (e.type === 'skid') { K.pop(g.x, g.y - 60, one(['As you were.', 'Hmph.', 'So close.']), '#fff'); K.burst(g.x, g.y, 5); return true; }
    else if (e.type === 'attention') K.burst(g.x, g.y, 4);
    else if (e.type === 'salute') { K.buzz(20); K.shout(g.x, g.y - 78, 'Sir! Madam!', '#ffd95e', 24); if (run.stats.saluted < 3) K.hint('Saluting! Help yourself.', 3.4); }
    else if (e.type === 'trod') K.pop(g.x, g.y - 60, one(['Hmm.', 'Lovely walking.', 'Carry on.']), '#fff');
    else if (e.type === 'bonk' && (e.honour || e.parade || e.stunt === 'carpet')) { K.hold(0.12); K.shake(0.25); K.buzz(35); K.star(e.x, e.y - 66, 46); K.shout(e.x, e.y - 60, e.honour ? 'Sorry! Wrong one!' : e.parade ? 'Keep in step!' : 'Whoa!', '#ffd95e', 30); K.burst(e.x, e.y - 30, 12); return true; }
    else if (e.type === 'breath') { K.buzz([10, 60, 10, 60, 20]); K.pop(o.x, o.y - 66, 'Hhhhuuu…', '#fff'); }
    else if (e.type === 'announce') { K.hold(0.08); K.shake(0.35); K.buzz([60, 30, 90]); K.shout(o.x, o.y - 74, one(['A BURGLAR!', 'THE THIEF, YOUR MAJESTY!', 'NOW STEALING…']), '#ffd95e', 30); for (const r of [90, 170, 270]) K.add({ x: o.x, y: o.y - 20, r, t: 0, life: 0.6 }); }
    else if (e.type === 'phew') K.pop(o.x, o.y - 62, one(['…never mind.', 'Nobody, then.']), '#fff');
    else if (e.type === 'stuffed') { K.buzz(25); K.shout(o.x, o.y - 70, 'Mmmpf!', '#ffd95e', 30); K.burst(o.x, o.y - 30, 10); }
    else if (e.type === 'unroll') { K.hold(0.05); K.shake(0.3); K.buzz([30, 20, 60]); K.shout(e.x < 180 ? 90 : 270, e.y - 66, 'Mind your backs!', '#fff', 26); }
    else if (e.type === 'ta') { K.shout(e.x < 180 ? 60 : 300, e.y - 62, 'Ta-da!', '#ffd95e', 34); K.party(e.x, e.y - 14, 12); K.buzz(30); }
    else if (e.type === 'ranks') { K.pop(run.x, run.y - 66, 'In step', '#8ff0ea'); if (run.stats.ranks < 3) K.hint('Stop, and you march along unseen.', 3.2); }
    else if (e.type === 'double') { K.shake(0.3); K.buzz([40, 30, 40]); K.shout(180, 150, 'Double time!', '#ffd95e', 34); }
    else if (e.type === 'trodden' || e.type === 'cuffed') { K.star(run.x, run.y - 68, 38, '#ffd9d2'); K.hold(0.12); K.shake(0.45); K.buzz([60, 40, 90]); K.shout(run.x, run.y - 50, e.type === 'trodden' ? 'Left, right, ow!' : 'Give it back!', '#ff8a9d', 30); K.burst(run.x, run.y, 14); return true; }
    else if (e.type === 'boss' && o.id === 'crown') { K.hold(0.2); K.shake(0.3); K.buzz([40, 30, 60]); K.shout(180, 190, 'All rise!', '#ffd95e', 44); return true; }
    else if (e.type === 'bow') { K.pop(g.x, g.y - 52, one(['Your Majesty!', 'Ma’am. Sir. Ma’am.', 'Long live you!']), '#fff'); return true; }
    else if (e.type === 'snatch') { K.buzz([50, 30, 50]); K.shake(0.3); K.shout(e.c.x, e.c.y - 46, 'Yoink!', '#ff8a9d', 34); K.hint('A corgi has the Crown. Catch it!', 3); }
    else if (e.type === 'chew') K.pop(e.c.x, e.c.y - 40, one(['Nom. Nom.', 'Crunch.', 'Mine. Chewy.']), '#fff');
    else if (e.type === 'recrown') { K.buzz([20, 20, 40]); K.shout(e.x, e.y - 70, 'Long live you!', '#ffd95e', 32); K.party(e.x, e.y - 14, 16); }
    else if (e.type === 'fetch' && e.n) { K.pop(e.x, e.y - 30, 'Fetch!', '#fff'); K.burst(e.x, e.y, 8); return true; }
    else if (e.type === 'slippers') K.pop(o.x, o.y - 70, 'One is gliding!', '#fff');
    else if (e.type === 'protocol') K.pop(o.x, o.y - 72, one(['Charmed.', 'After you. No, really.', 'Excellency!']), '#fff');
    else if (e.type === 'taste') K.pop(o.x, o.y - 70, one(['Mm. Not poisoned.', 'A little dry.', 'Needs salt.']), '#fff');
    return false;
  };
  (root.Houses = root.Houses || {}).palace = {
    notes: { parade: 'The band marches round the golden carriage. Cross where there’s a space.' }, top: 'The Crown is on its cushion. So are seven corgis.', prize: { carriage: 'the golden carriage' }, tips: { medal: 'A medal!' },
    nudge: { sentry: 'If a boot comes up, run past the dotted line.' },
    voice: { queen: 'Teddy!!', taster: 'My spoon!', ambassador: 'My signature!' }, lessons, event, woe: { 'Gave a guard an excuse': ['boot', 'You gave a guard of honour an excuse. They had polished that boot for years.', 'A guard of honour got to run at last. They cried a little.'] },
    once: F => [[F.guards.some(d => d.post), 'sentry']]
  };
  // ---- three things for Lord Vane, standing on 0,0
  if (root.Vane) { const { part, stroke, grad, oval } = root.Deco, INK = '#1c1019', E = 1.1, G = '#f0c04a'; root.Vane.add({
    // A velvet cushion with a brass horn where a tassel should be, and something to say.
    parper(g, l, t) {
      const q = 1 + Math.max(0, Math.sin(t * 1.6)) * 0.06; g.save(); g.scale(q, 2 - q); part(g, 'M-15 9 C-20 9 -19 4 -16 1 C-19 -4 -19 -9 -14 -8 C-6 -11 6 -11 14 -8 C19 -9 19 -4 16 1 C19 4 20 9 15 9 C6 7 -6 7 -15 9Z', grad(g, 0, -10, 0, 9, '#f28aa8', '#c23a63', '#8a2344'), [['M-13 -5 C-5 -8 5 -8 13 -5', '#ffc4d4', 1.8], ['M-15 5 C-6 3 6 3 15 5', '#6d1838', 1.4]], E);
      for (const [x, y] of [[-16.4, 8], [16.4, 8], [-15, -8]]) { oval(g, x, y, 3, 3, INK); oval(g, x, y, 2.1, 2.1, G); } oval(g, 0, -2, 2.4, 1.9, '#6d1838'); part(g, 'M12 -8 L17 -16 L15 -24 L28 -20 L20 -12 L15 -6Z', grad(g, 12, 0, 28, 0, '#ffe9a0', G, '#b87a1c'), [], E); g.restore();
      if (q > 1.03) for (const [x, y, r] of [[27, -26, 2.6], [31, -21, 1.9], [25, -31, 1.7]]) { oval(g, x, y, r + 0.9, r + 0.9, INK); oval(g, x, y, r, r, '#d8f0b0'); }
    },
    // It waves by itself, a little.
    waver(g, l, t) {
      part(g, 'M-9 10 C-9 5 9 5 9 10Z', '#6b3a2c', [['M-7 9 H7', G, 1.4]], E); g.save(); g.translate(0, 6); g.rotate(Math.sin(t * 2.2) * 0.13); stroke(g, 'M0 0 V-15', INK, 5.4); stroke(g, 'M0 0 V-15', '#a86a34', 3.2);
      part(g, 'M-7 -19 L-8 -13 H8 L7 -19Z', '#fffaf0', [['M-7.4 -14.6 H7.4', G, 1.8]], E); part(g, 'M-6 -19 C-8 -24 -7.6 -27 -7 -29 L-7.4 -37 C-7.4 -39.6 -4 -39.6 -3.8 -37 L-3.4 -31 L-3 -40 C-3 -42.6 0.6 -42.6 0.7 -40 L0.8 -31 L2 -39 C2.4 -41.4 5.4 -41 5.2 -38.4 L4.6 -29.6 L8 -33 C10 -34.8 12.4 -32.6 10.8 -30.4 L6.6 -23 L6 -19Z', grad(g, -8, 0, 11, 0, '#ffffff', '#f2ead8', '#b9ab8e'), [['M-3.4 -31 V-27 M0.8 -31 V-27 M4.4 -30 L4 -27', '#a4977a', 1.1]], E); oval(g, -5.4, -33, 2.3, 1.7, INK); oval(g, -5.4, -33, 1.5, 1.1, '#e0465e'); g.restore();
    },
    // One owner, four paws. The bone was her idea.
    minithrone(g) {
      part(g, 'M-12 10 V-24 C-12 -31 -6 -29 -5 -34 L0 -30 L5 -34 C6 -29 12 -31 12 -24 V10Z', grad(g, -12, 0, 12, 0, '#ffe9a0', G, '#b87a1c'), [], E); part(g, 'M-8.6 -4 V-21 C-8.6 -27 8.6 -27 8.6 -21 V-4Z', grad(g, 0, -26, 0, -4, '#5a74c8', '#26356b'), [], 0.9);
      stroke(g, 'M-3.6 -15 H3.6', '#fff6e2', 2.6); for (const k of [-1, 1]) for (const y of [-16.2, -13.8]) oval(g, k * 4.4, y, 1.7, 1.7, '#fff6e2');
      part(g, 'M-12 -4 C-6 -7 6 -7 12 -4 V1 H-12Z', '#c23a63', [['M-10 -3.4 C-5 -5.6 5 -5.6 10 -3.4', '#ffc4d4', 1.3]], E); for (const k of [-1, 1]) part(g, `M${k * 11} 10 V-7 C${k * 11} -11 ${k * 17} -11 ${k * 17} -7 V10Z`, grad(g, k * 11, 0, k * 17, 0, '#ffe9a0', '#c8861c'), [], E); part(g, 'M-12 1 H12 V6 H-12Z', G, [['M-9 3.6 H9', '#8a5a14', 1.1]], E);
    }
  }, { parper: 34, waver: 48, minithrone: 44 }); }
  if (C.PLUG.palace) C.HERALD = C.PLUG.palace.HERALD; // for the drawing: how long a breath takes
})(globalThis);
