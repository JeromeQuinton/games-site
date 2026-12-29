// The Grand Wedding's words and screens: its cards, notes and shouts, and how each of its moments looks and feels. game.js reads this table; the rules are in rules-wedding.js.
((root) => {
  const HAT = '#ffd9e6', GOLD = '#ffd95e', MINT = '#8ff0ea', ICE = '#bfe3ff', WARM = '#ffb3a0', art = () => root.WeddingFolk || {}; // the drawings may not have arrived
  const at = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
  const eye = (g, x, y) => at(g, x, y, 1, () => { for (const [a, b, c] of [[15, 10.5, '#1c1019'], [12.4, 7.6, '#fff8e8'], [5.6, 5.6, '#6d9450'], [2.8, 2.8, '#1c1019']]) root.Sprites.oval(g, 0, 0, a, b, c); });
  // Things that happen often are only explained the first time in a run.
  const told = new WeakMap(), once = (run, id) => { const s = told.get(run) || new Set(); told.set(run, s); return !s.has(id) && !!s.add(id); };
  const ringed = (S, x, y, r, life = 0.5) => S.add({ x, y, r, t: 0, life }), inside = (v, a, b) => Math.max(a, Math.min(b, v));
  // How much of the swan is left, in words.
  const thawed = k => k > 0.95 ? 'still frozen' : k > 0.7 ? 'dripping' : k > 0.45 ? 'half melted' : 'mostly puddle';

  const EVENTS = {
    cover(e, S, run) { S.hold(0.08); S.shake(0.25); S.buzz([30, 30, 60]); S.shout(inside(run.x, 110, 250), run.y - 96, e.by ? 'They saw that!' : 'So much for that!', WARM, 26); if (once(run, 'cover')) S.hint('Your cover’s blown. Lose them for three seconds and you’re a guest again.', 5); },
    guest(e, S, run) { S.pop(inside(run.x, 60, 300), run.y - 96, 'A guest again', MINT); S.burst(run.x, run.y - 20, 12); S.buzz([15, 25, 15]); },
    shriek(e, S, run) { S.shake(0.3); S.buzz([50, 30, 70]); ringed(S, e.x, e.y - 16, 250, 0.7); if (once(run, 'shriek')) S.hint('A great-aunt saw you take it. The ushers are coming!', 4); },
    whirl(e, S, run) { S.buzz([25, 60, 15, 60, 15]); S.shout(inside(e.x, 70, 290), e.y - 84, 'Shall we?', HAT, 26); if (once(run, 'whirl')) S.hint('Push the way you want to fly.', 2.5); },
    flung(e, S) { S.buzz(25); S.shake(0.15); S.shout(inside(e.x, 60, 300), e.y - 62, 'Round we go!', GOLD, 34); S.burst(e.x, e.y - 10, 10); },
    whirled(e, S, run) { S.star(run.x, run.y - 68, 38, '#ffd9d2'); S.hold(0.1); S.shake(0.4); S.buzz([60, 40, 90]); S.shout(inside(run.x, 90, 270), run.y - 50, 'Mind my toes!', '#ff8a9d', 28); S.burst(run.x, run.y - 14, 14); if (e.lost) S.hint('You dropped something. Go back for it, or run?', 4); },
    polka(e, S) { S.hold(0.18); S.shake(0.4); S.buzz([40, 30, 60]); S.after(300, () => S.shout(180, 250, 'RUN!', GOLD, 64)); S.hint('The band has struck up a polka, and the swan is melting. Get to the stairs!', 4); },
    melt(e, S, run) { const left = Math.round(e.ice * 100), y = run.y - 82; if (!S.calm()) for (let i = 0; i < 3; i++) S.spark(run.x, run.y - 40, '#bfe9fb', 60, 0.6, 2.5); if (left === 50) S.pop(inside(run.x, 90, 270), y, `Half melted. Now ${S.n(e.v)}`, ICE); else if (left === 40) S.pop(inside(run.x, 90, 270), y, `Mostly puddle. Still ${S.n(e.v)}`, ICE); else if (left % 10 === 0) S.pop(inside(run.x, 90, 270), y, `Now ${S.n(e.v)}`, ICE); },
    smile(e, S, run) { S.hold(0.06); S.buzz([15, 20, 40]); ringed(S, e.x, e.y - 14, 175); S.burst(e.x, e.y - 40, 10); if (once(run, 'smile')) S.hint('Everybody’s posing. Go!', 3); },
    toss(e, S, run) { S.buzz([20, 100, 20, 100, 30, 80, 40]); S.shout(inside(e.x, 90, 270), Math.max(40, e.y - 84), 'Here it comes!', HAT, 24); if (once(run, 'toss')) S.hint('Here comes the bouquet. Stay out of its shadow!', 3); },
    catch(e, S) { S.shake(0.12); S.buzz(20); S.burst(e.x, e.y - 12, 16); S.shout(inside(e.x, 60, 300), e.y - 40, 'Catch it!', '#fff', 26); },
    heap(e, S) { if (!e.n) { S.burst(e.x, e.y - 10, 8); return; } S.shake(0.4); S.buzz([40, 20, 60]); for (let i = 0; i < 14; i++) S.spark(e.x, e.y - 14, ['#f2a7a4', '#fff8e8', '#6d9450'][i % 3], 170, 0.8, 4); S.shout(inside(e.x, 70, 290), e.y - 100, e.n > 1 ? 'Pile-up!' : 'Got it!', GOLD, 32); },
    stamp(e, S) { S.shake(0.12); S.buzz(15); ringed(S, e.x, e.y, 40, 0.35); },
    argue(e, S) { S.hold(0.1); S.shake(0.4); S.buzz([50, 30, 50]); S.star(e.x, e.y - 60, 56); S.shout(inside(e.x, 70, 290), Math.max(60, e.y - 40), 'My hat!', GOLD, 32); S.burst(e.x, e.y - 20, 20); S.hint('They’ve stopped to argue. Go!', 3); },
    // These two happen everywhere. Only the wedding's own kind gets its own words.
    boss(e, S) { if (e.o.id !== 'mothers') return false; S.hold(0.2); S.shake(0.5); S.shout(180, 200, 'I object!', '#ff9d8a', 40); },
    bonk(e, S) { if (e.stunt !== 'bouquet') return false; S.shake(0.2); S.burst(e.x, e.y - 30, 8); S.shout(e.x, e.y - 60, 'Mine!', '#fff', 22); }
  };

  const H = {
    notes: { waltz: 'Touch a couple and they’ll whirl you away. The ice swan melts, so be quick.' },
    top: 'The Ring is on the altar, and both mothers are watching it.',
    voice: { bestman: 'My speech!', grandpa: 'Ma teef!', bride: 'Right.' },
    lessons: K => ({
      guest: ['You look like a guest', 'Walk where you like, torches and all. Just don’t let anyone see you take something. An open eye over your head means somebody is looking.', [g => { g.fillStyle = '#fff0a690'; g.beginPath(); g.moveTo(-34, -18); g.lineTo(52, -50); g.lineTo(52, 12); g.fill(); at(g, -44, 4, 1.1, () => root.Sprites.guard(g, 'wedding', { dir: 0, m: 0, t: 0 })); at(g, 28, 18, 0.9, () => root.Sprites.thief(g, K.me(), { face: 'down', m: 0, t: 0, w: 0 })); eye(g, 28, -66); }], 'If they do see, lose them for three seconds and you’re a guest again. Dogs are never fooled.'],
      aunt: ['Great-aunts', 'They never get up, but they miss nothing. Steal in front of one and she’ll shriek for the ushers. Wait until she looks the other way.', [g => { if (art().aunt) at(g, 0, 8, 1.3, () => art().aunt(g, { x: 0, y: 0, dir: Math.PI / 2, base: Math.PI / 2, see: 0, k: 0, shriek: 0, dizzy: 0 }, 0, true)); }]],
      waltz: ['The first dance', 'Touch a couple and they whirl you round, then you fly the way you’re pushing. Nobody can catch you while you dance. The ice swan melts in your bag, so don’t hang about.', [g => { if (art().couple) at(g, -36, 4, 1.1, () => art().couple(g, { x: 0, y: 0, k: 0, turn: 0 }, 0, true)); }, K.pic('swan', 36, 0, 1.2)]],
      topWedding: ['Speak now', 'Lift the Ring and both mothers rise. Each one stamps, then charges in a straight line. Get them to run into each other and they’ll stop to argue.', [g => { if (art().mum) for (const side of [-1, 1]) at(g, side * 42, 6, 0.8, () => art().mum(g, { x: 0, y: 0, side, dir: side < 0 ? 0 : Math.PI, mode: 'aim', t: 0 }, 0, true)); }, K.pic('ring', 0, -2, 0.9)]],
      photographer: ['The photographer', 'Bump into them and everybody nearby has to stop and smile for three seconds. Even whoever is chasing you.', [g => { at(g, -26, 6, 1.25, () => root.Sprites.folk(g, 'photographer', 0, { dir: 0, m: 0, t: 0, mode: 'smile' })); at(g, 36, 6, 1.15, () => root.Sprites.guard(g, 'wedding', { dir: Math.PI, m: 0, t: 0, smile: true })); }]]
    }),
    once: F => [[F.guest, 'guest'], [F.aunts && F.aunts.length, 'aunt']],
    event(e, S) { const f = Object.hasOwn(EVENTS, e.type) && EVENTS[e.type]; return !!f && f(e, S, S.run()) !== false; },

    // ---- the rest needs openings of its own in game.js: without them game.js simply doesn't ask.
    skip: F => F.guest ? ['guard', 'camera'] : [], // cards that would tell a guest to keep out of the light
    mood: F => !F.guest ? '' : F.guest.on ? 'A guest' : F.guest.back > 0 ? 'Head down' : '',
    door: F => [F.folk && F.folk.id === 'photographer' && 'a photographer', F.aunts && F.aunts.length && (F.aunts.length > 1 ? `${F.aunts.length} great-aunts` : 'a great-aunt')],
    tip: (g, run) => run.floor.guest && !g.dog && !g.thing && !g.ghost ? 'Only take things when there’s no open eye over your head. If they do see, lose them for three seconds and you’re a guest again.' : '',
    about: i => i.kind === 'swan' ? thawed(i.ice ?? 1) : ''
  };

  // The journal's pictures: the real thing, with nothing else on the floor. pages.js calls this with its brushes.
  const pictures = ({ play, guard, dog, owner, folk, at: put, thief, DOWN }) => {
    const PI = Math.PI, fit = (k, f, dx = 0) => g => { g.save(); g.translate(dx, 0); g.scale(k, k); try { f(g); } finally { g.restore(); } };
    return {
      'guard-wedding': fit(0.86, guard('wedding', {}, 206)), 'dog-wedding': dog('wedding', { dir: PI }), bestman: fit(0.9, owner('wedding', 'bestman')), grandpa: fit(0.88, owner('wedding', 'grandpa')), bride: fit(0.86, owner('wedding', 'bride')),
      photographer: fit(0.9, folk('wedding', { id: 'photographer', mode: 'walk', n: 1, wait: 0, dir: DOWN }, 180, 1.1)),
      aunt: g => { if (art().aunt) at(g, 0, 2, 0.84, () => art().aunt(g, { x: 0, y: 0, dir: DOWN, base: DOWN, see: 0, k: 1, shriek: 0, dizzy: 0 }, 0, true)); },
      guest: fit(0.72, play('wedding', () => ({ guards: [put({ see: 90, dir: 0 }, 140, 300)], guest: { on: true, back: 0, out: 0, eye: true } }), 184, 308, 0.76, thief(216, 300))),
      waltz: fit(0.9, play('wedding', () => ({ waltz: { x: 180, y: 280, fast: false, got: null, rest: 0, couples: [[0, PI], [1, 0]].map(([k, a]) => ({ k, ring: 0, a, turn: k * 2, x: 180 + Math.cos(a) * 54, y: 284 })) } }), 180, 306, 0.66)),
      mothers: g => { if (art().mum) for (const side of [-1, 1]) at(g, side * 23, 4, 0.54, () => art().mum(g, { x: 0, y: 0, side, dir: side < 0 ? 0 : PI, mode: 'argue', t: 1, moving: 0 }, 0, true)); },
      bouquet: fit(0.86, play('wedding', () => ({ stunt: { id: 'bouquet', x: 180, y: 290, mode: 'warn', t: 0.14, n: 1, at: 0, spots: [] } }), 180, 306, 1.1))
    };
  };

  (root.Houses = root.Houses || {}).wedding = H; (root.Portraits = root.Portraits || []).push(pictures);
  if (typeof module !== 'undefined') module.exports = H;
})(globalThis);
