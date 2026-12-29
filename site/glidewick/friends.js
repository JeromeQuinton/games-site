// Racing someone you know. A ride is only a list of presses, so it fits in a short code sent by any message. Their courier then runs it again by the same rules. No server, and nothing is sent by the game itself.
(function (root) {
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', lim = (v, a, b) => Math.max(a, Math.min(b, v));
// Numbers, five bits to a letter, the sixth bit saying there is more to come.
const put = a => a.map(v => { let s = ''; v = Math.max(0, Math.round(v)); do { const q = v % 32; v = Math.floor(v / 32); s += AZ[q + (v ? 32 : 0)]; } while (v); return s; }).join('');
const take = s => { const out = []; let v = 0, m = 1; for (const c of s) { const q = AZ.indexOf(c); if (q < 0) return null; v += (q & 31) * m; if (q & 32) m *= 32; else { out.push(v); v = 0; m = 1; } } return m === 1 ? out : null; };
const sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1021; return AZ[h >> 6 & 15] + AZ[h & 63]; };
// Changes if the course does, so an old code is never raced on a road it was not ridden on.
const shape = C => { let h = 3; const mix = v => { h = (h * 33 + Math.round(v * 8) + 1e6) % 32749; }; for (const p of C.pieces) { mix(p.x0); mix(p.x1); mix(p.ys[0]); } for (const o of C.items) if (o.t !== 'mote') { mix(o.x); mix(o.y || 0); } return h; };
const clean = s => String(s || '').replace(/[^\p{L}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
// The presses of the ride going on: how long each rest and each press lasts, in steps.
let runs = [], held = 0; const begin = () => { runs = [0]; held = 0; }, note = down => { const d = down ? 1 : 0; if (d !== held) { runs.push(0); held = d; } runs[runs.length - 1]++; };
// Ride it again: ten pictures a second, as the other couriers do.
function rerun(C, gear, runs) { const { start, step } = root.Core, S = start(C, gear), at = []; let n = 0, d = 0; for (const k of runs) { for (let i = 0; i < k && S.mode !== 'done' && n < 24000; i++) { if (n++ % 6 === 0) at.push([S.x, S.y]); step(S, C, !!d); S.ev.length = 0; } d ^= 1; if (S.mode === 'done') break; } at.push([S.x, S.y]); return { at, t: S.t, done: S.mode === 'done', falls: S.falls }; }
// Kept only if it comes out the same, to the step.
const keep = (C, gear, S) => { const k = runs.slice(), q = rerun(C, gear, k); return q.done && Math.abs(q.t - S.t) < 1e-6 ? k : null; };
function code(L, gears, q) { const i = L.findIndex(c => c.id === q.id), name = Array.from(clean(q.name)).map(c => c.codePointAt(0)), s = put([1, i, shape(L[i]), Math.max(0, gears.indexOf(q.gear)), q.time * 100, q.lights, q.scarf || 0, name.length].concat(name, q.keys)); return 'GW1.' + s + sum(s); }
function read(L, gears, text) {
  const t = String(text || '').replace(/[\u200b\u2060]/g, ''), k = t.indexOf('GW1.'); if (k < 0) return { bad: /GW1?/.test(t) ? 'That code is not complete. Copy the whole message and try again.' : 'There is no ride in that. Copy the whole message they sent you.' };
  // Some messages break a long line, so join the pieces until the code comes out right.
  let s = '', a = null, whole = ''; for (const q of t.slice(k + 4).split(/[\s>]+/).slice(0, 200)) { const v = (/^[\w-]*/.exec(q) || [''])[0]; whole += v; if (whole.length > 6000) break; if (whole.length > 11) { s = whole.slice(0, -2); a = sum(s) === whole.slice(-2) && take(s); if (a) break; } if (v !== q) break; } if (!a || a[0] !== 1) return { bad: 'That code is not complete. Copy the whole message and try again.' };
  const [, i, form, g, cs, lights, scarf, n] = a, C = L[i], keys = a.slice(8 + n); if (!C || n > 12 || !gears[g] || !(cs > 500 && cs < 90000) || !keys.length || keys.reduce((p, q) => p + q, 0) > 60 * 900) return { bad: 'That ride cannot be read.' }; if (form !== shape(C)) return { bad: `${C.name} has changed since that ride. Ask them for a new one.` };
  let name = ''; try { name = clean(String.fromCodePoint(...a.slice(8, 8 + n))); } catch (e) { } return { id: C.id, i, name, gear: gears[g], time: cs / 100, lights: Math.min(6, lights), scarf, keys, code: 'GW1.' + whole };
}
// The race. Phones may add up a little differently, so if their ride does not come out right here, only their time races.
function race(q, C, cols) {
  const run = rerun(C, q.gear, q.keys), same = run.done && Math.abs(run.t - q.time) < .02, tx = []; if (same) { let far = -1e9; run.at.forEach((p, i) => { far = Math.max(far, p[0]); tx.push(far); }); }
  const who = q.name || 'Your friend'; return { id: 'friend', friend: q, r: { id: 'friend', name: who, cols, coat: ['#3f5cc0', '#7f9cf0'], tag: '#ffd98a', unit: 'seconds', go: [`${secs(q.time)} to beat. Off you go.`], win: ['Send yours back and see what they say.'], lose: ['Every ride of theirs can be beaten.'] }, run, same, tx, time: q.time, gap: 0, lead: 0, over: false, me: 0, them: 0 };
}
const secs = t => t.toFixed(1) + 's', at = (q, x) => { if (!q.same) return lim(x / q.end, 0, 1) * q.time; let a = 0, b = q.tx.length - 1; if (x >= q.tx[b]) return q.time; while (b - a > 1) { const m = a + b >> 1; if (q.tx[m] < x) a = m; else b = m; } const w = q.tx[b] - q.tx[a]; return (a + (w > .01 ? lim((x - q.tx[a]) / w, 0, 1) : 0)) / 10; };
function watch(q, S, C) { if (q.over) return ''; q.end = C.end; if (S.mode === 'done') { q.over = true; q.gap = S.t - q.time; q.me = q.gap < 0 ? 1 : 0; q.them = q.gap < 0 ? 0 : 1; return ''; } if (S.mode !== 'run') return ''; q.gap = S.t - at(q, S.x); if (S.t < 2.5) return ''; const now = q.gap < -.12 ? 1 : q.gap > .12 ? -1 : q.lead, was = q.lead; q.lead = now; return now === was ? '' : now > 0 ? 'ahead' : was ? 'behind' : ''; }
const where = (q, t) => { if (!q.same) return null; const f = t * 10, i = Math.floor(f), a = q.run.at[i], b = q.run.at[i + 1]; if (!a || !b) return null; const u = f - i; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, b[1] - a[1], false, (b[0] - a[0]) * 10]; };
const face = q => `${q.r.name} ${q.gap <= 0 ? 'is ' + Math.abs(q.gap).toFixed(1) + 's behind' : 'leads by ' + q.gap.toFixed(1) + 's'}`, share = q => lim(.5 - q.gap / 8, 0, 1);

// --- Progress, moved from one phone or place to another ---
const pack = o => { let s = ''; for (const b of new TextEncoder().encode(JSON.stringify(o))) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const slim = s => { const o = JSON.parse(JSON.stringify(s)); for (const k of ['friends', 'pace', 'lag', 'trip']) delete o[k]; for (const id in o.best) { delete o.best[id].path; delete o.best[id].sent; } if (o.daily) { delete o.daily.path; delete o.daily.sent; } return o; };
const carry = s => { const b = pack(slim(s)); return 'GWP1.' + b + '.' + sum(b); };
function unpack(text) { const m = /GWP1\.([\w-]+)\.([\w-]{2})/.exec(String(text || '').replace(/\s+/g, '')); if (!m || sum(m[1]) !== m[2]) return null; try { const s = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), o = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); return o && typeof o === 'object' && !Array.isArray(o) && o.best ? o : null; } catch (e) { return null; } }
// Two sets of progress become one with the better half of each. Nothing can be lost by it. Settings stay as they are here.
function join(a, b, L) {
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, num = v => typeof v === 'number' && isFinite(v) ? v : 0, out = a, ids = (x, y) => new Set(Object.keys(obj(x)).concat(Object.keys(obj(y))).filter(k => /^[a-z][\w-]{0,24}$/.test(k)));
  for (const id of ids({}, b.best)) { const q = obj(b.best[id]), p = out.best[id]; if (!num(q.time)) continue; const n = { lights: lim(Math.round(num(q.lights)), 0, 6), time: num(q.time), clean: q.clean === true, sweet: num(q.sweet) }; for (const k of ['notes', 'beats']) if (num(q[k]) > 0) n[k] = k === 'notes' ? Math.min(1, q[k]) : Math.min(99, Math.round(q[k])); if (/^[a-z]+$/.test(q.gear || '')) n.gear = q.gear; if (Number.isFinite(q.slips)) n.slips = lim(Math.round(q.slips), 0, 99); if (!p) { out.best[id] = n; continue; } if (n.slips !== undefined && !(p.slips <= n.slips)) p.slips = n.slips; p.lights = Math.max(num(p.lights), n.lights); p.clean = !!p.clean || n.clean; for (const k of ['notes', 'beats']) if (n[k]) p[k] = Math.max(num(p[k]), n[k]); p.sweet = Math.max(num(p.sweet), n.sweet); if (n.time < p.time) { p.time = n.time; delete p.path; if (n.gear) p.gear = n.gear; else delete p.gear; } }
  for (const k of ['wicks', 'raced', 'trips']) for (const id of ids({}, b[k])) out[k][id] = num(out[k][id]) | num(b[k][id]); for (const k of ['jobs', 'dares', 'moves', 'lamps', 'taught']) for (const id of ids({}, b[k])) out[k][id] = Math.max(num(+out[k][id]), num(+b[k][id]));
  for (const id of ids({}, b.kept)) { const q = b.kept[id], p = out.kept[id] || []; if (Array.isArray(q)) out.kept[id] = [!!(p[0] || q[0]), !!(p[1] || q[1])]; }
  for (const k of ['own', 'cards', 'maren', 'sky', 'trails', 'pods', 'opens']) if (Array.isArray(b[k]) && (out[k] = out[k] || [])) for (const v of b[k]) if (typeof v === 'string' && /^[\w-]{1,24}$/.test(v) && !out[k].includes(v)) out[k].push(v); if (Array.isArray(b.scarves)) for (const v of b.scarves) if (Number.isInteger(v) && !out.scarves.includes(v)) out.scarves.push(v);
  { const ok = /^[a-z][\w-]{0,24}$/, t = obj(b.album); for (const id in t) if (ok.test(id) && typeof t[id] === 'string' && /^1[\w-]{20,158}$/.test(t[id])) { out.album = obj(out.album); if (!out.album[id]) out.album[id] = t[id]; } }
  if (Array.isArray(b.chase) && num(b.chase[0]) > num(obj(out).chase && out.chase[0])) out.chase = [lim(Math.round(num(b.chase[0])), 0, 4), 0]; for (const k of ['sparks', 'sweet', 'met', 'seen', 'opensN']) out[k] = Math.max(num(out[k]), num(b[k])); if (root.Arms && root.Arms.Grow) root.Arms.Grow.join(out, b); if (root.Storm) root.Storm.join(out, b); if (root.Scenes) root.Scenes.join(out, b); return out;
}
// Put text where a message can be written, by whichever way this place allows. True if it is known to have worked.
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { } try { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;font-size:16px'; document.body.append(t); t.focus({ preventScroll: true }); t.setSelectionRange(0, text.length); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; } }
root.Friends = { begin, note, keep, code, read, race, watch, where, face, share, rerun, clean, carry, unpack, join, copy, shape, slim };
})(globalThis);
