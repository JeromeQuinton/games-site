// The Grand Library on screen: its cards, its notes on the stairs, and what you see and feel when things happen there. Rules are in rules-library.js, drawings in library-room.js and library-folk.js.
(() => {
  const any = a => a[Math.floor(Math.random() * a.length)], ring = (S, x, y, r) => S.add({ x, y, r, t: 0, life: 0.6 }), paper = (x, y, n, S) => { for (let i = 0; i < n; i++) S.spark(x, y, i % 3 ? '#fff6dc' : '#e8d3a0', 150, 0.9, 4); };
  const shelf = (g, open) => { const f = Scenery.PLACES.library && Scenery.PLACES.library.blocks.slide; if (f) f(g, { x: -20 + 40 * open, y: -14, w: 40, h: 18, look: 'slide', slide: { x0: -20, way: 1, open, near: 1 } }, 0.4); };
  const lessons = K => ({
      echo: ['Shh! It’s a library', 'Every noise counts double, so the ring round your feet is twice as big, and guards inside it come to look. Short drags keep it small. Thrown loot calls them from twice as far.', [g => { g.translate(0, -8); g.scale(0.9, 0.9); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -14, 62, 40, 0, 0, 7); g.stroke(); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(0, -14, 31, 20, 0, 0, 7); g.stroke(); g.globalAlpha = 1; Sprites.thief(g, K.me(), { face: 'down', m: 0, t: 0, w: 3 }); }]],
      slide: ['Shelves that slide', 'Run at a bookcase with a lit lamp. It slides aside for you without a sound, then shuts behind you. Guards have to go round. Anyone right on your heels gets shut in.', [g => { g.translate(-14, -4); g.scale(1.2, 1.2); shelf(g, 0.55); g.translate(-14, 22); Sprites.thief(g, K.me(), { dir: -Math.PI / 2, m: 1, t: 0.1, w: 3 }); }]],
      librarian: ['The Head Librarian', 'Make a noise near her, or bring a chase past, and she draws breath. Then: SHHH! Guards freeze for over two seconds. You only stop for a moment.', [g => { g.save(); g.translate(-28, 10); g.scale(0.95, 0.95); Sprites.folk(g, 'librarian', 0, { dir: 0, m: 0, t: 0, state: 'shh', u: 0.4 }); g.restore(); g.translate(30, 10); g.scale(0.92, 0.92); Sprites.guard(g, 'library', { dir: Math.PI, m: 0, t: 0, shush: true }); }]],
      stacks: ['The Moving Stacks', 'Go through the gaps. A shelf flashes its lamp before it moves. Get squeezed between two and you drop something. Take the dictionary and they speed up.', [K.pic('dictionary', 0, -6, 1.5)]],
      topLibrary: ['The Restricted Section', 'Lift the last page and the Bookworm wakes. It can’t see, but it hears every step. When the floor cracks, move away. Tiptoe and it loses you. Throw something and it goes there.', [K.pic('lastpage', 0, -6, 1.4)]]
  });
  // Hits of this building's own get their own words. Returning true stops the usual ones.
  const LOST = { squeezed: 'Squeezed!', bitten: 'Chomp!', pressed: 'Flattened!' }, bonk = e => e.filed ? 'Filed!' : e.worm ? 'Chomp!' : { book: 'Page turner!', pressed: 'Pressed!' }[e.stunt];
  const DO = {
    bonk: (e, S) => { const say = bonk(e); if (!say) return; S.hold(0.12); S.shake(0.2); S.buzz(35); S.star(e.x, e.y - 66, 46); S.shout(e.x, e.y - 60, say, '#ffd95e', 32); S.burst(e.x, e.y - 30, 12); return true; },
    boss: (e, S) => { S.hold(0.2); S.shake(0.5); S.shout(180, 200, 'Is that… dinner?', '#d6f59a', 34); return true; },
    throw: (e, S) => { ring(S, e.x, e.y, 235); },
    slide: (e, S) => { S.buzz(8); if (!S.seen('slide')) S.hint('It opens for you, not for guards.', 4); }, shelfshut: (e, S) => { if (e.me) { S.burst(e.x, e.y, 4); S.buzz(12); } },
    stacks: (e, S) => { S.hold(0.18); S.shake(0.4); S.buzz([40, 30, 60]); S.after(300, () => S.shout(180, 250, 'RUN!', '#ffd95e', 64)); S.hint('The shelves are speeding up. Get to the stairs!', 4); },
    dive: (e, S) => { S.shake(0.3); S.burst(e.x, e.y, 16); }, wormhear: (e, S) => S.pop(e.x, e.y - 40, 'Mm? Dinner?', '#d6f59a'),
    chomp: (e, S) => { S.shake(0.35); S.buzz([40, 20, 30]); S.burst(e.x, e.y, 14); paper(e.x, e.y - 14, 10, S); }, gulp: (e, S) => S.shout(e.x, e.y - 76, 'Gulp!', '#d6f59a', 28),
    burp: (e, S) => { S.shout(e.x, e.y - 76, any(['Burrrp!', 'Pardon me!', 'Tastes of chapter two.']), '#d6f59a', 28); S.buzz(20); },
    breath: (e, S) => S.pop(e.x, e.y - 74, 'Hhhhh…', '#fff'),
    shh: (e, S) => { S.shout(e.x, e.y - 76, 'SHHHH!', '#fff', 44); ring(S, e.x, e.y - 20, 150); S.buzz([30, 20, 60]);  },
    curl: (e, S) => S.buzz([10, 40, 10, 40, 15]), pageturn: (e, S) => { S.shake(0.15); paper(e.x, e.y - 20, 8, S); }, pagedown: (e, S) => { S.shake(0.2); S.burst(e.x, e.y, 8); }, theend: (e, S) => { S.shake(0.25); S.burst(e.x, e.y, 14); S.shout(e.x, e.y - 40, 'The End', '#ffd95e', 30); },
    flung: (e, S) => { S.shout(e.x, e.y - 60, 'Plot twist!', '#ffd95e', 34); S.buzz(30); },
    idea: (e, S) => S.pop(e.o.x, e.o.y - 74, any(['Ooh, that’s good.', 'I must write that down.', 'Chapter nine!', '…said the thief…']), '#fff'), pounce: (e, S) => S.pop(e.o.x, e.o.y - 60, 'Prrrt?', '#fff')
  };
  for (const id in LOST) DO[id] = (e, S) => { const me = S.run(); S.star(me.x, me.y - 68, 38, '#ffd9d2'); S.hold(0.14); S.shake(0.5); S.buzz([60, 40, 90]); S.shout(me.x, me.y - 50, LOST[id], '#ff8a9d', 34); S.burst(me.x, me.y - 14, 16); if (e.lost) S.hint('You dropped something. Go back for it, or run?', 4); return true; };
  // Caught: what the noise had to do with it, and the way out this building has.
  const why = (g, run) => run.floor.echo && !g.dog && !g.thing && g.mode === 'look' && g.why === 'steps' ? 'A guard heard you. In a library every noise counts double.' : '';
  const tip = (g, run) => !run.floor.echo || g.dog || g.thing ? '' : g.mode === 'look' && g.why === 'steps' ? 'Your ring is twice as big here. Short drags keep it off the guards.' : g.mode === 'chase' && run.floor.blocks.some(b => b.slide) ? 'Run at a shelf with a lit lamp. It lets you through, and guards have to go round.' : '';
  window.Houses = window.Houses || {};
  window.Houses.library = {
    notes: { stacks: 'The shelves slide on rails. Go through a gap, but watch for a flashing lamp.' }, top: 'The last page of a famous mystery. Something large is curled up round it.', prize: {}, folk: { librarian: 'the Head Librarian' },
    nudge: { echo: 'Short drags keep your ring off the guards.' }, why, tip,
    voice: { novelist: 'My quill!', cat: 'MRRROW!', professor: 'OVERDUE!' }, lessons,
    once: F => [[F.echo && F.guards.length, 'echo'], [F.blocks.some(b => b.slide), 'slide']],
    event: (e, S) => Object.hasOwn(DO, e.type) && DO[e.type](e, S) === true
  };
  // The painted scenes on found bags: how a thief was caught in here. See mishap.js for what k can draw.
  const shelfOf = (k, x) => k.R ? k.R(x - 27, -58, 54, 59, '#6b3f24', 2, [[`M${x - 24} -39 H${x + 24} M${x - 24} -20 H${x + 24}`, '#d9a856', 2]]) : 0, spines = (k, x) => { for (const y of [-41, -22, -3]) for (let i = 0; i < 6; i++) k.P(`M${x - 21 + i * 7} ${y} v${-11 - (i * 5 + y) % 4} h5.4 V${y}Z`, ['#a3233a', '#1f7f7f', '#d9964a', '#4a5f9a'][Math.abs(i * 3 + y) % 4]); }, books = (k, x) => { shelfOf(k, x); spines(k, x); };
  const ladder = (k, x) => { for (const [c, w] of [['#1c1019', 6.4], ['#c98a4a', 3.6]]) k.stroke(`M${x - 22} 1 L${x - 8} -72 M${x + 6} 1 L${x + 14} -72 M${x - 17} -15 H${x + 5} M${x - 14} -31 H${x + 8} M${x - 11} -47 H${x + 10} M${x - 9} -62 H${x + 12}`, c, w); };
  const woke = id => k => { books(k, 92); k.owner(id, 40, { chase: 1 }); k.me(-44, { face: 'side', run: 1, flip: 1, sack: 9 }); k.mark(0, -62, '!'); };
  (window.Mishaps = window.Mishaps || []).push({
    'Asked for true crime': [90, '', 'asking a guard for a book about burglars', k => { books(k, 100); k.guard(48, { loc: 'library', calm: 1 }); k.me(-40, { face: 'side', sack: 9 }); k.book(-14, -34); k.mark(8, -62, '?'); }],
    'Shushed. Then arrested': [86, 'was', 'being shushed very loudly', k => { books(k, -92); k.guard(46, { loc: 'library' }); k.me(-34, { sack: 0 }); k.bang(10, -56, 'SHHH!'); }],
    'Whispered too loudly': [78, '', 'whispering so loudly that the shelves shake', k => { k.torch(); books(k, -86); k.me(-34); k.bang(34, -52, 'PSST!'); k.rays(-34, -28, 28); }],
    'Read one more chapter': [88, '', 'deep in a book while a torch comes closer', k => { k.torch(); books(k, -88); k.chair(-20); k.book(-20, -28); k.mark(26, -58, '…'); }],
    'Overdue since 1953': [91, 'was', 'under a teetering pile of overdue books', k => { k.torch(); books(k, 66); k.me(-26, { sack: 0 }); for (let i = 0; i < 4; i++) k.P(`M${-44 + i % 2 * 4} ${-50 - i * 6} h34 v-5.4 h-34Z`, ['#a3233a', '#1f7f7f', '#d9964a', '#4a5f9a'][i]); k.mark(16, -52, '!'); }],
    'Sneezed in the quiet bit': [83, '', 'sneezing between silent bookshelves', k => { k.torch(); books(k, -90); k.me(-30); k.bang(42, -52, 'ATCHOO!'); k.puff(-52); }],
    'Read the lesson aloud': [80, '', 'reading aloud to a cross professor', k => { k.owner('professor', 44); k.me(-34, { sack: 0 }); k.book(-34, -26); k.mark(6, -58, '!'); k.notes(-80, -48); }],
    'Walked under a ladder': [85, '', 'walking under a very tall ladder', k => { k.torch(); books(k, -84); ladder(k, -8); k.me(-12, { face: 'side', run: 1, sack: 0 }); k.mark(38, -54, '!'); }],
    'Asked for tractor books': [89, '', 'asking the cat where the tractor books are', k => { k.owner('cat', 50); k.me(-40, { face: 'side', sack: 0 }); k.book(-14, -30); k.mark(4, -60, '?'); k.tuft(-74); }],
    'Startled by a page': [92, 'was', 'jumping at the turn of a page', k => { k.torch(); books(k, -92); k.me(-36, { y: -12, sack: 0 }); k.rays(-36, 0, 16); k.table(26); k.book(26, -32); k.bang(66, -56, 'FLIP!', 0.8); }],
    'Nodded off at page two': [84, '', 'asleep behind an open book', k => { k.torch(); books(k, -88); k.chair(-20); k.book(-20, -26); k.zzz(14, -48); }],
    'Woke the novelist': [74, '', 'running from a cross novelist', woke('novelist')], 'Woke the library cat': [82, '', 'running from a very large cat', woke('cat')], 'Woke the professor': [72, '', 'running from a furious professor', woke('professor')]
  });
})();
