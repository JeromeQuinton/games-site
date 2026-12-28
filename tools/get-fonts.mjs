// Downloads the fonts a game's page names from Google (Latin only) into fonts/<game>/, so players' phones never contact Google. node get-fonts.mjs <game> <index.html>
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [, , game, page] = process.argv, here = new URL('.', import.meta.url).pathname, dir = `${here}fonts/${game}`;
const url = fs.readFileSync(page, 'utf8').match(/href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"/)?.[1]; if (!url) throw Error('no Google font link in ' + page);
const get = (u, bin) => execFileSync('curl', ['-sfL', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36', u], { encoding: bin ? 'buffer' : 'utf8', maxBuffer: 1e8 });
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const seen = new Map(); let css = '';
for (const [, set, rule] of get(url.replaceAll('&amp;', '&')).matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)) { if (set !== 'latin') continue; const u = rule.match(/url\(([^)]+)\)/)[1]; if (!seen.has(u)) { const f = `f${seen.size + 1}.woff2`; fs.writeFileSync(`${dir}/${f}`, get(u, true)); seen.set(u, f); } css += rule.replace(u, 'fonts/' + seen.get(u)).replace(/\s*unicode-range:[^;]+;/, '').replace(/\s+/g, ' ') + '\n'; }
if (!css) throw Error('no fonts found'); fs.writeFileSync(`${dir}/fonts.css`, `/* from ${url} */\n${css}`); console.log(game, seen.size, 'font files');
