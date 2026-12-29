// Serves the site folder of this repository's main branch. The newest commit is looked up about once a minute; files are then read at that exact commit, so a page never mixes two versions from GitHub's own cache.
const REPO = 'JeromeQuinton/games-site', LOOK = 60, KEEP = 31536000, HEX = /^[0-9a-f]{40}$/;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', txt: 'text/plain; charset=utf-8', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', mp3: 'audio/mpeg' };
const agent = { 'User-Agent': 'games-site' }, key = p => new Request('https://games.ruzlo.app/_kept/' + p);

async function newest(ctx) {
  const cache = caches.default, kept = await cache.match(key('newest')), old = kept ? await kept.json() : null;
  if (old && Date.now() - old.at < LOOK * 1000) return old.sha;
  try {
    const r = await fetch(`https://github.com/${REPO}.git/info/refs?service=git-upload-pack`, { headers: { ...agent, 'Git-Protocol': 'version=0' }, signal: AbortSignal.timeout(5000) });
    const sha = r.ok && (await r.text()).match(/([0-9a-f]{40}) refs\/heads\/main\n/)?.[1];
    if (sha && HEX.test(sha)) { ctx.waitUntil(cache.put(key('newest'), Response.json({ sha, at: Date.now() }, { headers: { 'Cache-Control': `max-age=${KEEP}` } }))); return sha; }
  } catch { }
  if (old) return old.sha;   // GitHub didn't answer: carry on with the last version known here
  throw new Error('no version');
}
async function file(sha, path, ctx) {
  const cache = caches.default, k = key(`${sha}/${path}`), hit = await cache.match(k); if (hit) return hit;
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${sha}/site/${path}`, { headers: agent, signal: AbortSignal.timeout(15000) });
  if (r.status === 404) return null; if (!r.ok) throw new Error('GitHub ' + r.status);
  const whole = await r.arrayBuffer(), h = { 'Cache-Control': `max-age=${KEEP}` }; ctx.waitUntil(cache.put(k, new Response(whole, { headers: h }))); return new Response(whole, { headers: h });
}
// One part of a sound, which iPhones ask for. Anything unusual gets the whole file, as the standard allows.
function part(asked, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(asked || ''); if (!m || (!m[1] && !m[2])) return null;
  const from = m[1] ? +m[1] : Math.max(0, size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (m[1] && m[2] && +m[2] < from) return null; return from >= size ? 'outside' : { from, to };
}
export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    const url = new URL(request.url); let path = url.pathname.slice(1);
    if (path && !path.endsWith('/') && !path.split('/').pop().includes('.')) return new Response(null, { status: 301, headers: { Location: `/${path.replace(/^\/+/, '')}/${url.search}` } });
    if (!path || path.endsWith('/')) path += 'index.html';
    const type = TYPES[path.split('.').pop()]; if (!type || !/^[\w-]+([./][\w-]+)*$/.test(path)) return new Response('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
    try {
      const sha = await newest(ctx), [body, rules] = await Promise.all([file(sha, path, ctx), file(sha, '_headers', ctx)]);
      const headers = new Headers({ 'X-Robots-Tag': 'noindex, nofollow' }); if (rules) for (const line of (await rules.text()).split('\n').slice(1)) { const i = line.indexOf(':'); if (i > 0) headers.set(line.slice(0, i).trim(), line.slice(i + 1).trim()); }
      if (!body) return new Response('Not found', { status: 404, headers });
      const tag = `"${sha.slice(0, 16)}"`; headers.set('Content-Type', type); headers.set('ETag', tag); headers.set('X-Version', sha.slice(0, 7));
      // Pages name their files with the version, so a phone keeps them until the next release and never mixes old with new.
      headers.set('Cache-Control', url.searchParams.get('v') === sha.slice(0, 12) ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate');
      if (request.headers.get('If-None-Match')?.includes(tag)) return new Response(null, { status: 304, headers });
      if (path.endsWith('.mp3')) {
        headers.set('Accept-Ranges', 'bytes'); if (/-[0-9a-f]{6,}\.mp3$/.test(path)) headers.set('Cache-Control', 'public, max-age=31536000, immutable');   // the name changes whenever the recording does
        const whole = await body.arrayBuffer(), size = whole.byteLength, same = request.headers.get('If-Range'), p = request.method === 'GET' && (!same || same === tag) ? part(request.headers.get('Range'), size) : null;
        if (p === 'outside') { headers.set('Content-Range', `bytes */${size}`); headers.set('Cache-Control', 'no-store'); return new Response(null, { status: 416, headers }); }
        if (p) { headers.set('Content-Range', `bytes ${p.from}-${p.to}/${size}`); return new Response(whole.slice(p.from, p.to + 1), { status: 206, headers }); }
        return new Response(request.method === 'HEAD' ? null : whole, { headers });
      }
      if (!path.endsWith('.html')) return new Response(request.method === 'HEAD' ? null : body.body, { headers });
      const html = (await body.text()).replace(/((?:src|href)="[\w./-]+\.(?:js|css|png))"/g, `$1?v=${sha.slice(0, 12)}"`); return new Response(request.method === 'HEAD' ? null : html, { headers });
    } catch { return new Response('The games are out of reach for a moment. Please try again in a minute.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }); }
  }
};
