/* The political map of India as a moving picture: the atlas of the 48 starts, replays of a conquest, pictures and videos to share.
   A "reel" is { at(t) -> {A, B, k, year, name, text}, secs, names: {power: name}, title }: who owns each town before (A) and after (B), and how far the change has gone (k). */
(function () {
  'use strict';
  const S = window.SAM, ui = S.ui, E = S.esc, T = S.T, TAU = Math.PI * 2, HEAD = 'Eczar, "Palatino Linotype", Georgia, serif', TEXT = 'Mukta, "Segoe UI", sans-serif';
  const GW = 72.5, GH = 68.4, RY = 0.87, R = 1 / Math.sqrt(3); S.LINK = 'sounakghosh07.github.io/samrajya-wars-of-india';

  /* ---- shapes, built once. One unit is the width of a hex. ---- */
  let geo = null;
  const shapes = () => {
    if (geo) return geo; const M = S.buildIndia(), at = (i) => { const y = (i / M.w) | 0; return [(i % M.w) + (y & 1 ? 0.5 : 0) + 0.5, y * RY + 0.435]; };
    const hex = (p, i, k) => { const [x, y] = at(i); for (let j = 0; j < 6; j++) { const a = (Math.PI / 3) * j + Math.PI / 6; p[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R * k, y + Math.sin(a) * R * k); } p.closePath(); };
    const n = M.cities.length, prov = M.cities.map(() => new Path2D()), pts = M.cities.map(() => []), wild = new Path2D(), coast = new Path2D(), peak = new Path2D(), relief = {}, rim = {};
    for (let i = 0; i < M.n; i++) {
      if (M.t[i] === T.sea) continue; const p = M.prov[i]; hex(coast, i, 1.3); hex(p >= 0 ? prov[p] : wild, i, 1.06); if (p >= 0) pts[p].push(at(i)); if (M.t[i] === T.peak) hex(peak, i, 1.06); else if (M.t[i] !== T.plain && M.t[i] !== T.farm) hex(relief[M.t[i]] || (relief[M.t[i]] = new Path2D()), i, 0.94);
      for (let d = 0; d < 6; d++) { const j = M.nb[i * 6 + d]; if (j <= i || M.t[j] === T.sea || M.prov[j] === p) continue; const a = Math.min(p, M.prov[j]), b = Math.max(p, M.prov[j]), key = a + '_' + b, q = rim[key] || (rim[key] = { a, b, p: new Path2D() }), [x, y] = at(i), [u, v] = at(j), mx = (x + u) / 2, my = (y + v) / 2, dx = (u - x) * R * 0.5, dy = (v - y) * R * 0.5; q.p.moveTo(mx - dy, my + dx); q.p.lineTo(mx + dy, my - dx); }
    }
    const river = [1, 2].map((c) => { const p = new Path2D(); for (const [k, , L] of S.INDIA.RIVERS) if (k === c) L.forEach((q, j) => p[j ? 'lineTo' : 'moveTo'](S.INDIA.colf(q[0]) + 0.5, S.INDIA.rowf(q[1]) * RY + 0.435)); return p; });
    return (geo = { M, n, prov, pts, wild, coast, peak, relief, rim: Object.values(rim), river, town: M.cities.map((c) => at(c.i)) });
  };

  /* still parts of the map, drawn once for each size */
  const still = {}, layer = (w, k, f) => { const key = k + Math.round(w); if (!still[key]) { const keys = Object.keys(still); if (keys.length > 7) delete still[keys[0]]; const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round((w * GH) / GW); const c = cv.getContext('2d'); c.scale(w / GW, w / GW); f(c, w); still[key] = cv; } return still[key]; };
  const under = (c, w) => { const G = shapes(); c.shadowColor = 'rgba(120,190,205,.8)'; c.shadowBlur = w / 34; c.fillStyle = '#d9c48c'; c.fill(G.coast); c.shadowBlur = 0; c.fillStyle = '#6f6c60'; c.fill(G.wild); };
  const over = (c) => { const G = shapes(), tint = { forest: 'rgba(18,44,20,.17)', hills: 'rgba(30,18,8,.16)', mount: 'rgba(24,18,14,.34)', desert: 'rgba(255,236,180,.17)', marsh: 'rgba(20,60,70,.16)' }; for (const k in tint) if (G.relief[T[k]]) { c.fillStyle = tint[k]; c.fill(G.relief[T[k]]); } c.fillStyle = '#b9bec2'; c.fill(G.peak); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = 'rgba(36,72,98,.62)'; c.lineWidth = 0.2; c.stroke(G.river[0]); c.lineWidth = 0.36; c.stroke(G.river[1]); };

  const tone = {}, colour = (f) => (f ? tone[f] || (tone[f] = S.mix(S.FAC[f].c1, '#d8cba6', 0.14)) : '#77746a');
  /* name of each power over its own land: the widest stretch of its towns that hang together */
  const places = (own, names) => {
    const G = shapes(), M = G.M, seen = {}, out = [], nb = G.nbp || (G.nbp = (() => { const L = M.cities.map(() => []); for (const e of G.rim) if (e.a >= 0) { L[e.a].push(e.b); L[e.b].push(e.a); } return L; })());
    for (let s = 0; s < G.n; s++) { const f = own[s]; if (!f || seen[s]) continue; const q = [s], L = []; seen[s] = 1; while (q.length) { const p = q.pop(); L.push(p); for (const r of nb[p]) if (!seen[r] && own[r] === f) { seen[r] = 1; q.push(r); } } const P = L.flatMap((p) => G.pts[p]), was = out.find((o) => o.f === f); if (!P.length) continue; if (was) { if (was.n >= P.length) continue; out.splice(out.indexOf(was), 1); } const cx = S.sum(P, (p) => p[0]) / P.length, cy = S.sum(P, (p) => p[1]) / P.length, at = S.best(P, (p) => -Math.hypot(p[0] - cx, p[1] - cy)); out.push({ f, n: P.length, x: at[0], y: at[1], t: names[f] || S.FAC[f].n }); }
    return out.sort((a, b) => b.n - a.n);
  };
  const lines = (t, max) => { const L = ['']; for (const w of t.split(' ')) { const k = L.length - 1; if (L[k] && (L[k] + ' ' + w).length > max) L.push(w); else L[k] += (L[k] ? ' ' : '') + w; } return L; };
  const memo = new WeakMap();
  const label = (c, w, own, names, alpha, hi) => {
    if (alpha <= 0.02) return; let L = memo.get(own); if (!L) memo.set(own, (L = places(own, names))); const s = w / GW, done = []; c.save(); c.globalAlpha = alpha; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const p of L) { const z = S.clamp(Math.sqrt(p.n) * 0.15 * s, w * 0.0165, w * 0.036), T2 = lines(p.t, p.n > 260 ? 14 : 10); c.font = (p.f === hi ? '800 ' : '700 ') + z + 'px ' + HEAD; const bw = Math.max(...T2.map((t) => c.measureText(t).width)) / 2 + z * 0.25, bh = (T2.length * z * 1.02) / 2, x = S.clamp(p.x * s, bw, w - bw), y = p.y * s; if (done.some((d) => Math.abs(d[0] - x) < d[2] + bw && Math.abs(d[1] - y) < d[3] + bh)) continue; done.push([x, y, bw, bh]); T2.forEach((t, j) => { const yy = y + (j - (T2.length - 1) / 2) * z * 1.02; c.strokeStyle = 'rgba(22,13,6,.82)'; c.lineWidth = z * 0.24; c.strokeText(t, x, yy); c.fillStyle = p.f === hi ? '#ffe9ae' : '#fff8e8'; c.fillText(t, x, yy); }); }
    c.restore();
  };
  /* draw the map with its top left corner at x, y and a width of w. o: {names, hi: power to outline, labels: false} */
  const map = (c, x, y, w, A, B, k, o) => {
    const G = shapes(), s = w / GW; o = o || {}; c.save(); c.translate(x, y); c.drawImage(layer(w, 'u', under), 0, 0, w, (w * GH) / GW); c.save(); c.scale(s, s);
    const by = {}; for (let p = 0; p < G.n; p++) { const a = colour(A[p]), b = colour(B[p]), q = a === b || k <= 0 ? a : k >= 1 ? b : S.mix(a, b, k); (by[q] = by[q] || []).push(p); } for (const q in by) { c.fillStyle = q; for (const p of by[q]) c.fill(G.prov[p]); } c.restore(); c.drawImage(layer(w, 'o', over), 0, 0, w, (w * GH) / GW); c.save(); c.scale(s, s); c.lineCap = 'round';
    const own = k < 0.5 ? A : B, of = (p) => (p < 0 ? null : own[p]); c.strokeStyle = 'rgba(16,12,8,.82)'; c.lineWidth = 0.19; for (const e of G.rim) if (of(e.a) !== of(e.b)) c.stroke(e.p); if (o.hi) { c.strokeStyle = '#ffe9ae'; c.lineWidth = 0.34; for (const e of G.rim) if ((of(e.a) === o.hi) !== (of(e.b) === o.hi)) c.stroke(e.p); }
    c.fillStyle = 'rgba(30,16,6,.6)'; for (const [u, v] of G.town) { c.beginPath(); c.arc(u, v, 0.17, 0, TAU); c.fill(); } c.restore();
    if (o.labels !== false) { const same = A === B; label(c, w, same ? A : own, o.names || {}, same || o.steady ? 1 : Math.abs(k - 0.5) * 2, o.hi); } c.restore();
  };
  S.mapArt = { draw: map, ratio: GH / GW, colour };

  /* ---- reels ---- */
  const ease = (t) => t * t * (3 - 2 * t), owners = (e) => { const own = {}; for (const f in e.facs) if (!e.facs[f].whatif) e.facs[f].own.split(' ').forEach((k) => (own[k] = f)); return S.buildIndia().cities.map((c) => own[c.id] || null); }, namesOf = (e) => { const n = {}; for (const f in e.facs) n[f] = e.facs[f].n || S.FAC[f].n; return n; };
  const starts = () => starts.L || (starts.L = S.by(S.ERA_LIST.slice(), (e) => e.year).map((e) => ({ e, own: owners(e), names: namesOf(e) })));
  /* year shown while the map rolls from one start to the next; there was no year 0 */
  const between = (a, b, k) => { const v = (y) => (y < 0 ? y + 1 : y), r = Math.round(v(a) + (v(b) - v(a)) * k); return r < 1 ? r - 1 : r; };
  S.reelAtlas = (per) => { const L = starts(), step = per || 1.25, secs = L.length * step + 1.5; return { secs, n: L.length, step, title: 'India, ' + S.yearText(L[0].e.year) + ' to ' + L[L.length - 1].e.year, foot: 'Approximate borders, and for early centuries very approximate', at: (t) => { const i = Math.min(L.length - 1, Math.floor(t / step)), q = L[i], r = L[Math.min(L.length - 1, i + 1)], f = i === L.length - 1 ? 0 : ease(S.clamp((t / step - i - 0.62) / 0.38, 0, 1)); return { A: q.own, B: r.own, k: f, i, year: S.yearText(between(q.e.year, r.e.year, f)), name: f < 0.5 ? q.e.name : r.e.name, names: f < 0.5 ? q.names : r.names }; } }; };
  /* H: a chronicle {s, t, d}; fac: power of each side; names by power; e: the start it grew from; end: last turn */
  S.reelGame = (H, fac, names, e, end, secs) => {
    const of = (o) => o.map((k) => (fac[k] === 'local' || fac[k] === undefined ? null : fac[k])), snap = {}, last = Math.max(end, H.t + 1), at = (n) => snap[n] || (snap[n] = of(S.ownAt(H, n))); secs = secs || S.clamp((last - H.t) / 8, 8, 22);
    const date = (n) => { const m = (e.month || 1) - 1 + ((n - 1) >> 1); let y = e.year + Math.floor(m / 12); if (e.year < 0 && y >= 0) y++; return S.MONTHS[m % 12] + ' ' + S.yearText(y); };
    return { secs: secs + 2.5, steady: true, title: e.name, foot: 'A game, not a record of what happened', at: (t) => { const q = H.t + S.clamp((t - 0.6) / secs, 0, 1) * (last - H.t), n = Math.min(last, Math.floor(q)), A = at(n), B = n < last ? at(n + 1) : A, k = A.join() === B.join() ? 0 : q - n; return { A, B: k ? B : A, k, turn: n, year: date(n), name: e.name, names }; } };
  };
  const sidesOf = (g) => { const n = {}; g.sides.forEach((s) => (n[s.f] = s.n)); return n; };
  S.reelOf = (g) => S.reelGame(g.chron, g.sides.map((s) => s.f), sidesOf(g), S.ERAS[g.id], g.turn);

  /* ---- pictures ---- */
  const sea = (c, W, H) => { const g = c.createRadialGradient(W * 0.55, H * 0.45, 0, W * 0.55, H * 0.45, Math.max(W, H) * 0.75); g.addColorStop(0, '#2c4350'); g.addColorStop(1, '#131b21'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, edge = (c, W, H) => { const m = Math.min(W, H) * 0.018; c.strokeStyle = '#c99b4a'; c.lineWidth = Math.max(2, W / 500); c.strokeRect(m, m, W - 2 * m, H - 2 * m); c.strokeStyle = 'rgba(201,155,74,.4)'; c.lineWidth = 1; c.strokeRect(m * 1.5, m * 1.5, W - 3 * m, H - 3 * m); };
  /* text that is shrunk, then wrapped, to fit. Returns the y below it. */
  const write = (c, t, x, y, max, size, font, col, most) => { let z = size, L; for (;;) { c.font = font.replace('$', z + 'px'); L = ['']; for (const w of t.split(' ')) { const k = L.length - 1, j = L[k] ? L[k] + ' ' + w : w; if (L[k] && c.measureText(j).width > max) L.push(w); else L[k] = j; } if ((L.length <= (most || 1) && L.every((q) => c.measureText(q).width <= max)) || z < size * 0.45) break; z *= 0.94; } c.fillStyle = col; c.textBaseline = 'top'; L.forEach((q, j) => c.fillText(q, x, y + j * z * 1.16)); return y + L.length * z * 1.16; };
  /* one picture of a reel: tall (video and posts) */
  const frame = (c, W, H, reel, t, hi) => {
    const f = reel.at(t), u = W / 1080; sea(c, W, H); c.textAlign = 'left'; const x = 58 * u; write(c, f.year, x, 50 * u, W - 116 * u, 108 * u, '800 $ ' + HEAD, '#f2d28a'); write(c, f.name, x + 4 * u, 176 * u, W - 124 * u, 44 * u, '600 $ ' + HEAD, '#f3ebdb');
    const w = Math.min(W * 0.985, (H - 340 * u) / (GH / GW)); map(c, (W - w) / 2, 236 * u, w, f.A, f.B, f.k, { names: f.names, hi, steady: reel.steady });
    const y = H - 92 * u, pw = W - 116 * u; c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x, y, pw, 5 * u); c.fillStyle = '#c99b4a'; c.fillRect(x, y, pw * S.clamp(t / reel.secs, 0, 1), 5 * u); write(c, reel.foot, x, y + 18 * u, pw * 0.56, 24 * u, '400 $ ' + TEXT, '#b9b3a4'); c.textAlign = 'right'; write(c, S.LINK, W - x, y + 18 * u, pw * 0.43, 24 * u, '600 $ ' + TEXT, '#f2d28a'); c.textAlign = 'left'; edge(c, W, H);
  };
  /* wide picture for a link or a post. o: {head, name, when, lines: [], own, names, hi, foot} */
  const card = (o, W) => {
    W = W || 1200; const H = Math.round(W * 0.525), cv = document.createElement('canvas'), c = ((cv.width = W), (cv.height = H), cv.getContext('2d')), u = W / 1200; sea(c, W, H); const w = (H - 44 * u) / (GH / GW); map(c, W - w - 26 * u, 24 * u, w, o.own, o.own, 0, { names: o.names, hi: o.hi });
    const g = c.createLinearGradient(0, 0, 640 * u, 0); g.addColorStop(0, 'rgba(12,13,16,.94)'); g.addColorStop(0.72, 'rgba(12,13,16,.8)'); g.addColorStop(1, 'rgba(12,13,16,0)'); c.fillStyle = g; c.fillRect(0, 0, 640 * u, H); const x = 52 * u, m = 458 * u; let y = write(c, o.head, x, 50 * u, m, 64 * u, '800 $ ' + HEAD, '#f2d28a', 2) + 8 * u;
    if (o.hi) { const fl = S.flag(o.hi, 120), fw = 96 * u, fh = (fw * fl.height) / fl.width; c.drawImage(fl, x, y + 6 * u, fw, fh); const b = write(c, o.name, x + fw + 20 * u, y + 4 * u, m - fw - 20 * u, 34 * u, '700 $ ' + HEAD, '#f3ebdb', 2); y = Math.max(b, y + fh + 6 * u) + 12 * u; } else y = write(c, o.name, x, y, m, 34 * u, '700 $ ' + HEAD, '#f3ebdb', 2) + 12 * u;
    y = write(c, o.when, x, y, m, 27 * u, '600 $ ' + TEXT, '#f3ebdb', 2) + 8 * u; for (const q of o.lines || []) y = write(c, q, x, y, m, 23 * u, '400 $ ' + TEXT, '#cfc8b8', 4) + 6 * u; write(c, 'Samrajya: Wars of India', x, H - 92 * u, m, 25 * u, '700 $ ' + HEAD, '#f2d28a'); write(c, S.LINK, x, H - 58 * u, m, 20 * u, '400 $ ' + TEXT, '#cfc8b8'); edge(c, W, H); return cv;
  };
  const fonts = () => (document.fonts ? Promise.all(['800 40px Eczar', '700 40px Eczar', '600 40px Eczar', '400 20px Mukta', '600 20px Mukta'].map((f) => document.fonts.load(f).catch(() => 0))) : Promise.resolve());
  const blobOf = (cv) => new Promise((r) => cv.toBlob(r, 'image/png')), hand = (b, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  const canShare = () => { try { return matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }); } catch (e) { return false; } };
  const give = async (b, name, text) => { if (canShare()) { try { const f = new File([b], name, { type: b.type }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text }); return; } } catch (e) { if (e.name === 'AbortError') return; } } hand(b, name); ui.toast('Saved ' + name + ' to your downloads.'); };

  /* ---- video: the canvas is filmed while it plays ---- */
  /* some browsers say yes to a format and then record nothing, so each one is tried for a moment first */
  const FILM = ['video/mp4;codecs=avc1', 'video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], able = () => (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? FILM.filter((t) => MediaRecorder.isTypeSupported(t)) : []);
  const trial = (type, w, h) => new Promise((done) => { try { const cv = document.createElement('canvas'), c = ((cv.width = w), (cv.height = h), cv.getContext('2d')); c.fillRect(0, 0, w, h); const r = new MediaRecorder(cv.captureStream(30), { mimeType: type }), t0 = performance.now(); let n = 0, k = 0; const end = (ok) => { clearInterval(tick); r.ondataavailable = r.onerror = null; if (r.state !== 'inactive') r.stop(); done(ok); }, tick = setInterval(() => { c.fillStyle = k++ & 1 ? '#345' : '#543'; c.fillRect(0, 0, w, h); if (performance.now() - t0 > 3000) end(false); }, 33); r.ondataavailable = (e) => { n += e.data.size; if (n) end(true); }; r.onerror = () => end(false); r.start(200); } catch (e) { done(false); } });
  let good = null; const kind = async (w, h) => { if (!good) for (const t of able()) if (await trial(t, w, h)) { good = t; break; } return good; };
  let film = null;
  const record = async (reel, hi, tick, W, H) => {
    if (film) return null; const cv = document.createElement('canvas'), me = (film = { stop: false }); cv.width = W || 1080; cv.height = H || 1350; await fonts(); try { const v = await S.makeFilm({ w: cv.width, h: cv.height, secs: reel.secs, draw: (x, t) => frame(x, cv.width, cv.height, reel, Math.min(t, reel.secs - 0.001), hi), tick, stopped: () => me.stop }); if (v || me.stop) { film = null; return v; } } catch (e) { /* film the canvas instead */ } const type = await kind(cv.width, cv.height); if (!type) { film = null; throw new Error('this browser cannot record'); } const c = cv.getContext('2d'); frame(c, cv.width, cv.height, reel, 0, hi);
    try { const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 7e6 }), bits = [], end = new Promise((r, no) => { rec.onstop = r; rec.onerror = (e) => no(e.error || new Error('recording failed')); }); rec.ondataavailable = (e) => { if (e.data.size) bits.push(e.data); }; rec.start(1000); let t = 0, was = performance.now(); while (t < reel.secs && !me.stop) { await new Promise((r) => requestAnimationFrame(r)); const now = performance.now(); t += Math.min(0.1, (now - was) / 1000); was = now; frame(c, cv.width, cv.height, reel, Math.min(t, reel.secs - 0.001), hi); if (tick) tick(t / reel.secs); } for (let w = 0; !me.stop && (w < 6 || (!S.sum(bits, (b) => b.size) && w < 150)); w++) { await new Promise((r) => setTimeout(r, 40)); frame(c, cv.width, cv.height, reel, reel.secs - 0.001, hi); } rec.stop(); await end; if (!me.stop && !S.sum(bits, (b) => b.size)) throw new Error('the browser recorded nothing'); return me.stop ? null : new Blob(bits, { type: type.split(';')[0] }); } finally { film = null; }
  };
  const stopFilm = () => { if (film) film.stop = true; };
  /* button that films a reel, shows how far it is, and stops when pressed again */
  const filmButton = async (b, reel, hi, name, text) => { if (film) return stopFilm(); const was = b.innerHTML; try { const v = await record(reel, hi, (k) => { b.textContent = 'Filming, ' + Math.round(k * 100) + '%. Press to stop'; }); if (v) await give(v, name + (v.type.includes('mp4') ? '.mp4' : '.webm'), text); } catch (e) { ui.toast('The video could not be made: ' + e.message, 'bad'); } finally { b.innerHTML = was; } };
  Object.assign(S.mapArt, { frame, card, record, stopFilm, filmButton, canFilm: () => !!window.VideoEncoder || able().length > 0, canShare, give, blobOf, fonts, namesOf, owners, starts });

  /* ---- a canvas that plays a reel. Returns {play, pause, seek, on, t} ---- */
  S.player = (cv, reel, o) => {
    o = o || {}; const P = { t: o.t || 0, on: false, reel }; let was = 0, seen = ''; const c = cv.getContext('2d');
    const draw = () => { const w = Math.round(Math.min(1500, Math.max(240, cv.clientWidth || 600) * Math.min(2, devicePixelRatio || 1))), h = Math.round((w * GH) / GW); if (cv.width !== w) { cv.width = w; cv.height = h; } const f = reel.at(Math.min(P.t, reel.secs - 0.001)); sea(c, w, h); map(c, 0, 0, w, f.A, f.B, f.k, { names: f.names, hi: o.hi, steady: reel.steady }); const key = f.year + f.name; if (key !== seen || !P.on) { seen = key; if (o.tell) o.tell(f, P); } };
    const loop = (now) => { if (!P.on) return; if (!cv.isConnected) { P.on = false; return; } P.t += Math.min(0.1, (now - was) / 1000); was = now; if (P.t >= reel.secs) { P.t = reel.secs - 0.001; P.on = false; } draw(); if (P.on) requestAnimationFrame(loop); else if (o.end) o.end(P); };
    P.play = () => { if (P.on) return; if (P.t >= reel.secs - 0.01) P.t = 0; P.on = true; was = performance.now(); requestAnimationFrame(loop); }; P.pause = () => { P.on = false; }; P.seek = (t) => { P.t = S.clamp(t, 0, reel.secs - 0.001); draw(); }; P.draw = draw; draw(); fonts().then(() => cv.isConnected && draw()); return P;
  };
})();
