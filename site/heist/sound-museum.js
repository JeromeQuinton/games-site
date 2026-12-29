// The Unreliable Museum: what the exhibits sound like. Each gives its own warning, as long as the rules' warning, and then does it: a sneeze, a rolling glass case, an axe, a hug and a pair of mummy cases.
// It joins the museum, whose own sounds stay as they were. See join in effects.js; this function is also sent to the helper thread as text, so it uses nothing but K.
Effects.join(function (K) {
  'use strict';
  const { SR, made, dice, tone, air, struck, bubble, say, buf, turn, num, clamp, WOOD, TIN, IRON, FX, Voices } = K, GLASS = [[1, 1, .1], [2.32, .5, .07], [4.25, .15, .03]], HOLLOW = [[1, 1, .1], [1.63, .7, .07], [2.7, .45, .05], [4.4, .2, .03]];
  const fickle = run => run && run.floor && run.floor.fickle, by = o => o.near ?? 1;
  const close = (p, run) => +(.45 + .55 * clamp((280 - Math.hypot(p.x - run.x, p.y - run.y)) / 150, 0, 1)).toFixed(2); // over the other side of the room a warning is not for you: still heard, but half as loud
  const mine = name => (e, run, o) => [name, { ...o, near: num(e.x) && num(run.x) ? close(e, run) : 1 }];
  const WARN = { statue: 'un-ah', case: 'un-rattle', armour: 'un-creak', bear: 'un-hum', mummy: 'un-lids' }, GO = { statue: 'un-tchoo', case: 'un-roll', armour: 'un-clang', bear: 'un-hug', mummy: 'un-open' };
  const both = names => (e, run, o) => e.n || !names[e.id] ? null : mine(names[e.id])(e, run, e.id === 'case' && names === GO ? { ...o, hold: true } : o); // the two mummy cases speak as one, the first of them
  let floor = null, was = {};

  return {
    // the museum as it is in effects.js and music.js: joining takes these from here
    id: 'museum', hall: [1.7, .35], floor: ['marble', 'marble'], dog: [190, .85],
    early: ['whistle', 'bones', 'armour0', 'armour1', 'armour2', 'lid', 'teeter', 'un-ah', 'un-rattle', 'un-creak', 'un-hum', 'un-lids', 'un-tchoo', 'un-roll', 'un-clang', 'un-squeeze', 'un-open', 'un-stop', 'un-plank'],

    noises: {
      // the warnings: .9, .85, .7, .6 and .8 of a second, as in unreliable.js, each growing towards its end
      'un-ah': () => made(.9, .8, x => { say(x, 0, .3, [[0, 290], [1, 390]], [[0, 'uh'], [1, 'a']], 1.5, { breath: .9, att: .05, size: 1.05 }); say(x, .38, .52, [[0, 330], [.5, 450], [1, 640]], [[0, 'uh'], [.35, 'a'], [1, 'a']], 2.3, { breath: 1.1, att: .09, size: 1.05, wob: .02, wr: 11, seed: 8, env: [[0, .6], [1, 1.2]] }); }),
      'un-rattle': () => made(.85, .7, x => { for (let i = 0, t = 0; t < .8; i++) { const g = .45 + .6 * t; struck(x, t, i % 2 ? 2350 : 1980, GLASS, g, .4); if (i % 3 === 0) struck(x, t + .012, 3150, GLASS, g * .6); t += .075 - .035 * t; } }),
      'un-creak': () => made(.7, .75, x => { for (const [f, v] of [[430, 1], [437, .7], [1190, .5]]) tone(x, 0, .69, f, f * 1.9, v, { shape: 2, att: .05, curve: -.7, glide: 1.4, wob: .05, wr: 27 }); for (let i = 0; i < 7; i++) struck(x, i * .098, 760 + i * 70, IRON, .5, .6); }), // rust, and an axe going up a notch at a time
      'un-hum': () => made(.6, .75, x => { for (const [f, v] of [[196, 1], [294, .5]]) tone(x, 0, .6, f, f * 1.26, v, { shape: 2, att: .08, curve: -.5, wob: .012, wr: 6 }); say(x, 0, .6, [[0, 196], [1, 247]], [[0, 'm'], [.6, 'm'], [1, 'o']], 1.6, { att: .08, size: .85 }); }), // "mmm?"
      'un-lids': () => made(.8, .8, x => { for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) { const t = k * .2 + i * .048; struck(x, t, [620, 560, 690][i] * (1 + k * .05), HOLLOW, .6 + k * .13, .6); tone(x, t, .05, 420, 230, .3, { shape: 1 }); } }), // knock-knock-knock, let me out
      // and then
      'un-tchoo': () => made(.62, .92, x => { air(x, 0, .1, 3000, 4200, .9, { q: .7, curve: 1.5, att: .004 }); say(x, .035, .42, [[0, 620], [.25, 540], [1, 210]], [[0, 'i'], [.2, 'u'], [1, 'u']], 5, { breath: 1.6, att: .008, size: 1.05 }); air(x, .05, .5, 2600, 700, 1, { q: .6, curve: 3.5, seed: 4 }); tone(x, .03, .2, 420, 130, .6, { shape: 1, curve: 4 }); }),
      'un-roll': () => made(1, .7, x => { const r = dice(33); air(x, 0, .98, 900, 1050, .55, { q: 1.1, att: .05, curve: .2 }); for (let t = 0; t < .95; t += .052) { struck(x, t, 540 + r() * 160, WOOD, .7, .3); struck(x, t + .02, 2150 + r() * 300, GLASS, .16); } }), // four little wheels on marble, with the glass complaining
      'un-stop': () => made(.4, .75, x => { tone(x, 0, .1, 1450, 1050, .4, { shape: 1, att: .01, curve: 2 }); struck(x, .07, 480, WOOD, 1, .7); for (let i = 0; i < 4; i++) struck(x, .09 + i * .06, 2100 - i * 60, GLASS, .4 - i * .08); }),
      'un-clang': () => made(1, .92, x => { struck(x, 0, 610, IRON.map(([m, a, d]) => [m, a, d * 2.6]), 1, 1); struck(x, .004, 1130, TIN, .8, .8); struck(x, .05, 890, IRON, .4); tone(x, 0, .16, 380, 110, .9, { shape: 1 }); for (let i = 0; i < 6; i++) tone(x, .1 + i * .07, .07, 470 + i % 2 * 45, 470, .16 - i * .02, { shape: 1, att: .01, curve: 1 }); }), // and the handle left quivering
      'un-squeeze': () => made(.7, .7, x => { tone(x, 0, .2, 820, 1480, .8, { shape: 1, att: .02, wob: .05, wr: 47, curve: 1 }); tone(x, .27, .32, 1380, 700, .75, { shape: 1, att: .02, wob: .05, wr: 41, curve: 1.4 }); air(x, 0, .3, 700, 420, .7, { q: .7, att: .04, curve: 2.5 }); }), // eek... ook
      'un-open': () => made(.55, .85, x => { bubble(x, 0, 520, 1, .07); struck(x, 0, 1300, WOOD, .7, 1); struck(x, .06, 520, HOLLOW, .8, .5); air(x, .05, .4, 1500, 600, .4, { q: .7, curve: 3 }); struck(x, .2, 600, HOLLOW, .35, .3); struck(x, .29, 640, HOLLOW, .2, .3); }), // pop, and a puff of dust
      'un-plank': () => made(.34, .6, x => { for (let i = 0; i < 9; i++) struck(x, i * .03 + (i * i % 4) * .004, 640 + i * 34, [[1, .6, .04], [2.6, .35, .025]], .35 + .5 * Math.sin((i + 1) / 10 * Math.PI)); })
    },

    fx: {
      'un-ah': (S, o) => { S.duck(.5, .9); buf(S, 'un-ah', o, .62 * by(o)); },
      'un-rattle': (S, o) => { S.duck(.4, .85); buf(S, 'un-rattle', o, .5 * by(o)); },
      'un-creak': (S, o) => { S.duck(.45, .7); buf(S, 'un-creak', o, .5 * by(o)); },
      'un-hum': (S, o) => { S.duck(.6, .6); buf(S, 'un-hum', o, .68 * by(o)); },
      'un-lids': (S, o) => { S.duck(.5, .8); buf(S, 'un-lids', o, .78 * by(o)); },
      'un-tchoo': (S, o) => { S.duck(.5, .6); buf(S, 'un-tchoo', o, .74 * by(o), { wet: .3 }); S.note('timp', S.chord[0] - 12, .03, .4, .3 * by(o)); },
      'un-roll': (S, o) => buf(S, 'un-roll', o, .42 * by(o)),
      'un-stop': (S, o) => buf(S, 'un-stop', o, .36 * by(o)),
      'un-clang': (S, o) => { S.duck(.4, .5); buf(S, 'un-clang', o, .74 * by(o), { wet: .3 }); },
      'un-hug': (S, o) => { S.duck(.35, .7); buf(S, 'un-squeeze', o, .34 * by(o)); },
      'un-open': (S, o) => { S.duck(.35, .4); buf(S, 'un-open', o, .64 * by(o), { wet: .3 }); },
      'un-plank': (S, o) => buf(S, 'un-plank', o, .42 * by(o), { rate: [1, .88, 1.1][turn('un-plank', 3)] }),
      // what it did to somebody
      'un-ouch': (S, o) => { S.duck(.5, .5); buf(S, 'thump', o, .72); S.hit('snare', 0, .3); if (o.lost) FX.lost(Object.create(S, { note: { value: (i, m, at, ...a) => S.note(i, m, at + .3, ...a) } }), o); }, // the last part: something fell out of the bag
      'un-blown': (S, o) => { buf(S, 'whoosh', o, .45, { at: .06, rate: .9 }); buf(S, 'thump', o, .4, { at: .34, rate: 1.1 }); },
      'un-down': (S, o) => { const at = o.id === 'statue' ? .3 : .02; if (o.id !== 'armour') buf(S, 'bonk', o, .5, { at, wet: .15 }); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), at + .3 + i * .11, .2, .12, { wet: .3 })); }, // stars; under the axe the clang has said the rest
      'un-pop': (S, o) => [2, 4, 7].forEach((k, i) => S.note('xylo', S.scale(k), .1 + i * .07, .1, (o.me ? .26 : .17), { wet: .25 })), // out at the other end
      'un-oof': () => {} // nothing but a voice
    },

    spoken: ['un-oof'],

    events: {
      'un-warn': both(WARN), 'un-go': both(GO), 'un-stop': mine('un-stop'), 'un-ouch': (e, run, o) => ['un-ouch', { ...o, lost: !!e.lost }],
      'un-me': (e, run, o) => ({ statue: ['un-blown', o], bear: ['un-oof', { ...o, held: 1 }] })[e.id] || null, // the axe and the case have said ouch, and the mummy's case goes pop
      'un-pop': (e, run, o) => ['un-pop', { ...o, me: !!e.me }],
      bonk: (e, run, o) => !e.un ? undefined : e.un === 'bear' || e.un === 'mummy' ? ['un-oof', o] : ['un-down', { ...o, id: e.un }] // the hug and the pop are the sound of it: the guard only has something to say
    },

    // Feet on floorboards behind you, and how near the bear is. When it stands still it makes no sound at all. The wheels stop when the case does.
    follow(Music, run, mode) {
      const S = fickle(run), list = S && Array.isArray(S.things) ? S.things : []; if (run && run.floor !== floor) { floor = run.floor; was = { go: 0 }; } if (mode !== 'play') return 0; let most = 0;
      for (const o of list) {
        if (!o || !num(o.x) || !num(o.y)) continue;
        if (o.id === 'case') { if (was.roll && o.mode !== 'go' && Music.drop) Music.drop(); was.roll = o.mode === 'go'; }
        if (o.id === 'bear') { const d = Math.hypot(o.x - run.x, o.y - run.y), near = clamp((230 - d) / 190, 0, 1); if (num(was.x) && o.mode === 'creep' && o.moving) { was.go += Math.min(20, Math.hypot(o.x - was.x, o.y - was.y)); if (was.go > 34) { was.go = 0; Music.play('un-plank', { x: Math.round(o.x), near: +(.4 + .6 * near).toFixed(2) }); } } was.x = o.x; was.y = o.y; if (o.prey === run && (o.mode === 'creep' || o.mode === 'warn')) most = near * .5; }
      }
      return most;
    },

    voices: {
      owners: [...(Voices.OWNERS.museum || [])], folk: Voices.FOLK && Voices.FOLK.museum,
      cue: (name, q) => {
        if (!name.startsWith('un-')) return undefined;
        if (name === 'un-ouch') return q.ask(q.me, 'hurt', { x: q.x, after: .04 }); if (name === 'un-blown') return q.ask(q.me, 'hurt', { x: q.x, after: .3 }); if (name === 'un-pop') return q.o.me ? q.ask(q.me, 'power', { x: q.x, after: .3 }) : null;
        if (name === 'un-down') return q.ask(q.who, 'hit', { x: q.x, after: q.o.id === 'statue' ? .4 : .1 }); if (name === 'un-oof') return q.o.held ? q.ask(q.me, 'hurt', { x: q.x, after: .3 }) : q.ask(q.who, 'hit', { x: q.x, after: .3 });
        return null;
      }
    }
  };
});
