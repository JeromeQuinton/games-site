// Turns pictures of a canvas into a short MP4 (H.264, no sound), one picture at a time, with the phone's own video maker (WebCodecs). The file is put together here, so nothing is downloaded and nothing leaves the phone.
// Where that is missing, "live" films the canvas as it plays with MediaRecorder instead.
(function (root) {
const FPS = 30, RATE = 5e6, CODECS = ['avc1.4D401F', 'avc1.42E01F', 'avc1.640020', 'avc1.42001F'];
// ---------- the file ----------
const bytes = (...a) => { const p = a.flat(9).map(v => typeof v === 'number' ? new Uint8Array([v]) : typeof v === 'string' ? Uint8Array.from(v, c => c.charCodeAt(0)) : v), out = new Uint8Array(p.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of p) { out.set(b, i); i += b.length; } return out; };
const u32 = v => new Uint8Array([v >>> 24, v >>> 16, v >>> 8, v]), u16 = v => new Uint8Array([v >>> 8, v]), zero = n => new Uint8Array(n);
const box = (name, ...a) => { const b = bytes(...a); return bytes(u32(b.length + 8), name, b); }, full = (name, flags, ...a) => box(name, u32(flags), ...a);
const MATRIX = bytes([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));
// frames: [{ data, key }], all the same length of time apart. avcC: the encoder's own description of the pictures.
function mp4(frames, avcC, w, h, fps = FPS) {
  const SCALE = 15360, each = SCALE / fps, long = frames.length * each, keys = frames.map((f, i) => f.key ? i + 1 : 0).filter(Boolean), ftyp = box('ftyp', 'isom', u32(512), 'isomiso2avc1mp41');
  const moov = at => box('moov', full('mvhd', 0, u32(0), u32(0), u32(SCALE), u32(long), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(2)),
    box('trak', full('tkhd', 3, u32(0), u32(0), u32(1), u32(0), u32(long), zero(8), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(w * 65536), u32(h * 65536)),
      box('mdia', full('mdhd', 0, u32(0), u32(0), u32(SCALE), u32(long), u16(0x55c4), u16(0)), full('hdlr', 0, u32(0), 'vide', zero(12), 'Video', 0),
        box('minf', full('vmhd', 1, zero(8)), box('dinf', full('dref', 0, u32(1), full('url ', 1))),
          box('stbl', full('stsd', 0, u32(1), box('avc1', zero(6), u16(1), zero(16), u16(w), u16(h), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(0xffff), box('avcC', avcC))),
            full('stts', 0, u32(1), u32(frames.length), u32(each)), full('stss', 0, u32(keys.length), ...keys.map(u32)), full('stsc', 0, u32(1), u32(1), u32(frames.length), u32(1)), full('stsz', 0, u32(0), u32(frames.length), ...frames.map(f => u32(f.data.length))), full('stco', 0, u32(1), u32(at)))))));
  const head = ftyp.length + moov(0).length, size = frames.reduce((n, f) => n + f.data.length, 0); return [ftyp, moov(head + 8), bytes(u32(size + 8), 'mdat'), ...frames.map(f => f.data)];
}
// ---------- filming ----------
async function pick(w, h) {
  if (!root.VideoEncoder || !root.VideoFrame) return null; for (const codec of CODECS) for (const hard of ['no-preference', 'prefer-software']) { const c = { codec, width: w, height: h, bitrate: RATE, framerate: FPS, hardwareAcceleration: hard, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { } } return null;
}
// One picture at a time. "add" waits when the phone is behind, so a slow one takes longer and loses nothing.
async function film(canvas) {
  const config = await pick(canvas.width, canvas.height); if (!config) return null; const frames = []; let avcC = null, broke = null, n = 0;
  const enc = new VideoEncoder({ output(c, meta) { const data = new Uint8Array(c.byteLength); c.copyTo(data); frames.push({ data, key: c.type === 'key' }); const d = meta && meta.decoderConfig && meta.decoderConfig.description; if (d && !avcC) avcC = new Uint8Array(d instanceof ArrayBuffer ? d.slice(0) : d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)); }, error(e) { broke = e; } }); enc.configure(config);
  return { kind: 'mp4', get busy() { return !broke && enc.encodeQueueSize > 3; }, get broke() { return broke; },
    add() { if (broke) throw broke; const f = new VideoFrame(canvas, { timestamp: Math.round(n * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); try { enc.encode(f, { keyFrame: n % FPS === 0 }); } finally { f.close(); } n++; },
    async end() { await enc.flush(); if (broke) throw broke; enc.close(); if (!avcC || frames.length !== n) throw new Error('the video came out short'); return new Blob(mp4(frames, avcC, canvas.width, canvas.height), { type: 'video/mp4' }); },
    stop() { try { enc.close(); } catch { } } };
}
// The second way. It films in real time, so the replay has to be shown at its ordinary pace.
function live(canvas) {
  if (!root.MediaRecorder || !canvas.captureStream) return null; const type = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) return null;
  const parts = [], s = canvas.captureStream(FPS), r = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: RATE }); let broke = null; r.ondataavailable = e => e.data.size && parts.push(e.data); r.onerror = e => broke = e.error || new Error('filming stopped'); r.start(500); const off = () => s.getTracks().forEach(t => t.stop());
  return { kind: type.slice(6, 10).replace(';', ''), live: true, busy: false, get broke() { return broke; }, add() { if (broke) throw broke; }, end: () => new Promise((yes, no) => { r.onstop = () => { off(); const b = new Blob(parts, { type: type.split(';')[0] }); b.size && !broke ? yes(b) : no(broke || new Error('nothing was filmed')); }; r.stop(); }), stop() { try { r.stop(); } catch { } off(); } };
}
// ---------- sending ----------
// The phone's own share sheet where it is allowed, then a file saved by Claude's app, then an ordinary download. Says how it went: 'sent', 'saved', 'stopped' (the player changed their mind) or 'no'.
let saver; const ready = () => saver ||= Promise.resolve(root.claude && root.claude.use ? root.claude.use('downloads').catch(() => null) : null);
async function send(blob, name, words) {
  const file = new File([blob], name, { type: blob.type }), nav = root.navigator; if (nav.canShare && nav.share && nav.canShare({ files: [file] })) try { await nav.share({ files: [file], text: words }); return 'sent'; } catch (e) { if (e.name === 'AbortError') return 'stopped'; }
  const s = await Promise.race([ready(), new Promise(y => setTimeout(y, 4000, null))]); if (s) try { await s.save({ filename: name, data: blob }); return 'saved'; } catch (e) { return e.code === 'declined' ? 'stopped' : 'no'; }
  if (root.top !== root.self) return 'no'; const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 6e4); return 'saved';
}
root.Movie = { FPS, film, live, send, ready, mp4 };
if (typeof module !== 'undefined') module.exports = root.Movie;
})(typeof globalThis !== 'undefined' ? globalThis : this);
