// Play notes: how smoothly it runs here, how long each area took and where the party fell. Kept in the save on this phone and sent nowhere.
// Notes.tick(ms, playing, area id), Notes.see(event, W), Notes.pages(save) -> [{ name, rows: [[what, value]] }], Notes.text(save) for copying.
(function (root) {
'use strict';
const HOLD = new Set(['yard', 'fair', 'remembered', 'trial']); let host = null, last = 0, n = 0, from = 0, long = 0, playing = false;
const blank = () => ({ secs: 0, pics: 0, low: 0, slow: 0, long: 0, areas: {} });
const book = s => { const b = s.notes; return s.notes = b && typeof b === 'object' && b.areas && typeof b.areas === 'object' ? b : blank(); };
const area = (s, id) => { const a = book(s).areas; return a[id] = Object.assign({ secs: 0, falls: 0, downs: 0, hurt: 0, dodges: 0, parries: 0, done: 0 }, a[id]); };
function wire(h) { host = h; }
function tick(ms, on, id) {
  if (!host) return; const gap = ms - last; last = ms; if (!on || !playing || gap > 1000) { playing = on; n = 0; long = 0; from = ms; return; }
  n++; if (gap > long) long = gap; const t = ms - from; if (t < 1000) return;
  const s = host.save, b = book(s), rate = n * 1000 / t; b.secs++; b.pics += rate; if (rate < 30) b.slow++; if (!b.low || rate < b.low) b.low = rate; if (long > b.long) b.long = long; if (id && !HOLD.has(id)) area(s, id).secs++; n = 0; long = 0; from = ms;
}
function see(e, W) {
  if (!host || !W || HOLD.has(W.area.id)) return; const k = { down: 'downs', lost: 'falls', dodge: 'dodges', parried: 'parries', finish: 'done' }[e.k]; if (e.k === 'dodge' && e.u && e.u.id !== W.lead) return;
  if (k) area(host.save, W.area.id)[k]++; else if (e.k === 'ouch' && e.lead) area(host.save, W.area.id).hurt++;
}
const clock = t => { t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }, times = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function pages(s) {
  const b = book(s), out = [], dev = root.Game && Game.dev;
  out.push({ name: 'How it runs here', rows: b.secs < 10 ? [['Pictures a second', 'Play a little first']] : [['Pictures a second, usually', String(Math.round(b.pics / b.secs))], ['Slowest second', String(Math.round(b.low))], ['Time spent under 30', Math.round(b.slow / b.secs * 100) + '%'], ['Longest pause', (b.long / 1000).toFixed(2) + ' s'], ['Lighter drawing', s.settings && s.settings.light ? 'On' : dev && dev.step ? 'Step ' + dev.step + ' of 4' : 'Not needed']] });
  for (const id in b.areas) { const a = b.areas[id]; if (a.secs < 5) continue; const A = root.Content && Content.areas[id], q = id === 'deep' ? 'The Deep Wood' : A ? A.name : id; out.push({ name: q, rows: [['Time there', clock(a.secs)], ['Finished', a.done ? times(a.done, 'time', 'times') : 'Not yet'], ['Whole party fell', times(a.falls, 'time', 'times')], ['A friend went down', times(a.downs, 'time', 'times')], ['Hits you took', String(a.hurt)], ['Dodges, blocked blows', a.dodges + ', ' + a.parries]] }); }
  return out;
}
const text = s => ['Play notes, level ' + s.level + ', ' + (root.Hard ? Hard.word(s).toLowerCase() + ' foes, ' : '') + Math.round(innerWidth) + ' by ' + Math.round(innerHeight), ...pages(s).map(p => p.name + '\n' + p.rows.map(r => '  ' + r[0] + ': ' + r[1]).join('\n'))].join('\n');
async function copy(s) { try { await navigator.clipboard.writeText(text(s)); return true; } catch (e) { return false; } }
root.Notes = { wire, tick, see, pages, text, copy, clear(s) { s.notes = blank(); } };
})(typeof window !== 'undefined' ? window : globalThis);
