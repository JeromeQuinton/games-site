// The screens and words for tougher heists: the level row on the street, the improving cards in the workshop, teaching cards and what is said during a run. Loaded after every other script but game.js.
window.HeatRoom = (() => {
  const S = window.Sprites, A = window.HeatArt, G = Heat.GEAR, one = a => a[Math.floor(Math.random() * a.length)], percent = x => x.worth ? `Loot +${Math.round((x.worth - 1) * 100)}%` : 'Usual loot';
  const man = (g, x, y, k, o) => { g.save(); g.translate(x, y); g.scale(k, k); (o.type === 'sleuth' ? A.sleuth(g, o) : S.guard(g, 'hotel', o)); g.restore(); }, tool = (g, id, x, y, k, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); S.tool(g, id); g.restore(); }, item = (g, kind, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); Scenery.item(g, { x: 0, y: 0, kind, on: false }, 0); g.restore(); };
  const ring = (g, x, y, r, dash = [], c = '#ffe9a8') => { g.save(); g.setLineDash(dash); g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, 7); g.lineWidth = 4.4; g.strokeStyle = '#1c1019'; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = c; g.stroke(); g.restore(); };
  const thief = (g, x, y, k, o) => { g.save(); g.translate(x, y); g.scale(k, k); S.thief(g, 'magpie', { t: 0.1, w: 0, ...o }); g.restore(); };
  // One small picture for each special, 60 across.
  const PIC = {
    gloves1: g => { man(g, -7, 25, 0.88, { dir: 1.57, m: 0, t: 0 }); tool(g, 'gloves', 17, 4, 0.72, -1.3); }, gloves2: g => { item(g, 'watch', -18, -8, 0.8); item(g, 'vase', 0, -14, 0.8); item(g, 'gold', 18, -8, 0.8); tool(g, 'gloves', 0, 12, 0.85, 3.14); },
    slippers1: g => { ring(g, 0, 12, 25, [3, 6], '#8ff0ea'); tool(g, 'slippers', 0, 3, 1.05); }, slippers2: g => { g.globalAlpha = 0.3; thief(g, -14, 24, 0.75, { dir: 0, m: 1 }); g.globalAlpha = 0.6; thief(g, -2, 24, 0.75, { dir: 0, m: 1 }); g.globalAlpha = 1; thief(g, 11, 24, 0.75, { dir: 0, m: 1 }); },
    lockpick1: g => { g.fillStyle = '#0b0a18'; g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); man(g, 0, 25, 0.85, { dir: 1.57, m: 0, t: 0, wary: true }); g.fillStyle = '#0b0a1899'; g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); }, lockpick2: g => { man(g, 12, 25, 0.78, { dir: 0, m: 1, t: 0.15, wary: true }); man(g, -12, 25, 0.78, { dir: 0, m: 1, t: 0.4, wary: true }); },
    straps1: g => { man(g, 15, 24, 0.75, { dir: 3.14, m: 0, t: 0 }); g.save(); g.translate(15, 24); g.scale(0.75, 0.75); S.stars(g, -56, 0.3); g.restore(); thief(g, -13, 25, 0.78, { dir: 0, m: 1, w: 14 }); }, straps2: g => { ring(g, 0, 10, 26); ring(g, 0, 10, 15); item(g, 'statue', 0, 6, 1); g.save(); g.scale(0.85, 0.85); S.stars(g, -20, 0.6); g.restore(); }
  };
  const canvas = (el, w, f) => { const c = el('canvas'); c.width = c.height = w * 3; c.setAttribute('aria-hidden', true); const g = c.getContext('2d'); g.setTransform(w / 20, 0, 0, w / 20, w * 1.5, w * 1.5); f(g); return c; };

  const LESSONS = {
    mates: ['They look out for each other', 'Knock a guard down and the nearest one comes to check. So throw, then move.', [g => { man(g, -26, 6, 1, { dir: 1.57, m: 0, t: 0 }); g.save(); g.translate(-26, 6); S.stars(g, -56, 0.3); g.restore(); man(g, 28, 6, 1, { dir: 3.14, m: 1, t: 0.15, wary: true }); }]],
    sleuth: ['The detective', 'They walk to wherever you last stole something. A magnifying glass marks the spot, so steal it and go the other way.', [g => { ring(g, 34, 2, 20, [7, 5]); A.glass(g, 32, -4, 1.2); man(g, -20, 8, 1.15, { type: 'sleuth', dir: 0, m: 1, t: 0.12 }); }]]
  };
  // The detective's page in the thief's journal (journal.js, pages.js). It waits until level 3 is open somewhere and three runs are done, so nobody is shown a page for something they can't meet yet.
  (window.Hideouts = window.Hideouts || []).push({ id: 'hotel', journal: ({ sort }) => [{ id: 'sleuth', group: 'guards', at: 'any', from: 'floor 2 and up, at security level 3', name: 'Detective', line: 'Has questioned everybody. The pot plant has an alibi.',
    know: 'Take something small far from the stairs, then leave: they walk to wherever you last stole, and search it for over two seconds.', see: sort('sleuth'), ready: save => save.runs > 3 && (save.met.includes('sleuth') || Object.values(save.sec || {}).some(s => s.top > 2)) }] });
  if (window.Pages && A) { window.Pages.PIC.sleuth = g => A.sleuth(g, { dir: 1.57, m: 0, t: 0 }); window.Pages.FIT.sleuth = [0.92]; }
  const MATE = ['You all right?', 'Man down!', 'Gerald?', 'Was that a vase?'], CLUE = ['Aha! A clue!', 'Interesting…', 'It was right here!', 'The plot thickens.'];
  const mid = x => Math.max(84, Math.min(276, x));
  const EVENTS = {
    mate(e, s) { s.after(250, () => s.pop(mid(e.g.x), e.g.y - 62, one(MATE), '#fff')); }, clue(e, s) { s.pop(mid(e.g.x), e.g.y - 74, one(CLUE), '#ffe9a8'); },
    armful(e, s) { s.shout(e.x, e.y - 44, e.k > 2 ? `Armful! ${e.k} at once` : 'Armful!', '#ffd95e', 28); s.burst(e.x, e.y - 10, 16); s.buzz([15, 20, 15]); }, softly(e, s) { const r = s.run(); s.shout(r.x, r.y - 94, 'Vanished!', '#8ff0ea', 28); s.hint('Your steps are silent for a moment. Get away!', 3); s.buzz(15); },
    nap(e, s) { s.pop(mid(e.x), e.y - 62, 'Zzz…', '#fff'); },
    blast(e, s) { if (e.k) { s.add({ x: e.x, y: e.y, r: e.r, t: 0, life: 0.5 }); s.burst(e.x, e.y - 14, 18); s.shake(0.3); s.shout(e.x, e.y - 104, e.k > 1 ? `${e.k} more down!` : 'And another!', '#ffd95e', 28); } },
    lightsout(e, s) { s.shout(180, 250, 'Lights out!', '#8ff0ea', 44); s.hint('No torches for five seconds. Go!', 3); s.buzz([20, 30, 40]); Music.play('panel'); }, falsealarm(e, s) { const F = s.run().floor; s.shout(180, 250, 'False alarm!', '#ffd95e', 44); s.pop(mid(F.start.x), F.start.y - 40, 'This way!', '#fff'); s.buzz([20, 30, 40]); }
  };

  // The three levels on the street. A level that isn't open says how to open it.
  function row(q) {
    const { $, el, save, keep, L } = q, box = $('secure'), loc = save.loc, top = Heat.topOf(save, loc); if (box.hidden = top < 2 && !q.always) return; const on = Heat.onOf(save, loc), say = el('p', '', Heat.rules(on, loc).line); say.setAttribute('role', 'status');
    const all = Heat.LEVELS.slice(1).map((_, i) => { const k = i + 1, x = Heat.rules(k, loc), open = k <= top, b = el('button'), s = el('span', 'lv'); for (let j = 0; j < k; j++) s.append(el('i')); b.append(s, el('b', '', x.name), el('small', '', open ? percent(x) : 'Locked')); b.setAttribute('aria-pressed', k === on); b.setAttribute('aria-label', `Security level ${k}: ${x.name}. ${open ? percent(x) : 'Locked'}`); b.classList.toggle('shut', !open);
      b.addEventListener('click', () => { if (!open) { say.textContent = `Get out from floor ${Heat.OPEN} or higher at level ${k - 1} to open this.`; return; } Heat.set(save, loc, k); keep(); Music.play('tap'); if (q.again) { q.again(); const at = $('secure').querySelector('[aria-pressed=true]'); if (at) at.focus({ preventScroll: true }); } else row(q); }); return b; });
    box.setAttribute('aria-label', `Security at ${L[loc].name.replace('The', 'the')}`); const g = el('div'); g.append(...all); box.replaceChildren(g, say);
  }
  // Which gadgets can be improved, in the workshop.
  function bench(q) {
    const { $, el, n, save } = q, box = $('gear'), ids = Object.keys(G).filter(id => save.tools.includes(id)); box.hidden = !ids.length || save.runs < 4; if (box.hidden) return;
    const grid = el('div'); grid.append(...ids.map(id => { const g = save.gear[id], b = el('button'), s = el('span', '', C1(id).name), next = !g ? `Improve for ${n(G[id].price)}` : g.pick ? G[id].picks[g.pick - 1].name : `Special for ${n(Heat.SPECIAL)}`; b.dataset.gear = id; s.append(el('em', '', next)); b.append(canvas(el, 46, c => { S.tool(c, id); if (g) A.star(c, g.pick); }), s); b.setAttribute('aria-label', `${C1(id).name}. ${g ? g.pick ? `Improved, with ${next}` : `Improved. ${next}` : next}`); b.addEventListener('click', () => gadget(q, id)); return b; }));
    box.replaceChildren(el('h3', '', 'Make them better'), grid);
  }
  const C1 = id => Core.TOOLS[id];
  function gadget(q, id, say) {
    const { $, el, n, save, keep, sheet, choices, chaching, back } = q, g = save.gear[id], K = G[id], cost = g ? Heat.SPECIAL : K.price, short = cost - save.cash;
    const head = el('div', 'card better'), t = el('span'); t.append(el('strong', '', g ? 'Improved' : 'The improvement'), el('small', '', K.better)); if (g) t.append(el('em', '', '★ Yours for good')); head.append(canvas(el, 60, c => { c.scale(1.2, 1.2); S.tool(c, id); if (g) A.star(c, g.pick); }), t);
    let k = g ? g.pick : 0; const box = el('div', 'picks'), label = el('p', 'small', g ? 'Now choose a special. You can own both, and fit one before each heist.' : 'After that, choose one of these specials.'), note = i => !g ? `${n(Heat.SPECIAL)}, once it’s improved` : g.pick === i ? '✓ Fitted' : g.own.includes(i) ? 'Yours. Not fitted' : n(Heat.SPECIAL);
    const paint = () => { const r = $('right'), own = g && g.own.includes(k); r.disabled = !own && (short > 0 || !!g && !k); if (g && !k && short <= 0) return r.replaceChildren('Pick one', el('small', '', `${n(cost)} each`)); r.replaceChildren(!g ? 'Improve it' : own ? g.pick === k ? 'Fitted' : 'Fit it' : 'Buy it', el('small', '', own ? g.pick === k ? 'Ready for your next heist' : 'Swap as often as you like' : short > 0 ? `${n(short)} more needed` : `For ${n(cost)}`)); };
    sheet(C1(id).name, say || C1(id).text, [['you have', n(save.cash)]], [head, label, box], ['Workshop', '', back], ['', '', () => {
      if (!g || !g.own.includes(k)) { if (!Heat.buy(save, id, k)) return paint(); if (!save.kit.includes(id)) q.carry(id); chaching(); keep(); return gadget(q, id, g ? `${K.picks[k - 1].name} is fitted.` : `${C1(id).name} improved!`); }
      if (g.pick === k) return back(); g.pick = k; Music.play('tap'); keep(); gadget(q, id, `${K.picks[k - 1].name} is fitted.`);
    }], true); $('sheet').classList.add('gadget');
    if (g) { const get = choices(box, K.picks.map((p, i) => [i + 1, p.name, p.text, note(i + 1)]), k); box.addEventListener('click', () => { k = +get(); paint(); }); } else box.append(...K.picks.map((p, i) => q.card(p.name, p.text, note(i + 1))));
    [...box.children].forEach((b, i) => b.prepend(canvas(el, 60, PIC[id + (i + 1)]))); paint();
  }
  // A thief of rank 4 or more, once any building has a tougher level open: the way to the next rank, then the two ways to do their move.
  function rank(q, t, k, box) {
    if (k < 4 || !Heat.known(q.save)) return false; const { el, n, save, keep, choices, base } = q, have = Heat.fameOf(save, t.id), need = Heat.FAME[k - 4];
    if (k > 5) { const w = el('div', 'ways'), on = save.ways.includes(t.id) ? 1 : 0, A = Heat.ALT[t.move]; w.append(el('p', 'small', `Rank 6. Choose how ${t.name} does it.`)); const get = choices(w, [[0, base.name, base.text], [1, A.name, A.text]], on); w.addEventListener('click', e => { if (!e.target.closest('.card') || +get() === on) return; Heat.way(save, t.id, +get() === 1); keep(); Music.play('tap'); q.again(); const at = box.querySelector('.ways [aria-pressed=true]'); if (at) at.focus({ preventScroll: true }); }); box.append(w); return true; }
    const b = el('div', 'saving'), top = el('span', 'row'), bar = el('i'), fill = el('span'); fill.style.width = Math.min(100, have / need * 100) + '%'; bar.append(fill); top.append(el('span', '', `Rank ${k + 1}: ${Heat.AHEAD(base.name)[k - 4]}`), el('b', '', `${n(have)} of ${n(need)}`)); b.append(top, bar, el('small', '', 'Only loot banked at security level 2 or 3 counts.')); box.append(b); return true;
  }
  const after = (save, up) => !Heat.known(save) ? 'Top rank' : up > 5 ? 'Choose which to use in the Crew room' : `Rank ${up + 1} counts only loot from security level 2 or 3`;
  // With nothing left to buy: the closest of the last two ranks.
  function near(save, thieves, rank, n) { if (!Heat.known(save)) return ''; const t = thieves.filter(t => rank(t) > 3 && rank(t) < 6).map(t => ({ t, k: rank(t), more: Heat.FAME[rank(t) - 4] - Heat.fameOf(save, t.id) })).sort((a, b) => a.more - b.more)[0]; return t ? `Next: rank ${t.k + 1} for ${t.t.name}. Bank ${n(t.more)} more as them at level 2 or 3.` : ''; }
  const opened = (q, level, loc) => { const x = Heat.rules(level, loc), d = q.card(`Security level ${level} is open`, `${x.name}. ${x.line}`, `${percent(x)}. Choose it on the street`); d.classList.add('job', 'done'); return d; };
  const line = run => { const x = Heat.level(run); return x ? `Level ${run.perk.sec}, ${x.name}: ${x.line[0].toLowerCase()}${x.line.slice(1)}` : ''; };
  return { LESSONS, row, bench, gadget, opened, line, rank, near, after, event(e, s) { if (!Object.hasOwn(EVENTS, e.type)) return false; EVENTS[e.type](e, s); return true; } };
})();
