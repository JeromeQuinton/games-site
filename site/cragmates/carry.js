// Copying progress to another phone or browser: the whole save as one line of text, and joining two saves so that nothing earned on either is lost.
// Runs left partway stay on the phone they are on: they are long, and one run must not pay twice.
(function (root) {
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => typeof v === 'number' && Number.isFinite(v);
const STAY = ['held', 'part', 'pace', 'played', 'remind'], MINE = ['sound', 'voice', 'calm', 'stone', 'last'], CREW = ['team', 'power', 'steps'];
const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return (h % 1296).toString(36).padStart(2, '0'); };
function pack(save) {
  const o = { ...save }; for (const k of STAY) delete o[k]; let s = ''; for (const b of new TextEncoder().encode(JSON.stringify(o))) s += String.fromCharCode(b);
  const t = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `CRAG1.${t}.${sum(t)}`;
}
// Other words around the code don't matter. Anything cut short or altered gives null.
function unpack(text) {
  const m = /CRAG1\.([\w-]+)\.([\w]{2})/.exec(String(text || '').replace(/\s+/g, '')); if (!m || sum(m[1]) !== m[2]) return null;
  try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return plain(o) && plain(o.best) ? o : null; } catch { return null; }
}
const spent = up => Rules.SHOP.reduce((n, u) => n + u.cost.slice(0, (up || {})[u.id] || 0).reduce((a, b) => a + b, 0), 0);
const dressed = save => root.Decor ? root.Decor.spent(save) : 0;   // amber spent on lanterns, banners and roofs
const both = (a, b) => { if (a === undefined) return b; if (b === undefined) return a; if (num(a) && num(b)) return Math.max(a, b); if (plain(a) && plain(b)) { const o = { ...b, ...a }; for (const k in o) o[k] = both(a[k], b[k]); return o; } return a === false || a === null ? b : a; };
// "mine" is what is on this phone, and wins wherever there is no better or worse. Amber can't be made by carrying it to and fro: it is the richer side's worth, less what the joined workshop cost.
function join(mine, theirs) {
  const o = both(mine, theirs), new0 = !Object.keys(mine.best || {}).length; for (const k of MINE) if (k in mine) o[k] = mine[k];
  const crew = new0 && Array.isArray(theirs.team) ? theirs : mine; for (const k of CREW) if (k in crew) o[k] = crew[k]; else delete o[k];
  if (new0) for (const k of ['stone', 'last']) if (k in theirs) o[k] = theirs[k];
  for (const k of STAY) if (k in mine) o[k] = mine[k]; else delete o[k];
  if (!theirs.ease || !mine.ease) delete o.ease; else o.ease = Math.min(theirs.ease, mine.ease);   // someone who knows the game on one phone isn't new on the other
  if (o.climb) o.climb = root.Climb.pick(...[mine, theirs].map(s => root.Climb.mend(s.climb)));   // the better climb whole, not the best of each number
  o.amber = Math.max(0, Math.max(...[mine, theirs].map(s => (+s.amber || 0) + spent(s.up) + dressed(s))) - spent(o.up) - dressed(o)); return o;
}
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
root.Carry = { pack, unpack, join, spent, copy };
})(globalThis);
