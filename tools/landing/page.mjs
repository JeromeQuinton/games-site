// The front page: K82 Games. Built from games.json, so a game's name, line, colour and address are changed there and nowhere else.
import fs from 'node:fs'; import path from 'node:path';
const here = new URL('.', import.meta.url).pathname, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const phone = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.6 18.3h2.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

export function landing(all, site) {
  const out = path.join(site, 'home'), games = Object.entries(all); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out + '/fonts', { recursive: true });
  for (const f of ['ride.js', 'home.js', 'art.js', 'home.css', 'logo.png', 'share.png', 'icon-192.png']) fs.copyFileSync(here + f, `${out}/${f}`);
  fs.copyFileSync(here + 'fonts/unbounded.woff2', out + '/fonts/unbounded.woff2');
  // Each game's name is set in that game's own lettering, from the fonts already kept for it.
  const face = (game, family, weight) => {
    const css = fs.readFileSync(`${here}../fonts/${game}/fonts.css`, 'utf8'), rule = css.split('\n').find(l => l.includes(`'${family}'`) && l.includes('font-style: normal') && (!weight || l.includes(`font-weight: ${weight};`))); if (!rule) return '';
    const from = rule.match(/fonts\/([\w-]+\.woff2)/)[1], to = `${game}-${family.replace(/\W+/g, '').toLowerCase()}.woff2`; fs.copyFileSync(`${here}../fonts/${game}/${from}`, `${out}/fonts/${to}`);
    return rule.replace(/fonts\/[\w-]+\.woff2/, '/home/fonts/' + to);
  };
  const faces = [`@font-face { font-family: 'Unbounded'; font-weight: 800; font-display: swap; src: url(/home/fonts/unbounded.woff2) format('woff2'); }`, face('glidewick', 'Figtree', 500), face('glidewick', 'Figtree', 800), ...games.map(([k, g]) => g.face ? face(k, g.face[0], g.face[1]) : '')].filter(Boolean);
  const title = g => esc(g.title || g.short), up = g => g.orientation === 'portrait';
  const quick = ([k, g]) => `<li><a href="/${g.slug}/" data-game="${k}"><img src="/${g.slug}/icon-192.png" alt="" width="76" height="76"><span>${esc(g.short)}</span></a></li>`;
  const stop = ([k, g]) => `<li class="stop ${up(g) ? 'tall' : 'wide'}"><a href="/${g.slug}/" data-game="${k}" data-save="${g.save}" style="--c:${g.colour};--name:'${g.face?.[0] || 'Unbounded'}';--w:${g.face?.[1] || 400}"><span class="pic"><img data-art="${k}" alt="" width="${up(g) ? 780 : 960}" height="${up(g) ? 916 : 690}"></span><span class="say"><strong class="name" role="heading" aria-level="2">${title(g)}</strong><span class="line">${esc(g.line)}</span><span class="row"><span class="go">Play</span><span class="hold">${phone}Hold your phone ${up(g) ? 'upright' : 'sideways'}</span></span></span></a></li>`;
  fs.writeFileSync(site + '/index.html', `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>K82 Games</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="description" content="${COUNT[games.length]} games from K82 Games, ready to play in your browser."><meta name="theme-color" content="#f54533">
<meta property="og:title" content="K82 Games"><meta property="og:description" content="${COUNT[games.length]} games, ready to play in your browser."><meta property="og:type" content="website"><meta property="og:url" content="https://games.ruzlo.app/"><meta property="og:image" content="https://games.ruzlo.app/home/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/home/icon-192.png"><link rel="apple-touch-icon" href="/home/icon-192.png">
<style>${faces.join('\n')}</style><link rel="stylesheet" href="/home/home.css">
<script>
// Decided before anything is drawn, so the page never flashes up ahead of the logo. Nobody is left waiting: if the logo can't start, the page shows.
(function (d) { var ask = (/[?&]logo=(full|short|off)/.exec(location.search) || [])[1], seen = false, before = false; try { seen = !!sessionStorage.getItem('k82-seen-home'); before = !!localStorage.getItem('k82-seen-home'); } catch (e) { }
  window.K82Intro = ask || (seen || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : before ? 'short' : 'full');
  if (window.K82Intro !== 'off') { d.className = 'intro'; setTimeout(function () { if (!window.K82Begun) d.className = ''; }, 5000); } })(document.documentElement);
</script>
<script src="/home/ride.js" defer></script><script src="/home/home.js" defer></script><script src="/home/art.js" defer></script></head>
<body>
<header id="top"><div id="ride"><img id="logo" src="/home/logo.png" alt="K82 Games, by Ruzlo Technology" width="1144" height="896"><p id="skip" aria-hidden="true">Tap to skip</p></div>
<button id="again" type="button" hidden><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="currentColor"/><path d="M15.8 8.6a4.8 4.8 0 0 1 0 6.8M18.3 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Play it with sound</button></header>
<main><svg id="track" aria-hidden="true"></svg>
<div class="head"><h1>${COUNT[games.length]} games. Pick&nbsp;one and play.</h1><p>They open right here in your browser, with nothing to install.</p>
<ul class="quick">${games.map(quick).join('')}</ul></div>
<ol class="stops">${games.map(stop).join('\n')}</ol>
<section class="tips"><h2>Make it feel like an app</h2>
<p data-on="android"><b>On Android:</b> open a game, then choose “Add to Home screen” from the browser menu.</p>
<p data-on="iphone"><b>On iPhone:</b> open a game in Safari, tap Share, then “Add to Home Screen”. Do it before you play much, because that copy keeps its own progress.</p>
<p>Your progress is saved in this browser, on this device. Clearing the browser’s data clears it too.</p>
<p>These games are still being made, so expect them to change.</p></section></main>
<footer><b>K82 Games</b> by Ruzlo Technology</footer>
</body></html>
`);
}
