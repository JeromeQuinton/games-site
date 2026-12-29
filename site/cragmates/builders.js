// Master Builders: how well a tower was won, read from the save. It changes only how the tower looks on the map; world.js and town.js draw it.
// Step 1 is any win. Step 2 is every lantern lit, or the special battle won, or any Heroic win. Step 3 is Heroic and the special battle both won.
// "special" and "hero" have always been saved for each tower, so old saves show the right step at once. "lit" (every lantern lit) is kept from version 51 on.
(function (root) {
const NAMES = ['', 'plain repairs', 'carved stonework', 'golden lantern tops'];
const DOOR = 10, has = (save, k, i) => +((save[k] || {})[i] || 0) > 0;   // Hollow Mountain has no special battle, so Heroic alone makes it golden
const step = (save, i) => (save.best || {})[i] !== 10 ? 0 : has(save, 'hero', i) && (i === DOOR || has(save, 'special', i)) ? 3 : has(save, 'hero', i) || has(save, 'special', i) || has(save, 'lit', i) ? 2 : 1;
// One short line on what earns the next step. "battle" says whether the special battle here is offered yet, and "heroic" whether Heroic is. The battle isn't named, because some are called things like "Lights out".
function next(save, i, battle, heroic) {
  const n = step(save, i); if (n === 1) return `Win with every lantern lit${battle ? ', or win the special battle,' : ','} for carved stonework.`;
  if (n !== 2 || !heroic) return ''; const need = [!has(save, 'hero', i) && 'on Heroic', !has(save, 'special', i) && battle && 'the special battle'].filter(Boolean); return need.length ? `Win ${need.join(' and ')} for golden lantern tops.` : '';
}
root.Builders = { NAMES, step, next };
if (typeof module !== 'undefined') module.exports = root.Builders;
})(typeof self !== 'undefined' ? self : globalThis);
