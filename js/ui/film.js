/* Makes an ordinary MP4 (H.264) out of drawings, frame by frame, with the browser's own encoder. Faster than filming the screen, and no picture is dropped.
   S.makeFilm({w, h, secs, fps, draw(context, seconds), tick(0..1), stopped()}) -> Blob, or null when stopped, or when this browser has no such encoder (then S.makeFilm.able is false). */
(function () {
  'use strict';
  const S = window.SAM, te = new TextEncoder();
  const u16 = (v) => [(v >> 8) & 255, v & 255], u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], zero = (n) => new Array(n).fill(0);
  const join = (L) => { const A = L.map((x) => (x instanceof Uint8Array ? x : typeof x === 'string' ? te.encode(x) : new Uint8Array(x))), o = new Uint8Array(A.reduce((s, a) => s + a.length, 0)); let p = 0; for (const a of A) { o.set(a, p); p += a.length; } return o; };
  const box = (name, ...L) => { const b = join(L); return join([u32(b.length + 8), name, b]); }, full = (name, ver, ...L) => box(name, u32(ver), ...L), MATRIX = [65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000].flatMap(u32);

  /* one video track, all pictures in one chunk, the index in front */
  const mp4 = (F, avcC, w, h, fps) => {
    const n = F.length, dur = n * 1000, scale = fps * 1000, keys = []; F.forEach((f, i) => { if (f.key) keys.push(i + 1); });
    const moov = (at) => box('moov', full('mvhd', 0, zero(8), u32(scale), u32(dur), u32(65536), u16(256), zero(10), MATRIX, zero(24), u32(2)), box('trak', full('tkhd', 3, zero(8), u32(1), zero(4), u32(dur), zero(8), zero(4), zero(4), MATRIX, u32(w * 65536), u32(h * 65536)),
      box('mdia', full('mdhd', 0, zero(8), u32(scale), u32(dur), u16(0x55c4), zero(2)), full('hdlr', 0, zero(4), 'vide', zero(12), 'Video', zero(1)), box('minf', full('vmhd', 1, zero(8)), box('dinf', full('dref', 0, u32(1), full('url ', 1))),
        box('stbl', full('stsd', 0, u32(1), box('avc1', zero(6), u16(1), zero(16), u16(w), u16(h), u32(0x480000), u32(0x480000), zero(4), u16(1), zero(32), u16(24), u16(65535), box('avcC', avcC))), full('stts', 0, u32(1), u32(n), u32(1000)), full('stss', 0, u32(keys.length), keys.flatMap(u32)), full('stsc', 0, u32(1), u32(1), u32(n), u32(1)), full('stsz', 0, u32(0), u32(n), F.flatMap((f) => u32(f.data.length))), full('stco', 0, u32(1), u32(at)))))));
    const head = box('ftyp', 'isom', u32(512), 'isom', 'iso2', 'avc1', 'mp41'), size = F.reduce((s, f) => s + f.data.length, 0), at = head.length + moov(0).length + 8; return new Blob([head, moov(at), new Uint8Array(u32(size + 8)), te.encode('mdat')].concat(F.map((f) => f.data)), { type: 'video/mp4' });
  };

  const setup = async (w, h, fps) => { if (!window.VideoEncoder || !window.VideoFrame) return null; for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hw of ['no-preference', 'prefer-software']) { const c = { codec, width: w, height: h, bitrate: 4e6, framerate: fps, hardwareAcceleration: hw, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) { const ok = await run(c, { w, h, fps, secs: 4 / fps, draw: (x, t) => { x.fillStyle = t ? '#345' : '#543'; x.fillRect(0, 0, w, h); } }); if (ok) return c; } } catch (e) { /* try the next one */ } } return null; };
  const run = async (c, o) => {
    const cv = document.createElement('canvas'), F = [], n = Math.max(2, Math.round(o.secs * o.fps)); cv.width = o.w; cv.height = o.h; const x = cv.getContext('2d'); let avcC = null, err = null, last = -1, was = performance.now();
    const E = new VideoEncoder({ output: (k, m) => { if (m && m.decoderConfig && m.decoderConfig.description) { const d = m.decoderConfig.description; avcC = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d); } if (k.timestamp <= last) err = new Error('pictures out of order'); last = k.timestamp; const data = new Uint8Array(k.byteLength); k.copyTo(data); F.push({ data, key: k.type === 'key' }); }, error: (e) => { err = e; } });
    try {
      E.configure(c); for (let i = 0; i < n; i++) { if (err) throw err; if (o.stopped && o.stopped()) return null; o.draw(x, i / o.fps); const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / o.fps), duration: Math.round(1e6 / o.fps) }); E.encode(f, { keyFrame: i % (o.fps * 2) === 0 }); f.close(); while (E.encodeQueueSize > 6 && !err) await new Promise((r) => setTimeout(r, 4)); if (performance.now() - was > 30) { if (o.tick) o.tick(i / n); await new Promise((r) => setTimeout(r, 0)); was = performance.now(); } }
      await E.flush(); if (err) throw err; if (!avcC || F.length !== n) throw new Error('the encoder lost pictures'); return mp4(F, avcC, o.w, o.h, o.fps);
    } finally { if (E.state !== 'closed') E.close(); }
  };
  let known; S.makeFilm = async (o) => { o = Object.assign({ fps: 30 }, o); if (known === undefined) { known = await setup(o.w, o.h, o.fps); S.makeFilm.able = !!known; } return known ? run(Object.assign({}, known, { width: o.w, height: o.h, framerate: o.fps }), o) : null; };
})();
