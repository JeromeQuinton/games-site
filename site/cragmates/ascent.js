// The Boss Climb on the page: its sign on the map, its card, the row of four bosses, and what is said during a climb and after it. The rules and numbers are in climb.js.
// It makes its own parts of the page, and game.js hands it what it needs once ("kit"). "now()" gives the run, the save and so on as they are at that moment. Loads just before game.js.
(function (root) {
const C = root.Climb, R = root.Rules, find = id => document.getElementById(id), foe = i => R.CRITTERS[C.ORDER[i]].name;
const STYLE = `
#climb{position:absolute;left:50%;top:calc(50px + env(safe-area-inset-top));transform:translateX(-50%);height:44px;padding:0 5px;display:flex;align-items:center;gap:1px;font-size:15px;line-height:1;white-space:nowrap;color:#3a1c04;background:linear-gradient(#ffe48a,#f2a92c);border:3px solid #241527;box-shadow:0 4px 0 #7a3c0a,inset 0 2px 0 #fff6c8}#climb canvas{width:24px;height:24px;flex:none}#climb span{padding:0 3px 8px}#climb small{position:absolute;left:0;right:0;bottom:2px;font-size:13px;font-weight:700;text-align:center;line-height:1}#climb.can{animation:pulse .9375s infinite}#climb[aria-pressed=true]{border-color:#fff;background:linear-gradient(#fff3b8,#ffc93c)}.calm #climb{animation:none}
.rungs{list-style:none;margin:8px 0 12px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.rungs li{background:#ffffff1c;border:3px solid transparent;border-radius:12px;padding:3px 0 4px;display:grid;justify-items:center;line-height:1.05}.rungs canvas{width:56px;height:56px}.rungs b{font-weight:800;font-size:min(13px,3.4vw);letter-spacing:-.02em}.rungs small{font-weight:800;font-size:14px;margin-top:2px}.rungs .beat{background:linear-gradient(#ffe48a,#f2a92c);color:#3a1c04;border-color:#fff3c4}.rungs .now{border-color:#ff7d6b}.rungs .now small{color:#ffb0a2}
#ladder{margin:0 0 8px;width:min(360px,calc(100vw - 32px))}#ladder .now{border-color:var(--gold)}#ladder .now small{color:var(--gold)}#ladder canvas{width:40px;height:40px}@media(max-height:620px){#ladder canvas{width:32px;height:32px}#ladder{margin-bottom:4px}.rungs canvas{width:46px;height:46px}#offer h2{font-size:24px}#offer:has(#ladder:not([hidden])) p{margin-bottom:8px;font-size:15px}#offer:has(#ladder:not([hidden])) #cards{gap:7px}#offer:has(#ladder:not([hidden])) #cards button{min-height:76px;padding-block:6px 4px}}
.best #title{color:var(--gold);animation:cheer .5s cubic-bezier(.3,1.7,.6,1) both}.best #rungs .beat{animation:cheer .45s cubic-bezier(.3,1.7,.6,1) calc(.25s + var(--i)*.14s) both}@keyframes cheer{from{transform:scale(.3);opacity:0}}.calm .best #title,.calm .best #rungs .beat{animation:none}@media(prefers-reduced-motion:reduce){#climb.can,.best #title,.best #rungs .beat{animation:none}}
#climb.aside{left:38.5%;min-width:114px;justify-content:center}#climb.aside canvas{display:none}@media(max-height:740px){#climb.aside{left:34.5%;min-width:104px;height:36px;top:calc(48px + env(safe-area-inset-top));font-size:14px}#climb.aside span{padding-bottom:11px}#climb.aside small{bottom:0;font-size:12px;letter-spacing:-.02em}}   /* room for the door in the giant's side */
#climb[hidden],.rungs[hidden]{display:none}#climb:has(~#news:not(.off)){visibility:hidden}@media(max-height:430px){#ladder{display:none}}@media(max-height:700px){#climb:not([hidden])~#remind{top:calc(104px + env(safe-area-inset-top))}}`;
function build() {
  const style = document.createElement('style'); style.textContent = STYLE; document.head.append(style); const face = '<canvas width="96" height="96"></canvas>';
  find('news').insertAdjacentHTML('beforebegin', `<button id="climb" aria-label="${C.PLAN.name}" aria-pressed="false" hidden>${face + face}<span>Boss Climb</span>${face + face}<small></small></button>`);
  find('offer').insertAdjacentHTML('afterbegin', '<ol id="ladder" class="rungs" hidden></ol>'); find('lead').insertAdjacentHTML('afterend', '<ol id="rungs" class="rungs" hidden></ol>');
}
const best = o => o.n === C.ORDER.length ? `all four in ${C.clock(o.t)}` : `${o.n} of 4 in ${C.clock(o.t)}`;
root.Ascent = kit => {
  const { $, text, word, soon, burst, buzz, rattle, portrait, H, now } = kit; build(); let faces = false; $('climb').onclick = kit.choose;
  // The four bosses in a row: beaten with a time, stopped here, or still ahead. "at" is the one being faced.
  function rungs(e, d, at, stopped) { e.innerHTML = C.ORDER.map((k, i) => `<li class="${d[i] ? 'beat' : i === at ? 'now' : ''}" style="--i:${i}"><canvas width="112" height="112"></canvas><b>${foe(i)}</b><small>${d[i] ? C.clock(d[i].t) : i === at ? stopped ? 'Got you' : 'Next' : '?'}</small></li>`).join(''); [...e.querySelectorAll('canvas')].forEach((c, i) => portrait(c, C.ORDER[i], !!d[i] || i <= at, '#35565c')); }
  return {
    // ---------- the map ----------
    // The first time the sign goes up the map says so, once. "hints.climb" is 1 from then on, and 2 once a climb has been played, when the sign stops pulsing.
    greet() { const { save, ready, part } = now(); if (!ready || save.hints.climb || save.climb || part) return false; save.hints.climb = 1; return true; },
    sign() {
      const { save, ready, part, on } = now(), b = $('climb'), o = save.climb; b.hidden = !ready; if (!ready) return; b.setAttribute('aria-pressed', on); b.classList.toggle('can', !o && !(save.hints.climb > 1));
      text(b.lastElementChild, part ? 'Run waiting' : o ? `Best ${o.n === C.ORDER.length ? C.clock(o.t) : `${o.n} of 4`}` : save.hints.climb > 1 ? 'Not climbed yet' : 'New'); if (faces) return; faces = true; [...b.querySelectorAll('canvas')].forEach((e, i) => portrait(e, C.ORDER[i], true));
    },
    card() {
      const { save, part } = now(); $('chips').hidden = true; text($('where'), C.PLAN.name);
      text($('what'), part ? `Your climb is waiting at ${foe(C.facing(part))}, boss ${C.facing(part) + 1} of 4, with ${part.lights} ${part.lights === 1 ? 'lantern' : 'lanterns'} lit.` : `${C.PLAN.lead} ${save.climb ? `Your best: ${best(save.climb)}. ` : ''}${kit.prize()}`);
    },
    book() { const { save, ready } = now(); return ready ? ` Boss Climb: ${save.climb ? best(save.climb) : 'no best yet'}.` : ''; },
    // The Play button's words, and whether the results show the row. "kept" is a climb put away.
    play(results, map, kept, other) {
      const { g, on } = now(); $('rungs').hidden = !results || !g || g.special !== C.ID; $('card').classList.toggle('best', results && !!g.record); if (!on || other) return;
      text($('play'), kept ? `Carry on from boss ${C.facing(kept) + 1}` : results ? g.over === 'won' ? 'Climb again' : 'Try again' : map ? 'Start the climb' : `Play the ${C.PLAN.name.slice(4)}`);
    },
    // ---------- the climb ----------
    at: g => `boss ${C.facing(g) + 1} of 4`,
    bar: g => `Boss ${C.facing(g) + 1} of 4\n${C.clock(g.time)}`,
    wave(e, last) {
      const who = foe(C.rung(e.n)), boss = R.isBoss(now().g); word(200, -H * 3.4, last ? 'The last boss!' : boss ? `${who}!` : `${who}’s critters`, boss ? '#ffd23f' : '#fff', boss ? 44 : 30, 1.4);
      if (last) { rattle(14); root.Fx.wash('#ff5fa2', .3); kit.lean(); }
    },
    // A boss falls: who, how many are left, and whether that is further than ever.
    down(type) {
      const { g, save, calm } = now(), n = C.down(g).length, further = save.climb && save.climb.n < n; word(200, -H * 4.3, `${R.CRITTERS[type].name} is down!`, '#ffd23f', 33, 2.2);
      word(200, -H * 3.75, n === C.ORDER.length ? 'That’s all four!' : further ? 'Further than ever!' : `${C.ORDER.length - n} to go`, further ? '#4fe0b0' : '#fff', 24, 2.2); root.Fx.wash('#ffd23f', .3); buzz(60);
      for (let i = 0; i < (calm ? 1 : 4); i++) soon(.1 + i * .12, () => { const X = 60 + i * 93, Y = -H * (2 + i % 2 * 2); root.Fx.star(X, Y, 44, '#fff6d8'); burst(X, Y, 14, ['#ffd23f', '#ff6f91', '#4fe0b0', '#fff'], 300, 5); });
    },
    // The choice of a keepsake also says who is next. In Endless it says what it always has.
    offer() {
      const { g, on } = now(), n = C.down(g).length; $('ladder').hidden = !on; if (on) rungs($('ladder'), C.down(g), n);
      text($('offer').querySelector('p'), on && n < C.ORDER.length ? `${n === 3 ? 'Last of all' : 'Next'}: ${foe(n)}${C.PLAN.second.includes(C.ORDER[n]) ? ', stronger than you’ve met before' : ', and it’s quicker here'}.` : 'It stays with you for the rest of this run.');
    },
    // ---------- the results ----------
    // How far a climb got, and how it compares with the best one. "was" is the best before this climb.
    summit(win, { was, record }, thanks) {
      const { g, save } = now(), d = C.down(g), n = d.length, o = C.score(g), at = Math.min(3, n), boss = g.leaks.some(l => l.type === C.ORDER[at]), first = save.hints.climb !== 2; g.record = record; save.hints.climb = 2; rungs($('rungs'), d, win ? 9 : at, true);
      text($('title'), win && !(record && was) ? 'All four beaten!' : record && was ? 'New best!' : n ? `${n} of 4 beaten` : 'Lanterns out');
      const how = win ? `All four bosses in ${C.clock(o.t)}, with ${g.lights} of ${g.full} lanterns lit.` : !g.reason ? 'You stopped the climb there.' : boss ? `${foe(at)} got past you.` : `${foe(at)}’s critters got past you.`, gap = was && was.n === n ? Math.max(1, Math.round(was.t - o.t)) : 0;
      text($('lead'), how + (record && was ? gap ? ` That’s ${gap} second${gap === 1 ? '' : 's'} faster than before.` : ` Your best was ${was.n} of 4.` : was ? ` Your best is ${best(was)}.` : record && first ? ' Your best climb is kept: bosses beaten first, then time.' : '') + (g.amber || thanks ? ` You earned ${g.amber + thanks} amber.` : ''));
      if (record) root.Sound.play('finer', n);
    } };
};
})(globalThis);
