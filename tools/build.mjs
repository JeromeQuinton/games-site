// Turns one game's finished folder into its web page. node build.mjs <game> <folder with the files just put live> <site folder>
// Takes only what index.html loads, stories (tale-*.js, tale*.css, book-*.js, book.css) and named recordings, so tests, notes and archives can't slip in. The game's own files are copied unchanged, except that a Google font link in a script is swapped for this site's own copy; index.html gets additions.
import fs from 'node:fs'; import path from 'node:path'; import { taleFont } from './tale-font.mjs'; import { landing } from './landing/page.mjs';
const [, , game, from, site] = process.argv, here = new URL('.', import.meta.url).pathname, all = JSON.parse(fs.readFileSync(here + 'games.json')), g = all[game];
const stop = m => { console.error('STOPPED: ' + m); process.exit(1); }; if (!g || !from || !site) stop('node build.mjs <' + Object.keys(all).join('|') + '> <folder> <site folder>');
let html = fs.readFileSync(path.join(from, 'index.html'), 'utf8'); const out = path.join(site, g.slug), fonts = `${here}fonts/${game}`;
const files = [...html.matchAll(/(?:src|href)="([^":?#]+\.(?:js|css))"/g)].map(m => m[1]); if (!files.length) stop('index.html loads nothing');
// Stories aren't loaded with the game, so index.html doesn't name them.
for (const f of fs.readdirSync(from)) if (/^(tale|book)(-[\w-]+)?\.(js|css)$/.test(f) && !files.includes(f)) files.push(f);
const link = html.match(/<link href="(https:\/\/fonts\.googleapis\.com\/[^"]+)" rel="stylesheet">/); if (link && !fs.readFileSync(fonts + '/fonts.css', 'utf8').startsWith(`/* from ${link[1]} */`)) stop('the fonts changed: run node get-fonts.mjs ' + game + ' ' + from + '/index.html');
const bad = /jerome|quinton|ruzlo|@gmail|claude\.ai/i, esc = s => s.replace(/&/g, '&amp;'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out + '/fonts', { recursive: true });
// Long runs of base64 are recordings or pictures: they are decoded before the check, because their letters can spell anything by chance.
const secret = t => { const kept = []; return (t.replace(/[A-Za-z0-9+/]{200,}={0,2}/g, r => { kept.push(Buffer.from(r, 'base64').toString('latin1').replace(/\0/g, '')); return ' '; }).match(bad) || kept.map(k => k.match(bad)).find(Boolean)); };
const google = /https:\/\/fonts\.googleapis\.com\/css2[^"'`\s)]+/g, tales = new Set();
for (const f of files) {
  if (f.includes('/') || f.includes('..')) stop('unexpected path ' + f); if (!fs.existsSync(path.join(from, f))) stop(f + ' is missing'); let t = fs.readFileSync(path.join(from, f), 'utf8'); const hit = secret(f === 'k82-ride.js' ? t.replace(/\bruzlo\b/gi, '') : t); if (hit) stop(`${f} contains "${hit[0]}", which must stay private`); // the company logo is meant to show the company's name
  if (f.endsWith('.js')) { for (const [, , n] of t.matchAll(/(["'`])((?:tale|book)(?:-[\w-]+)?\.(?:js|css))\1/g)) if (n !== 'tale-fonts.css' && !files.includes(n)) stop(`${f} names ${n}, which isn't in the folder`); t = t.replace(google, u => { tales.add(u.replaceAll('&amp;', '&')); return 'tale-fonts.css'; }); }
  fs.writeFileSync(path.join(out, f), t);
}
if (bad.test(html)) stop('index.html contains something private');
// Recordings: only those a script names in full, so spare takes stay behind.
const said = new Set(files.filter(f => f.endsWith('.js')).flatMap(f => [...fs.readFileSync(path.join(from, f), 'utf8').matchAll(/(["'`])([\w-]+\.mp3)\1/g)].map(m => m[2]))), there = fs.readdirSync(from).filter(f => f.endsWith('.mp3'));
for (const f of there) { if (!said.has(f)) { console.warn(`left out ${f}: no script names it`); continue; } const b = fs.readFileSync(path.join(from, f)), hit = b.toString('latin1').replace(/\0/g, '').match(bad); if (hit) stop(`${f} contains "${hit[0]}", which must stay private`); fs.writeFileSync(path.join(out, f), b); }
for (const f of said) if (!there.includes(f)) console.warn(`${f} is named by a script but isn't in the folder`);
for (const f of fs.readdirSync(fonts)) fs.copyFileSync(`${fonts}/${f}`, f === 'fonts.css' ? `${out}/fonts.css` : `${out}/fonts/${f}`);
if (tales.size) {
  const own = fs.readdirSync(out + '/fonts'), dir = here + 'fonts/tales/'; let css = '';
  for (const u of tales) { const name = dir + taleFont(u); if (!fs.existsSync(name)) stop(`no copy yet of the fonts ${u}: run node tools/get-fonts.mjs tales "${u}"`);
    css += fs.readFileSync(name, 'utf8').replace(/fonts\/([\w-]+\.woff2)/g, (_, f) => { const b = fs.readFileSync(dir + f), same = own.find(o => b.equals(fs.readFileSync(`${out}/fonts/${o}`))); if (!same) fs.writeFileSync(`${out}/fonts/${f}`, b); return 'fonts/' + (same || f); }); }
  fs.writeFileSync(out + '/tale-fonts.css', css);
}
for (const s of [180, 192, 512]) fs.copyFileSync(`${here}icons/${game}-${s}.png`, `${out}/icon-${s}.png`); fs.copyFileSync(here + 'extra/home-screen.js', out + '/home-screen.js');
if (link) html = html.replace(link[0], '<link rel="stylesheet" href="fonts.css">');
html = html.replace('name="claude:search"', 'name="description"').replace(/<title>/, `<meta name="robots" content="noindex,nofollow">\n<script src="home-screen.js"></script>\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">\n<meta name="theme-color" content="${g.colour}"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="${esc(g.short)}">\n<title>`);
if (/https?:\/\/fonts|claude:/.test(html) || !html.includes('home-screen.js')) stop('index.html was not converted'); fs.writeFileSync(out + '/index.html', html);
const name = html.match(/<title>([^<]+)</)[1].replace(/&amp;/g, '&'), at = `/${g.slug}/`; fs.writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ id: at, start_url: at, scope: at, name, short_name: g.short, display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: g.orientation, background_color: g.colour, theme_color: g.colour, icons: [192, 512].flatMap(s => ['any', 'maskable'].map(purpose => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose }))) }, null, 1));
fs.writeFileSync(site + '/_headers', `/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`);
landing(all, site);
console.log(`${name}: ${files.length} files at ${at}`);
