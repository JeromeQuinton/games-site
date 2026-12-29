// The Unreliable Museum: the words, shakes and sparks for what the exhibits do. Loaded after the drawings. FickleWords.event returns true when it has dealt with an event.
((root) => {
  const WARN = { case: 'Wobble…', armour: 'Creeeak…', bear: 'Hug?', mummy: 'Rattle…' }, GO = { armour: 'Clang!' }, DOWN = { statue: 'Bless you!', case: 'Mind out!', armour: 'Clonk!', bear: 'Hug!', mummy: 'Where am I?' };
  const event = (e, S) => {
    const x = Math.max(52, Math.min(308, e.x || 0));
    if (e.type === 'un-warn') { if (!e.n) S.buzz(12); if (WARN[e.id]) S.shout(x, e.y - 58, WARN[e.id], '#fff6e2', 22); }
    else if (e.type === 'un-go') { const t = GO[e.id]; if (t) { S.shout(x, e.y - 62, t, '#ffd95e', 34); S.shake(0.2); S.burst(e.x, e.y - 24, 8); } else if (e.id === 'statue') S.shake(0.2); }
    else if (e.type === 'un-stop') S.burst(e.x, e.y + 8, 5);
    else if (e.type === 'un-ouch') { S.hold(0.1); S.shake(0.4); S.buzz([50, 30, 50]); S.star(e.x, e.y - 60, 40); S.burst(e.x, e.y - 14, 14); S.shout(x, e.y - 50, e.lost ? 'Dropped something!' : 'Ouch!', '#ff9d8a', 24); }
    else if (e.type === 'un-me') { if (e.id === 'bear') { S.buzz(40); S.shout(x, e.y - 66, 'Got you!', '#ffd95e', 28); } else if (e.id === 'statue') { S.shake(0.3); S.buzz([40, 30, 40]); } }
    else if (e.type === 'un-pop') { S.burst(e.x, e.y - 14, 12); if (e.me) { S.buzz(30); S.shout(x, e.y - 56, 'Out the other side!', '#8ff0ea', 24); } }
    else if (e.type === 'bonk' && e.un) { S.hold(0.1); S.shake(0.2); S.buzz(35); S.star(e.x, e.y - 66, 42); S.burst(e.x, e.y - 30, 10); S.shout(x, e.y - 60, DOWN[e.un], '#ffd95e', 28); }
    else return false;
    return true;
  };
  // One exhibit, standing in a picture with its foot at 0,0. z is the size, o is what the rules would say about it.
  const show = (o, z = 0.72) => g => {
    g.save(); try {
      g.scale(z, z); const list = [], run = { x: 0, y: 0, floor: { fickle: { t: 0, things: [{ x: 0, y: 0, k: 0.5, n: 0, way: 1, dir: Math.PI / 2, moving: 0, at: { x: 34, y: 4 }, from: 0, to: 105, ...o }] } } };
      for (const k of root.Fickle) k.draw(g, (y, f) => list.push([y, f]), run, 0.3, true); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    } finally { g.restore(); }
  };
  const PIC = { 'un-statue': show({ id: 'statue', mode: 'warn', y: -6 }), 'un-case': show({ id: 'case', mode: 'warn', y: -8 }), 'un-armour': show({ id: 'armour', mode: 'warn', x: -8 }), 'un-bear': show({ id: 'bear', mode: 'warn', k: 0.6 }), 'un-mummy': show({ id: 'mummy', mode: 'warn', at: { x: 0, y: 50 } }) };
  const at = (g, x, y, z, f) => { g.save(); g.translate(x, y); g.scale(z, z); f(g); g.restore(); };
  const lessons = me => ({ fickle: ['The Unreliable Museum', 'The exhibits move! Each one gives a warning first, so step aside. Guards get caught out too.', [g => { at(g, -30, 8, 1.08, PIC['un-statue']); at(g, 28, 8, 1.08, PIC['un-bear']); }]] });
  if (root.Unreliable && root.UnreliableArt && root.UnreliableBear) {
    const see = (id, d) => (r, F) => !!F.fickle && F.fickle.things.some(o => o.id === id && Math.hypot(o.x - r.x, o.y - r.y) < d), from = 'floor 6, on some nights';
    (root.Hideouts = root.Hideouts || []).push({ id: 'museum', journal: [
      { id: 'un-statue', group: 'traps', from, name: 'Sneezing statue', line: 'Two thousand years old and still no handkerchief.', know: 'Its nose twitches first. The sneeze blows over everybody inside the circle, and guards come to look.', see: see('statue', 110) },
      { id: 'un-case', group: 'traps', from, name: 'Rolling case', line: 'The best loot in the room, and it knows.', know: 'It wobbles, then rolls the way the arrows point and flattens anyone on its road. Rob it while it’s parked.', see: see('case', 130) },
      { id: 'un-armour', group: 'traps', from, name: 'Helpful armour', line: 'Holds the door. Then the axe. Then a grudge.', know: 'It creaks and lifts the axe before it drops. Lead a guard underneath, and keep walking.', see: see('armour', 100) },
      { id: 'un-bear', group: 'traps', from, name: 'Stuffed bear', line: 'Stuffed with straw, and with feelings.', know: 'It follows whoever isn’t looking, and stands still when you face it. If it catches a guard, they get the hug.', see: see('bear', 130) },
      { id: 'un-mummy', group: 'traps', from, name: 'Mummy cases', line: 'One mummy, two front doors.', know: 'Stand in front of one and you come out of the other. A guard who follows comes out dizzy.', see: see('mummy', 110) }
    ] });
    (root.Mishaps = root.Mishaps || []).push({
      'Given away by a sneeze': [84, 'was', 'saying bless you to a statue', k => { k.at(-34, 0, () => PIC['un-statue'](k.g)); k.me(6, { face: 'side', flip: 1 }); k.guard(50); k.mark(30, -66, '!'); }],
      'Given away by a stuffed bear': [86, 'was', 'being hugged by a stuffed bear', k => { k.at(-34, 0, () => PIC['un-bear'](k.g)); k.me(4); k.guard(50); k.mark(28, -66, '!'); }]
    });
    if (root.Pages) Object.assign(root.Pages.PIC, PIC); else (root.Portraits = root.Portraits || []).push(() => PIC);
  }
  root.FickleWords = { event, lessons, notes: { fickle: 'The exhibits move. Watch for the warning, then step aside.' } };
})(globalThis);
