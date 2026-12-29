// How gear looks: a small picture of each piece, the choice on the Team page, and the card for a new find. The rules are in gear.js.
(function (root) {
const K = root.Gear, R = root.Rules, INK = '#17242b', name = k => R.MATES[k].name;
const path = (q, l, close = true) => { q.beginPath(); l.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); if (close) q.closePath(); };
const blob = (q, x, y, a, b, fill) => { q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.fillStyle = fill; q.fill(); q.stroke(); };
const bell = (q, fill, dark) => { q.beginPath(); q.moveTo(-9, 7); q.quadraticCurveTo(-7, 4, -7, -2); q.quadraticCurveTo(-6, -10, 0, -10); q.quadraticCurveTo(6, -10, 7, -2); q.quadraticCurveTo(7, 4, 9, 7); q.closePath(); q.fillStyle = fill; q.fill(); q.stroke(); q.fillStyle = dark; q.fillRect(-8, 3.5, 16, 2.4); };
const DRAW = {
  mortar(q) { q.beginPath(); q.moveTo(-6, -5); q.quadraticCurveTo(-13, 9, 0, 9); q.quadraticCurveTo(13, 9, 6, -5); q.closePath(); q.fillStyle = '#b98352'; q.fill(); q.stroke(); blob(q, 0, -6, 7, 3.4, '#dff3e6'); q.strokeStyle = '#7a4c27'; q.lineWidth = 1.6; path(q, [[-7.5, 0], [7.5, 0]], false); q.stroke(); q.fillStyle = '#7dffcf'; q.fillRect(-1.4, 2, 2.8, 6); q.fillRect(-3, 3.6, 6, 2.8); },
  clay(q) { blob(q, 0, 4, 10, 6, '#9c5f45'); blob(q, -1, -1, 7, 6.5, '#c07d5c'); blob(q, 1, -6, 3.6, 3, '#d79a78'); q.fillStyle = '#7fd4ff'; for (const [x, y] of [[-8, -7], [8, -4]]) { q.beginPath(); q.moveTo(x, y - 4); q.quadraticCurveTo(x + 4, y + 2, x, y + 2.6); q.quadraticCurveTo(x - 4, y + 2, x, y - 4); q.fill(); } },
  boots(q) { for (const [x, c] of [[-4.5, '#7d4a2a'], [3.5, '#a8683c']]) { path(q, [[x - 4, -9], [x + 3, -9], [x + 3, 0], [x + 7, 3], [x + 7, 8], [x - 4, 8]]); q.fillStyle = c; q.fill(); q.stroke(); q.fillStyle = '#ffd98a'; q.fillRect(x - 4, -9, 7, 3); q.fillStyle = '#4b4f55'; q.fillRect(x - 4, 5.8, 11, 2.4); } },
  skip(q) { q.strokeStyle = '#9fd8ff'; q.lineWidth = 2; q.beginPath(); q.arc(-5, 6, 6, Math.PI, 0); q.arc(5, 6, 4, Math.PI, 0); q.stroke(); q.strokeStyle = INK; q.lineWidth = 1.8; blob(q, -7, -1, 5, 3.2, '#cfd6d3'); blob(q, 1, -5, 4, 2.7, '#aab5b3'); blob(q, 8.5, 1, 3, 2.1, '#8d9a99'); },
  sun(q) { q.fillStyle = '#ffb03b'; for (let i = 0; i < 8; i++) { q.save(); q.rotate(i * Math.PI / 4); q.fillRect(-1.5, -13, 3, 5); q.restore(); } bell(q, '#ffd23f', '#d98a14'); blob(q, 0, 8.5, 2.6, 2.2, '#d98a14'); },
  hush(q) { bell(q, '#9db4e8', '#5267a6'); blob(q, 0, 8.5, 2.6, 2.2, '#5267a6'); q.strokeStyle = '#e8574a'; q.lineWidth = 3.4; path(q, [[-8.5, -1], [8.5, 2]], false); q.stroke(); } };
function icon(q, id, x, y, z = 1) { q.save(); q.translate(x, y); q.scale(z, z); q.lineWidth = 1.8; q.lineJoin = 'round'; q.strokeStyle = INK; DRAW[id](q); q.restore(); }
// The one a mate wears in a fight sits on a dark disc, so it reads over any wall.
function badge(q, id) { q.beginPath(); q.arc(0, 0, 11.5, 0, 7); q.fillStyle = '#fff3d6'; q.fill(); q.lineWidth = 2; q.strokeStyle = INK; q.stroke(); icon(q, id, 0, .5, .74); }
const pic = id => `<canvas data-gear-pic="${id}" width="96" height="96"></canvas>`;
function paint(box) { for (const c of box.querySelectorAll('[data-gear-pic]')) icon(c.getContext('2d'), c.dataset.gearPic, 48, 50, 3.2); }
// The Team page: a pair for every mate who has something to carry.
function shelf(save, rank, known) {
  const mine = K.owned(save), kinds = [...new Set(mine.map(p => p.kind))].filter(known).sort((a, b) => a - b), next = K.LIST.length - mine.length; if (!kinds.length) return '';
  return `<h2>Gear</h2><p>Each mate can carry one piece from rank ${K.SLOT}. ${next ? 'Every new star or storm mark finds another.' : 'You’ve found it all.'} Critters on Storm levels hold on a little tighter for each piece you bring.</p>` + kinds.map(k => `<h3>${name(k)}${rank(k) < K.SLOT ? `<small>opens at rank ${K.SLOT}</small>` : ''}</h3><div class="row two gear">${K.LIST.filter(p => p.kind === k).map(p => K.has(save, p.id) ? `<button data-gear="${p.id}" aria-pressed="${rank(k) >= K.SLOT && (save.gear || {})[k] === p.id}" ${rank(k) < K.SLOT ? 'disabled' : ''}>${pic(p.id)}${p.name}<small>${p.tell}. ${p.best}.</small></button>` : '<button disabled><i>?</i><small>Not found yet</small></button>').join('')}</div>`).join('');
}
// The results: what this win found. The button hands it over when that mate is ready for it.
function find(save, ids, rank, known) {
  return ids.map(id => { const p = K.LIST.find(p => p.id === id), can = known(p.kind) && rank(p.kind) >= K.SLOT, worn = (save.gear || {})[p.kind] === id; return `<li>${pic(id)}<span><b>Gear found: ${p.name}</b>For ${known(p.kind) ? name(p.kind) : 'a mate you haven’t met'}. ${p.tell}.${can ? worn ? `<em>${name(p.kind)} has it.</em>` : `<div><button data-gear="${id}">Give it to ${name(p.kind)}</button></div>` : known(p.kind) ? `<em>${name(p.kind)} can carry it from rank ${K.SLOT}.</em>` : ''}</span></li>`; }).join('');
}
root.GearLook = { icon, badge, paint, shelf, find };
})(globalThis);
