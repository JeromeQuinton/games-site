// What the game says about the blackout: its events, its two teaching cards, its two journal pages and their pictures. Loaded after the pictures and before game.js.
window.MoonWords = (() => {
  const EVENTS = {
    moonrise(e, S) { S.shout(180, 250, 'The Moonstone!', '#dff3ff', 26); S.hold(0.12); S.buzz([15, 40, 15]); if (S.seen('moonstone') || S.run().hunted) S.hint('It glows in your bag. Guards close by will come to look.', 6); else S.card('moonstone'); },
    slip(e, S) { S.buzz(8); },
    glow(e, S) { S.pop(e.g.x, e.g.y - 60, 'What’s that glow?', '#dff3ff'); e.g.why = 'glow'; e.g.say = 'The Moonstone gave you away.'; e.g.tip = 'It glows in your bag. Keep furniture between you and the lanterns, or throw it and come back for it.'; }
  };
  const night = (g, w = 116, h = 88) => { g.fillStyle = '#1b2258'; g.beginPath(); g.roundRect(-w / 2, -h + 14, w, h, 10); g.fill(); g.clip(); };
  const beam = (g, x, y, dir, far) => { g.fillStyle = '#ffd98a'; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, y); g.arc(x, y, far, dir - 0.5, dir + 0.5); g.closePath(); g.fill(); g.globalAlpha = 1; };
  const pillar = (g, x, y) => { g.save(); g.translate(x - 13, y - 26); MoonArt.PIECES.pillar(g, 26, 26); g.restore(); };
  // The dark a pillar throws, with somebody standing in it.
  const hiding = (g, who, t = 0) => { night(g); beam(g, -50, -4, -0.12, 150); g.fillStyle = '#10143a'; g.beginPath(); g.moveTo(-6, -14); g.lineTo(80, -34); g.lineTo(80, 10); g.lineTo(-6, 6); g.fill(); g.save(); g.translate(24, 4); g.scale(0.92, 0.92); Sprites.thief(g, who, { face: 'side', flip: true, m: 0, t, w: 0 }); g.restore(); pillar(g, -6, 6); };
  const stone = (g, k = 1.7, t = 0) => { const q = g.createRadialGradient(0, -8, 4, 0, -8, 50); q.addColorStop(0, '#dfe9ffd0'); q.addColorStop(0.45, '#9db4ff70'); q.addColorStop(1, '#9db4ff00'); g.fillStyle = q; g.beginPath(); g.arc(0, -8, 50, 0, 7); g.fill(); g.scale(k, k); MoonArt.gem(g, t); };
  const LESSONS = me => ({
    moon: ['Lights out', 'The power has gone. Lanterns reach right across the room, but not through furniture. Stand in its shadow and nobody can see you.', [g => hiding(g, me())]],
    moonstone: ['The Moonstone glows', 'Guards close by will come to look while you carry it. Keep furniture between you and them, or throw it and come back for it.', [g => { night(g); g.translate(0, -18); stone(g); }]]
  });
  const ready = !!(window.Moonlight && window.MoonArt);
  if (ready) {
    (window.Hideouts = window.Hideouts || []).push({ id: 'hotel', journal: [
      { id: 'blackout', group: 'traps', from: 'floor 6, on some nights', name: 'Moonlight blackout', line: 'The hotel calls it mood lighting. The bill is overdue.', know: 'Stand where furniture blocks a lantern and nobody can see you. A light that sweeps over your hiding place pays a tip.', see: (r, F) => F.kind === 'moon' },
      { id: 'moonstone', group: 'handy', from: 'floor 6, in a blackout', name: 'Moonstone', line: 'It came from the Moon. Or a shop called the Moon.', know: 'Take it last. It glows in your bag, and guards who can see the glow close by come to look.', see: (r, F) => !!F.moon && (!!F.moon.lifted || F.loot.some(l => l.kind === 'moonstone' && Math.hypot(l.x - r.x, l.y - r.y) < 130)) }
    ] });
    const own = f => g => { g.save(); try { f(g); } finally { g.restore(); } }, art = { blackout: own(g => hiding(g, 'magpie')), moonstone: own(g => { g.translate(0, -20); stone(g, 1.9); }) };
    if (window.Pages) { Object.assign(Pages.PIC, art); Pages.HINT.add('blackout'); } else (window.Portraits = window.Portraits || []).push(() => art);
  }
  return { event(e, S) { if (!Object.hasOwn(EVENTS, e.type)) return false; EVENTS[e.type](e, S); return true; }, lessons: LESSONS, notes: { moon: 'The power is out. In a shadow, nobody can see you.' }, tips: { slip: 'Slipped by!' } };
})();
