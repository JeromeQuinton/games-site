// Gear challenges: a road you know, in gear you may not own, with one thing to try. The gear is lent for the ride. A challenge only watches: marks, times and flames count as ever, and missing it costs nothing.
// kind: time (home in under n seconds), thorn (bounce off n different thorns, burrs, studs or bells), motes (n sparks picked up), air (n seconds in the air in one go), clean (no falls).
(function (root) {
const DARES = {
  dew: { gear: 'comet', kind: 'time', n: 34, aim: 'Deliver in under 34 seconds' },
  bough: { gear: 'thistle', kind: 'thorn', n: 7, aim: 'Bounce off 7 different thorns, burrs or bells' },
  wind: { gear: 'magnet', kind: 'motes', n: 340, aim: 'Pick up 340 sparks' },
  belt: { gear: 'boots', kind: 'clean', n: 0, aim: 'Deliver without a fall', hard: true },
  boom: { gear: 'silk', kind: 'air', n: 6, aim: 'Stay in the air for 6 seconds in one go' },
  lode: { gear: 'thistle', kind: 'thorn', n: 21, aim: 'Bounce off 21 different thorns, studs or bells' },
  chime: { gear: 'comet', kind: 'time', n: 54, aim: 'Deliver in under 54 seconds' }
};
const PAY = 80, FROM = 4;
const fresh = () => ({ dares: {} });
// A number of times met, for challenges there are. Anything else in the file is left out.
function mend(s) { for (const id in s.dares) { const n = s.dares[id]; if (typeof n !== 'number' || !isFinite(n) || n < 1) delete s.dares[id]; else s.dares[id] = Math.floor(n); } return s; }
// Offered once the course has been delivered, and four in all.
const open = (id, save, delivered) => !!DARES[id] && !!save.best[id] && delivered >= FROM;
const start = id => DARES[id] ? { id, d: DARES[id], n: 0, seen: {}, lost: false, full: false } : null;
// Call once a step after the rules, before the step's events are cleared. Returns 'full' in the step the aim is met, 'lost' in the step it is out of reach.
function watch(q, S) {
  const { kind, n } = q.d; if (q.lost) return '';
  if (kind === 'time') { q.n = S.t; if (S.t >= n) { q.lost = true; return 'lost'; } }
  else if (kind === 'clean') { q.n = S.falls; if (S.falls) { q.lost = true; return 'lost'; } }
  else { if (kind === 'thorn') { for (const e of S.ev) if (e[0] === 'thorn' && !q.seen[e[1]]) { q.seen[e[1]] = 1; q.n++; } } else q.n = Math.max(q.n, kind === 'air' ? S.on < 0 && S.mode === 'run' ? S.airT : 0 : S.motes); if (q.n >= n && !q.full) { q.full = true; return 'full'; } }
  return '';
}
const ok = q => q.d.kind === 'time' || q.d.kind === 'clean' ? !q.lost : q.full;
const face = q => { const { kind, n } = q.d; return q.lost ? 'Missed' : kind === 'time' ? Math.ceil(n - q.n) + 's' : kind === 'clean' ? 'No falls' : kind === 'air' ? (q.full ? n : Math.min(q.n, n - .1)).toFixed(1) + '/' + n + 's' : Math.min(q.n, n) + '/' + n; };
const share = q => q.lost ? 0 : q.d.kind === 'time' ? 1 - q.n / q.d.n : q.d.kind === 'clean' ? 1 : Math.min(1, q.n / q.d.n);
// One line on what was missing.
const told = q => { const { kind, n } = q.d; return kind === 'time' ? 'A little too slow this time.' : kind === 'clean' ? 'You fell on the way.' : kind === 'thorn' ? `You bounced off ${q.n} of ${n}.` : kind === 'motes' ? `You brought ${q.n} of ${n} sparks.` : `Your longest was ${q.n.toFixed(1)} seconds.`; };
root.Dares = { DARES, PAY, FROM, fresh, mend, open, start, watch, ok, face, share, told };
})(typeof window === 'undefined' ? globalThis : window);
