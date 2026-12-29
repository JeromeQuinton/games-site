// The television studio's words and screens: notes, teaching cards, and what to show when something happens. The rules are in rules-studio.js.
((root) => {
  const rnd = l => l[Math.floor(Math.random() * l.length)], at = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
  // The sign, for the card: grey, amber, red, with what to do under each.
  const sign = (g, x, words, c, glow) => at(g, x, -46, 1, () => { if (glow) { g.shadowColor = c; g.shadowBlur = 14; } g.fillStyle = '#1c1019'; g.beginPath(); g.roundRect(-30, -13, 60, 26, 5); g.fill(); g.shadowBlur = 0; g.fillStyle = c; g.beginPath(); g.roundRect(-27.5, -10.5, 55, 21, 3); g.fill(); g.fillStyle = '#fff6e2'; g.font = "400 11.5px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.fillText(words, 0, 4); });
  const how = g => {
    sign(g, 0, 'ON AIR', '#e0263a', true); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-26, -26); g.lineTo(26, -26); g.lineTo(34, 12); g.lineTo(-34, 12); g.fill(); g.strokeStyle = '#e0263a'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#e0263a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -15); g.lineTo(9, 3); g.moveTo(9, -15); g.lineTo(-9, 3); g.stroke();
    at(g, -52, 8, 0.9, () => root.Sprites.guard(g, 'studio', { dir: 0, m: 0, t: 0, tv: true }));
  };
  const lessons = ({ pic, who, me }) => ({
    air: ['They watch, you rob', 'When the sign says ON AIR, the guards watch the show and can’t hear you. Rob the rest of the room. But be off the set by the end of STAND BY, or you’re on telly and they all come.', [how, g => at(g, 60, 8, 0.95, () => root.Sprites.thief(g, me(), { dir: 0, m: 1, t: 0.1, w: 5 }))], 'When the sign goes out, they go back on patrol.'],
    manager: ['The floor manager', 'Touch them and the clapperboard snaps: the next show starts early. Do it during a show and it stops at once. Then they need a rest.', [g => at(g, 0, 6, 1.3, () => root.Sprites.folk(g, 'manager', 0, { dir: 1.57, m: 0, t: 0, ready: true }))]],
    prize: ['Prize Night', 'Keep out of the big camera’s light. The painted scenery slides about: walk along behind it. Lift the golden telly and the camera follows you.', [pic('telly', 0, -4, 1.4)]],
    topStudio: ['The Grand Final', 'Lift the microphone and the wheel starts to spin. It shows what’s coming: gunge, wind, pies or money. Dodge it, and hold on until the way out arrives.', [pic('mic', 0, -4, 1.5)]]
  });
  const once = F => [[F.air, 'air']];
  const ACT = { gunge: ['Gunge!', 'Get off the green circles!'], wind: ['Wind!', 'Lean into the wind and dodge the boulders.'], pies: ['Pies!', 'Step out of the marked rows.'], cash: ['Money!', 'Free money! Grab it.'] };
  // What each show leaves behind, said once a visit, while the show is on.
  const NEXT = { cook: 'Something’s burning. Soon there’ll be smoke to hide in.', quiz: 'When the show ends, gunge lands in the ring.', weather: 'The wind machine blows you along the dashed lane.', soap: 'It’s a sad one. They’ll be in tears at the end.' }, told = {};
  const HIT = { gunged: ['Splosh!', '#b8f08a'], bowled: ['Oof!', '#ff8a9d'], pied: ['Splat!', '#fff6e2'], hugged: ['Squeeze!', '#d9b0ff'] };
  function event(e, S) {
    const run = S.run(), F = run.floor, t = e.type, first = k => { F.said = F.said || {}; return F.said[k] ? false : F.said[k] = true; };
    if (t === 'standby') { S.buzz([12, 60, 12]); if (root.Core.plug('studio').onSet(F, run)) S.hint('Get off the set!', 2.4); return true; }
    if (t === 'onair') { S.buzz(20); if (first('on')) S.shout(180, 176, 'On air!', '#ff8a7a', 32); if (root.Core.plug('studio').onSet(F, run)) S.hint('You’re on the set. Get off, quick!', 2); else if (F.air.extra && !told[e.show]) { told[e.show] = true; S.hint(NEXT[e.show], 4); } return true; }
    if (t === 'offair') { const c = F.air.cue; if (!c || c.to !== 'off' || F.t - c.t > 0.3) S.pop(180, 178, 'And… cut!', '#fff'); return true; } // the floor manager has already said it
    if (t === 'televised') { S.hold(0.1); S.shake(0.3); S.buzz([40, 30, 60]); S.shout(180, F.air && run.y < 325 ? 378 : 262, 'You’re on telly!', '#ff8a9d', 36); S.hint(e.half ? 'Everyone saw it on telly, so it’s worth half now. Hide!' : 'They’re coming to where you are. Run!', 4); return true; } // on the half of the set you aren’t on, clear of the sign
    if (t === 'tip' && e.why === 'fans') { S.after(900, () => { S.shout(run.x, run.y - 40, `Fan mail! +${S.n(e.v)}`, '#8ff0ea', 22); S.burst(run.x, run.y - 14, 10); }); return true; }
    if (t === 'tip' && e.why === 'cash') { S.shout(run.x, run.y - 34, `+${S.n(e.v)}`, '#8ff0ea', 22); S.burst(run.x, run.y - 14, 10); return true; }
    if (t === 'shh') { S.pop(e.g.x, e.g.y - 62, rnd(['Shh!', 'Down in front!', 'Do you mind?']), '#fff6e2'); return true; }
    if (t === 'cue') { S.hold(0.08); S.buzz(25); S.shout(e.o.x, e.o.y - 74, e.to === 'ready' ? 'Places, everyone!' : 'Cut!', '#ffd95e', 28); return true; }
    if (t === 'burnt') { if (first('burnt')) S.hint('Burnt! Nobody can see you in the smoke.', 3); return true; }
    if (t === 'weepie') { if (first('weep')) S.hint('What an ending. They can hardly see for tears.', 3); return true; }
    if (t === 'wobbly') { S.pop(e.x, e.y - 70, 'Uh-oh…', '#b8f08a'); return true; }
    if (t === 'gunge') { S.shake(0.15); S.burst(e.x, e.y, 14); for (let i = 0; i < 8; i++) S.spark(e.x, e.y - 6, i % 2 ? '#7dd65a' : '#b8f08a', 150, 0.6, 5); return true; }
    if (HIT[t]) { S.hold(0.12); S.shake(0.35); S.buzz([50, 30, 60]); S.shout(run.x, run.y - 52, ...HIT[t], 34); S.burst(run.x, run.y - 14, 12); if (e.lost) S.hint('You dropped something. Go back for it, or run?', 4); return true; }
    if (t === 'swoon') { S.pop(e.o.x, e.o.y - 74, rnd(['How could you!', 'My nerves!', 'Is this the end?']), '#ffd9f0'); return true; }
    if (t === 'roar') { S.buzz([20, 80, 30, 80, 40]); S.shout(e.x < 180 ? 62 : 298, e.y - 60, 'Grrr…', '#d9b0ff', 28); return true; }
    if (t === 'stomp') { S.shake(0.35); S.buzz(50); return true; }
    if (t === 'bonk' && (e.telly || e.stunt === 'monster')) { S.hold(0.08); S.shake(0.15); S.buzz(25); S.star(e.x, e.y - 66, 40); S.shout(e.x, e.y - 60, { gunge: 'Splosh!', ball: 'Boing!', pie: 'Splat!' }[e.telly] || 'Eek!', '#ffd95e', 28); S.burst(e.x, e.y - 30, 10); return true; }
    if (t === 'applause') { S.hold(0.18); S.shake(0.3); S.buzz([40, 30, 60]); S.shout(180, 160, 'And the winner is…', '#ffd95e', 34); S.after(500, () => S.shout(180, 250, 'RUN!', '#ffd95e', 64)); S.hint('The camera’s following you. Keep behind the scenery!', 4); return true; }
    if (t === 'boss') { S.hold(0.2); S.shake(0.4); S.shout(180, 220, 'Spin the wheel!', '#ffd95e', 40); return true; }
    if (t === 'act') { S.buzz(30); S.shout(180, 220, ACT[e.act][0], '#ffd95e', 44); S.hint(ACT[e.act][1], 3); return true; }
    return ['count', 'spin', 'action', 'flats', 'flatsoon'].includes(t);
  }
  root.Houses = root.Houses || {}; root.Houses.studio = {
    notes: { prize: 'A big camera sweeps the hall. Keep behind the painted scenery.' }, top: 'The Golden Microphone is centre stage, and we’re live.', prize: { telly: 'the golden telly' },
    tips: { fans: 'Fan mail!', cash: 'Money!' },
    nudge: { air: 'Rob the set OFF AIR, and the rest ON AIR.' },
    voice: { quizzer: 'Wrong answer!', soapstar: 'My hankie!', weatherman: 'Storm warning!' }, lessons, once, event
  };
})(globalThis);
