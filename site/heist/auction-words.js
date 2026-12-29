// What the auction says. Loaded after its pictures and before game.js. S is the game's own set of tools: S.shout(x, y, words, colour, size), S.pop, S.hint, S.buzz, S.shake, S.burst.
window.SaleWords = (() => {
  const EVENTS = {
    'au-bid'(e, S) { S.buzz(6); },
    'au-once'(e, S) { S.shout(180, 126, 'Going once…', '#fff6e2', 22); },
    'au-twice'(e, S) { S.shout(180, 126, 'Going twice…', '#ffd95e', 26); S.buzz(10); },
    'au-sold'(e, S) { S.shout(180, 126, 'Sold!', '#ff9d5c', 34); S.shake(0.25); S.buzz(25); },
    'au-snatch'(e, S) { S.shout(180, 126, e.lot.star ? 'Not the diamond!' : ['Stop, thief!', 'I say!', 'That’s not a bid!', 'Well, really!'][e.lot.n % 4], '#fff6e2', 24); S.burst(e.x, e.y - 24, e.lot.star ? 26 : 12); S.buzz([12, 30, 12]); if (e.lot.star) S.party && S.party(); },
    'au-over'(e, S) { S.shout(180, 126, 'Sale over!', '#ffd95e', 34); S.hint('Get to the stairs before the guards count up!', 4); },
    'au-lights'(e, S) { S.shout(180, 126, 'Count the silver!', '#ff9d5c', 28); }
  };
  const back = (g, c = '#5a2534') => { g.fillStyle = c; g.beginPath(); g.roundRect(-58, -74, 116, 88, 10); g.fill(); g.clip(); }, own = f => g => { g.save(); try { f(g); } finally { g.restore(); } };
  // One lot under the lamp with its price, and somebody hovering beside it.
  const lotted = (g, who) => { back(g); const q = g.createRadialGradient(-18, -8, 4, -18, -8, 52); q.addColorStop(0, '#fff0c0c0'); q.addColorStop(1, '#fff0c000'); g.fillStyle = q; g.fillRect(-70, -60, 120, 110); g.save(); g.translate(-18, -4); AuctionArt.plinth(g); AuctionArt.goods(g, { kind: 'vase', w: 3 }, 0, -15, 1.2, 0, true); g.restore(); g.save(); g.translate(30, 6); g.scale(0.9, 0.9); Sprites.thief(g, who, { face: 'side', flip: true, m: 0, t: 0, w: 0 }); g.restore(); g.translate(-14, 10); g.scale(0.8, 0.8); g.translate(-180, -200); AuctionArt.tag(g, { rows: [], phase: 'once' }, { price: 850, bids: 0, x: 180, y: 200 }, true); };
  const boss = g => { back(g); g.translate(0, 2); AuctionArt.boss(g, { phase: 'twice', k: 0.5 }, null, 0, true); };
  const row = g => { back(g); g.translate(0, -8); AuctionBidders.row(g, { x: 0, y: 999 }, { lots: [], i: -1, phase: 'bid' }, { n: 0, x: 0, y: -13, mode: 'up', t: 1, k: 0.5, block: { x: -35, y: 0, h: 13 } }, 0, true); };
  const lessons = me => ({ sale: ['The Emergency Auction', 'Grab each treasure before the hammer falls. The longer you wait, the more it’s worth.', [own(g => lotted(g, me()))]] });
  if (window.Auction && window.AuctionArt && window.AuctionBidders) {
    const near = (r, p, d) => Math.hypot(p.x - r.x, p.y - r.y) < d;
    (window.Hideouts = window.Hideouts || []).push({ id: 'museum', journal: [
      { id: 'auction', group: 'traps', from: 'floor 6, on some nights', name: 'Emergency auction', line: 'Everything must go. Some of it already has.', know: 'A price climbs until the hammer falls. Take the lot on “going twice” and you get a tip as well.', see: (r, F) => !!F.sale && F.sale.i >= 0 },
      { id: 'auctioneer', group: 'folk', from: 'floor 6, at an auction', name: 'The auctioneer', line: 'Has sold his own chair twice. Now he stands.', know: 'He looks and points at the lot that’s for sale. The yellow flag shows which one comes after it.', see: (r, F) => !!F.sale && near(r, F.sale.boss, 170) },
      { id: 'bidders', group: 'folk', from: 'floor 6, at an auction', name: 'The bidders', line: 'One of them only came in to get out of the rain.', know: 'Paddles twitch, then go up. Nobody can see past raised paddles, but guards see over the heads of a quiet row.', see: (r, F) => !!F.sale && F.sale.rows.some(q => near(r, q, 110)) },
      { id: 'salestar', group: 'handy', from: 'floor 6, at an auction', name: 'Star of the Sale', line: 'One careful owner, who doesn’t know it’s gone.', know: 'It comes last, on the stage, and is worth far more than any other lot. Guards come running after the sale.', see: (r, F) => !!F.sale && F.sale.i === F.sale.lots.length - 1 }
    ] });
    const art = { auction: own(g => lotted(g, 'magpie')), auctioneer: own(boss), bidders: own(row), salestar: own(g => { g.translate(0, -4); g.scale(1.35, 1.35); AuctionArt.goods(g, { kind: 'salestar', w: 5 }, 0, 0, 1, 0, true); }) };
    if (window.Pages) Object.assign(Pages.PIC, art); else (window.Portraits = window.Portraits || []).push(() => art);
  }
  return { event(e, S) { if (!Object.hasOwn(EVENTS, e.type)) return e.type.startsWith('au-'); EVENTS[e.type](e, S); return true; }, lessons, notes: { sale: 'Seven lots. Prices climb until the hammer falls.' }, tips: { gavel: 'On the last knock!' } };
})();
