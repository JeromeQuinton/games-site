// What the game says about the found gadgets: their events, their teaching cards, their journal pages and pictures. Loaded after their pictures and before game.js.
window.FoundWords = (() => {
  const F = window.Found, A = window.FoundArt, CARD = { zip: 'fzip', sheet: 'fsheet', cat: 'fcat' }, name = id => F.FOUND[id].name;
  const SHORT = { zip: 'Zip Line: a ride to the stairs.', sheet: 'Ghost Sheet: scare guards from behind.', cat: 'Alley Cat: fetches small loot.' };
  const EVENTS = {
    findNear(e, S) { S.hint(`${SHORT[e.id]} Stand still to take it.`, 5); if (!S.seen('finds')) S.card('finds'); },
    find(e, S) { S.shout(e.x, e.y - 40, `${name(e.id)}!`, '#ffdf8a', 26); if (S.seen(CARD[e.id])) S.hint(F.FOUND[e.id].text, 4); else S.card(CARD[e.id]); S.burst(e.x, e.y - 14, 16); S.hold(0.08); S.buzz([15, 40, 15]); },
    zipOn(e, S) { S.shout(e.x, e.y - 50, 'Wheee!', '#ffdf8a', 26); S.hint(''); S.buzz([10, 30, 10, 30, 10]); },
    zipOff(e, S) { S.burst(e.x, e.y + 6, 12); S.shake(0.2); S.buzz(25); },
    zipHeavy(e, S) { S.hint(`The line won’t hold that bag. Tap to throw out ${S.n(Math.ceil(e.over))} of weight.`, 4); },
    boo(e, S) { S.hold(0.08); S.buzz([20, 30, 20]); },
    catGrab(e, S) { S.pop(e.x, e.y - 16, 'Miaow!', '#ffdf8a'); }
  };
  const at = (g, x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k, k); f(); g.restore(); }, icon = (g, id, x, y, k) => at(g, x, y, k, () => A.icon(g, id));
  const LESSONS = {
    finds: ['Lost property', 'Somebody left two gadgets behind. Stand still beside one to take it, and the other box shuts. It’s yours until this heist ends.', [g => { icon(g, 'zip', -32, -10, 1.15); icon(g, 'sheet', 32, -10, 1.15); }]],
    fzip: ['Zip Line', 'Once the stairs are open, go back to where you came in and stand still. You ride over everyone, once a floor. It won’t hold a bag over 14.', [g => icon(g, 'zip', 0, -10, 1.7)]],
    fsheet: ['Ghost Sheet', 'Creep up behind a guard and they faint for 12 seconds. The scream brings any guard close by. Dogs aren’t scared.', [g => icon(g, 'sheet', 0, -10, 1.7)]],
    fcat: ['Alley Cat', 'Stand still and she fetches the nearest small thing. She mews when she grabs it, and guards close to her come to look.', [g => icon(g, 'cat', 0, -14, 1.7)]]
  };
  if (F && A) {
    const page = (id, k, line, know) => ({ id: k, group: 'handy', at: 'any', from: 'floors 3 to 6, on some nights', name: name(id), line, know, see: r => r.found === id });
    (window.Hideouts = window.Hideouts || []).push({ id: 'hotel', journal: [
      page('zip', 'zipline', 'One careful owner. One careless one.', 'Go back to where you came in once the stairs are open, and ride over everyone. Keep your bag at 14 or less.'),
      page('sheet', 'ghostsheet', 'Thread count: terrifying.', 'Scare a guard from behind when no other guard is close by. The scream carries.'),
      page('cat', 'alleycat', 'Works for fish. Won’t sign anything.', 'Stand somewhere safe and let her do the walking. Guards look where she mews, not where you are.')
    ] });
    const art = { zipline: g => icon(g, 'zip', 0, -26, 1.5), ghostsheet: g => icon(g, 'sheet', 0, -26, 1.5), alleycat: g => icon(g, 'cat', 0, -28, 1.5) };
    if (window.Pages) Object.assign(Pages.PIC, art); else (window.Portraits = window.Portraits || []).push(() => art);
  }
  return { event(e, S) { if (!Object.hasOwn(EVENTS, e.type)) return false; EVENTS[e.type](e, S); return true; }, lessons: LESSONS, tips: { boo: 'Terrified!' } };
})();
