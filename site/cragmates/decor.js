// Dressing a tower: lanterns, banners and roofs bought with spare amber. For show only: core.js never reads any of this, and nothing here may ever change how a fight goes.
// A piece is bought once and can then go on every tower. In the save, "decor.own" holds what has been bought, and "decor.on[stage]" is [lanterns, banner, roof, colour] for each dressed tower, with '' for the plain look.
(function (root) {
const KINDS = [
  { id: 'lamp', name: 'Lanterns', plain: 'Iron lanterns', list: [['paper', 'Paper lanterns', 10], ['tulip', 'Tulip lamps', 14], ['star', 'Star lanterns', 20], ['crystal', 'Crystal lamps', 28], ['moon', 'Moon lamps', 40]] },
  { id: 'flag', name: 'Banners', plain: 'No banners', list: [['bunting', 'Bunting', 8], ['garland', 'Garlands', 12], ['scarf', 'Knitted scarves', 16], ['silk', 'Long silks', 24], ['royal', 'Royal banners', 34]] },
  { id: 'roof', name: 'Roofs', plain: 'Bare stone', list: [['thatch', 'Thatch', 12], ['tile', 'Clay tiles', 18], ['toad', 'Toadstools', 24], ['dome', 'Starry domes', 32], ['scale', 'Dragon scales', 45]] }];
for (const k of KINDS) k.list = k.list.map(([id, name, cost]) => ({ id, name, cost }));
const DYES = [['Sea', '#1f938c'], ['Moss', '#4a9440'], ['Sky', '#3b72cf'], ['Plum', '#8048b8'], ['Rose', '#d3527e'], ['Saffron', '#e29a2c']];
const ALL = KINDS.flatMap(k => k.list), NEED = 4, plain = v => !!v && typeof v === 'object' && !Array.isArray(v), PLAIN = ['', '', '', 0];
const piece = id => ALL.find(o => o.id === id), owns = (save, id) => !id || !!((save.decor || {}).own || {})[id];
const tidy = (v, own) => Array.isArray(v) ? [...KINDS.map((k, n) => k.list.some(o => o.id === v[n]) && own[v[n]] ? v[n] : ''), Number.isInteger(v[3]) && DYES[v[3]] ? v[3] : 0] : [...PLAIN];
const bare = v => !v[0] && !v[1] && !v[2];
function mend(o, stages) { // drops anything damaged, and never shows a piece that hasn't been bought
  if (!('decor' in o)) return o; const d = plain(o.decor) ? o.decor : {}, own = {}, on = {}; for (const p of ALL) if (plain(d.own) && d.own[p.id]) own[p.id] = 1;
  if (plain(d.on)) for (const i in d.on) if (String(+i) === i && Number.isInteger(+i) && +i >= 0 && +i < stages) { const v = tidy(d.on[i], own); if (!bare(v)) on[i] = v; }
  if (Object.keys(own).length) o.decor = { own, on }; else delete o.decor; return o;
}
const at = (save, i) => [...(((save.decor || {}).on || {})[i] || PLAIN)];
// Both give back true if something changed.
function buy(save, id) { const p = piece(id); if (!p || owns(save, id) || !(save.amber >= p.cost)) return false; save.amber -= p.cost; const d = save.decor || {}; save.decor = { own: { ...d.own, [id]: 1 }, on: { ...d.on } }; return true; }
function put(save, stages, look) { if (!save.decor) return false; const v = tidy(look, save.decor.own), on = { ...save.decor.on }; for (const i of stages) if (bare(v)) delete on[i]; else on[i] = [...v]; const was = JSON.stringify(save.decor.on); save.decor = { ...save.decor, on }; return JSON.stringify(on) !== was; }
const spent = save => ALL.reduce((n, p) => n + (((save.decor || {}).own || {})[p.id] ? p.cost : 0), 0);
// Offered once four towers are won, so it never competes with a newcomer's first upgrades. Someone who already owns a piece always keeps the page.
const open = save => !!save.taught && (!!save.decor || Object.values(save.best || {}).filter(n => n >= 10).length >= NEED);
root.Decor = { KINDS, DYES, ALL, NEED, PLAIN, piece, owns, tidy, bare, mend, at, buy, put, spent, open };
if (typeof module !== 'undefined') module.exports = root.Decor;
})(typeof self !== 'undefined' ? self : globalThis);
