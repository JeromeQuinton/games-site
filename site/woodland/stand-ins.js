// Crude versions of Art, Sound and Village so that every part runs alone. Real files add to these globals.
(function (root) {
  const COL = { sorrel: '#e8874a', kit: '#8b96a5', moss: '#7fb86a', purl: '#efe6dc', brass: '#8a5a3c', nim: '#b9a28a', decoy: '#d9b36c' }, T = { ground: '#4c7a55', wet: '#4f9fb5', deep: '#1f5d78', rock: '#6f7a78', tree: '#234f3c', soil: '#7a5a3c', seed: '#8a6a44', cover: '#5fae55', oil: '#2b2433', fire: '#ff8a3c', ice: '#cdeef5', mud: '#5f4a36', thorn: '#6d3b50', plank: '#b98a55', glass: '#a9dfe6', root: '#5a3d2a', dark: '#17202c', void: '#0d1a1c', barrier: '#a46f3e' };
  const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 45% 45%)`; };
  const blob = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const word = (g, s, x, y, size, col) => { g.save(); g.fillStyle = col || '#fff3d7'; g.font = `700 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
  root.Art = { standin: true,
    tile(g, n, x, y, w, h) { g.fillStyle = T[n] || '#777'; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 7); g.fill(); },
    unit(g, type, x, y, s, o = {}) { g.save(); if (o.alpha !== undefined) g.globalAlpha *= o.alpha; const c = COL[type] || hue(type), b = Math.sin((o.t || 0) * 4) * s * .02; g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y, s * .3, s * .1, 0, 0, 7); g.fill(); if (o.pose === 'down') { blob(g, x, y - s * .15, s * .22, c); g.restore(); return; } blob(g, x, y - s * .3 + b, s * .3, c); blob(g, x, y - s * .72 + b, s * .26, o.flash ? '#fff' : c); for (const d of [-1, 1]) blob(g, x + d * s * .1 + (o.face || 1) * s * .04, y - s * .74 + b, s * .045, '#142e30'); g.restore(); },
    prop(g, type, x, y, s, o = {}) { blob(g, x, y - s * .3, s * .32, o.used ? '#a8d29d' : '#ffbc62'); word(g, type.slice(0, 6), x, y - s * .3, s * .17, '#142e30'); },
    portrait(g, who, x, y, s) { blob(g, x + s / 2, y + s / 2, s * .46, COL[who] || hue(who)); for (const d of [-1, 1]) blob(g, x + s / 2 + d * s * .14, y + s * .46, s * .05, '#142e30'); },
    backdrop(g, theme, W, H) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#142e30'); q.addColorStop(1, '#2f5a48'); g.fillStyle = q; g.fillRect(0, 0, W, H); },
    scene(g, place, W, H) { root.Art.backdrop(g, place, W, H); }, veil() { },
    building(g, type, state, x, y, s) { g.fillStyle = state === 'ruined' ? '#4c4a46' : '#a56a45'; g.fillRect(x - s * .4, y - s * .6, s * .8, s * .6); g.fillStyle = '#c96a48'; g.beginPath(); g.moveTo(x - s * .5, y - s * .6); g.lineTo(x, y - s); g.lineTo(x + s * .5, y - s * .6); g.fill(); },
    icon(g, n, x, y, s, col) { word(g, n.slice(0, 2), x, y, s * .55, col); },
    fx(g, kind, x, y, s, k) { g.save(); g.globalAlpha = 1 - k; g.strokeStyle = { spark: '#ffe27a', splash: '#9fd6dd', burn: '#ff8a3c', heal: '#a8d29d' }[kind] || '#fff3d7'; g.lineWidth = s * .08; g.beginPath(); g.arc(x, y, s * (.15 + k * .5), 0, 7); g.stroke(); g.restore(); },
  };
  root.ArtStandIn = { ...root.Art };
  root.Sound = {}; for (const f of ['wake', 'sleep', 'mute', 'volume', 'scene', 'danger', 'faces', 'chimes', 'relight', 'play', 'voice']) root.Sound[f] = () => { };
  root.Village = { standin: true, came() { }, close() { }, open(el, G) { el.innerHTML = '<div style="padding:70px 18px"><h1>Kindlewick</h1><p>' + G.save.buttons + ' buttons</p></div>'; for (const q of G.quests()) { const b = document.createElement('button'); b.className = 'go'; b.style.margin = '6px 0'; b.textContent = q.quest.name + (q.state === 'done' ? ' ✓' : ''); b.disabled = q.state === 'locked'; b.onclick = () => G.start(q.quest.id); el.firstChild.append(b); } } };
})(window);
