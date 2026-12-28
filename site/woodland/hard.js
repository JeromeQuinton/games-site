// How hard the wood is: gentle, steady or fierce. Steady is the game as tuned and changes nothing at all.
// What never changes: how fast foes move, how long they warn, how a strike lands. Hard.mods(own, save, area) goes into World.create; Hard.apply(W, save) changes a visit under way.
(function (root) {
'use strict';
// harm: what the party loses when hit. hp: ordinary foes' health. big: extra for big ones, small bosses and guardians. hearts: what a heart mends. luck: how many finds. finds: how often a find is Rare or better.
const KINDS = {
  gentle: { name: 'Gentle', text: 'Hits hurt a third less, foes tire sooner and hearts mend more.', harm: .65, hp: .85, big: .85, hearts: 1.5, luck: 1, finds: 1 },
  steady: { name: 'Steady', text: 'The wood as it’s meant to be.', harm: 1, hp: 1, big: 1, hearts: 1, luck: 1, finds: 1 },
  fierce: { name: 'Fierce', text: 'Hits hurt far more and big foes last a little longer. More finds, and better ones.', harm: 1.6, hp: 1, big: 1.2, hearts: 1, luck: 1.4, finds: 1.5 },
};
const IDS = Object.keys(KINDS), WORLD = ['harm', 'hp', 'big', 'hearts', 'luck', 'finds'];
const of = save => { const k = save && save.settings && save.settings.foes; return IDS.includes(k) ? k : 'steady'; };
// The yard, the fair, calm places, the daily wood (start's third argument) and remembered guardians are always steady, so best times and scores stay comparable.
const fixed = A => !!(A && (A.yard || A.memory || A.fair || A.peace || A.id === 'fair'));
function mods(own, save, A) { const id = of(save); if (id === 'steady' || fixed(A)) return own; const m = { ...own }; for (const k of WORLD) m[k] = (m[k] ?? 1) * KINDS[id][k]; return m; }
// Changing your mind in the middle of a visit: foes keep the share of health they had. Finds stay at the easiest choice made since coming in.
function apply(W, save) {
  if (!W || W.hardFixed) return; const now = KINDS[of(save)], was = KINDS[W.hard || W.hard0 || 'steady'], easy = W.hardLeast || was; W.hard = of(save); if (now === was) return;
  const ratio = k => now[k] / was[k], M = W.mods; for (const f of W.foes) { if (f.dead) continue; const r = ratio('hp') * (f.elite || f.guardian ? ratio('big') : 1), share = f.hp / f.max; f.max = Math.max(1, Math.round(f.max * r)); f.hp = Math.min(f.max, Math.max(1, Math.round(f.max * share))); }
  for (const k of ['harm', 'hp', 'big', 'hearts']) M[k] *= ratio(k);
  const least = W.hardLeast = now.finds < easy.finds ? now : easy, had = W.hardHad || was; for (const k of ['luck', 'finds']) M[k] *= least[k] / had[k]; W.hardHad = least;
}

// ---- choosing, on a sheet over whatever is showing ----
function open(done) {
  const D = root.document, G = root.Game, el = D.getElementById('sheet'), now = of(G.save), shut = () => { el.hidden = true; el.innerHTML = ''; if (done) done(); };
  el.innerHTML = '<div class="ch" role="dialog" aria-label="Foes"><div class="ch-head"><h2>How strong are the foes?</h2><button class="ch-back">Back</button></div><div class="ch-row"></div><p class="ch-fine">Change it whenever you like.</p></div>'; el.hidden = false; const row = el.querySelector('.ch-row');
  for (const id of IDS) { const b = D.createElement('button'); b.className = 'ch-card' + (id === now ? ' on' : ''); b.dataset.id = id; b.setAttribute('aria-pressed', String(id === now)); b.innerHTML = `<b>${KINDS[id].name}</b><span>${KINDS[id].text}</span>${id === now ? '<em>Chosen</em>' : ''}`; b.onclick = () => { G.settings({ foes: id }); if (G.dev.W) apply(G.dev.W, G.save); if (root.Sound) try { Sound.play('pick'); } catch (e) { } shut(); }; row.append(b); }
  el.querySelector('.ch-back').onclick = shut;
}
root.Hard = { KINDS, IDS, of, mods, apply, open, word: save => KINDS[of(save)].name, start(W, save, same) { W.hardFixed = !!same || fixed(W.area); W.hard0 = W.hardFixed ? 'steady' : of(save); return W; } };
})(typeof window === 'undefined' ? globalThis : window);
