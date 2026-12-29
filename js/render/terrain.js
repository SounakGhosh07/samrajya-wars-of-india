/* Paints the ground in square chunks: blended colours, coasts, rivers, roads, trees, hills and fields */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, { sh, ln, ci, INK } = S, HS = 34, Q3 = Math.sqrt(3); S.HS = HS;
  const COL = { sea: ['#6fa9a6', '#3c7d92'], plain: ['#b3b873', '#c9bf83'], farm: ['#b7bb68', '#a3b55e'], forest: ['#7f9b55', '#6b8a49'], hills: ['#b7a36c', '#a3925f'], mount: ['#a89777', '#8f8068'], desert: ['#e2c890', '#d3b479'], marsh: ['#8aa56f', '#73946f'], peak: ['#dedcd6', '#bcb6ab'] };
  const CA = [], CB = []; S.TERRAIN.forEach((t) => { CA.push(S.rgb(COL[t.id][0])); CB.push(S.rgb(COL[t.id][1])); });
  /* tileable noise, 512 x 512 */
  let N1, N2; const makeNoise = (k) => { const n = 512, o = new Float32Array(n * n); let amp = 0.5; for (const cell of [64, 32, 16, 8]) { const m = n / cell; for (let y = 0; y < n; y++) { const fy = y / cell, yi = fy | 0, ty = fy - yi, sy = ty * ty * (3 - 2 * ty); for (let x = 0; x < n; x++) { const fx = x / cell, xi = fx | 0, tx = fx - xi, sx = tx * tx * (3 - 2 * tx), a = S.hash(xi, yi, k + cell), b = S.hash((xi + 1) % m, yi, k + cell), c = S.hash(xi, (yi + 1) % m, k + cell), d = S.hash((xi + 1) % m, (yi + 1) % m, k + cell); o[y * n + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy); } } amp *= 0.55; } for (let i = 0; i < o.length; i++) o[i] = o[i] / 1.0 - 0.5; return o; }; S.makeNoise = makeNoise;

  /* stamps are drawn once per scale and reused */
  const stamps = {}; const stamp = (name, res, w, h, f) => { const k = name + res; if (stamps[k]) return stamps[k]; const cv = S.canvas(w * res, h * res), c = cv.getContext('2d'); c.scale(res, res); c.lineCap = c.lineJoin = 'round'; f(c); cv.w = w; cv.h = h; return (stamps[k] = cv); };
  const tree = (v) => (c) => { const g = ['#54793c', '#608542', '#4a6f3a', '#6f8f48'][v % 4]; ci(c, 9, 19, 5, 'rgba(30,25,5,.22)'); ln(c, 'M9 19 V12', '#5a3c22', 1.8); ci(c, 6, 10, 4.2, S.shade(g, -0.14), 0.7, S.shade(g, -0.55)); ci(c, 12, 10.4, 4, S.shade(g, -0.08), 0.7, S.shade(g, -0.55)); ci(c, 9, 7, 5, g, 0.7, S.shade(g, -0.55)); ci(c, 7.6, 5.6, 2.3, S.shade(g, 0.2)); };
  const palm = (c) => { ci(c, 10, 23, 4, 'rgba(30,25,5,.2)'); ln(c, 'M10 23 Q12 14 10 7', '#5c4427', 2); for (const d of ['M10 7 Q4 3 1 8', 'M10 7 Q5 0 2 2', 'M10 7 Q10 0 13 0', 'M10 7 Q16 1 19 5', 'M10 7 Q17 5 18 11', 'M10 7 Q4 7 4 12']) { ln(c, d, '#33531f', 2.8); ln(c, d, '#6b9444', 1.5); } };
  const hill = (v, pal) => (c) => { const k = pal || ['#b39d63', '#a8935c', '#bda76c'][v % 3]; sh(c, 'M1 24 Q8 6 17 5 Q26 6 35 24 Q18 28 1 24Z', k, 1, S.shade(k, -0.5)); sh(c, 'M17 5 Q26 6 35 24 Q27 26 20 25 Q24 14 17 5Z', S.rgba('#3a2410', 0.2)); ln(c, 'M9 19 Q11 12 15 9 M14 22 Q16 15 18 12', S.shade(k, 0.3), 1); for (let j = 0; j < 3; j++) ln(c, 'M' + (23 + j * 3) + ' ' + (12 + j * 3) + ' l3 6', S.rgba('#3a2410', 0.32), 0.8); };
  const mount = (v, snow) => (c) => { const k = ['#9d8d74', '#918169', '#a99a80'][v % 3], tip = 3 + v * 2; sh(c, 'M1 38 L12 ' + (16 + v) + ' L18 ' + (20 - v) + ' L27 ' + tip + ' L38 24 L47 38 Q24 43 1 38Z', k, 1.1, '#4a3b2a'); sh(c, 'M27 ' + tip + ' L38 24 L47 38 Q38 40.4 30 40.4 L33 28 L27 20Z', S.rgba('#2a1a10', 0.27)); sh(c, 'M12 ' + (16 + v) + ' L18 ' + (20 - v) + ' L17 34 L13 28Z', S.rgba('#2a1a10', 0.18)); if (snow) { sh(c, 'M27 ' + tip + ' L21 ' + (tip + 9) + ' L25 ' + (tip + 8) + ' L27 ' + (tip + 12) + ' L30 ' + (tip + 8) + ' L34 ' + (tip + 12) + ' L33 ' + (tip + 9) + 'Z', '#fbfaf6', 0.7, '#8b8f94'); if (snow > 1) sh(c, 'M12 ' + (16 + v) + ' L8 24 L12 23 L15 26 L16 19Z', '#fbfaf6', 0.6, '#8b8f94'); } ln(c, 'M22 ' + (tip + 13) + ' L18 34 M24 ' + (tip + 16) + ' L23 36', S.shade(k, 0.28), 1); };
  const reeds = (c) => { for (const [x, h] of [[3, 9], [6, 12], [9, 8], [12, 11]]) ln(c, 'M' + x + ' 14 q-1 ' + -h * 0.6 + ' ' + (x % 2 ? 1 : -1) + ' ' + -h, '#4f6f3c', 1.2); ln(c, 'M1 14.4 h13', 'rgba(96,150,150,.8)', 1.6); };
  const dune = (c) => { ln(c, 'M1 8 Q9 0 17 6 Q21 9 27 7', '#b18f55', 1.2); ln(c, 'M4 11 Q11 5 18 10', '#f2dfb4', 1.2); };
  const tuft = (c) => { ln(c, 'M2 6 L1 2 M3.4 6 L3.6 1 M5 6 L6.4 2.4', '#7c8a45', 0.9); };

  S.MapArt = class {
    constructor(M, o) {
      this.M = M; this.res = o.res; this.india = !!o.india; this.seed = o.seed || 7; this.W = HS * Q3 * (M.w + 0.5); this.H = HS * (1.5 * M.h + 0.5); this.CH = 512; this.chunks = {}; this.lat = o.lat || 25; if (!N1) { N1 = makeNoise(11); N2 = makeNoise(97); }
      /* distance from shore, for the colour of the sea */
      const D = (this.deep = new Float32Array(M.n)), q = []; for (let i = 0; i < M.n; i++) { D[i] = M.t[i] === T.sea ? 9 : 0; if (!D[i]) q.push(i); } for (let h = 0; h < q.length; h++) for (const j of S.neighbors(M, q[h])) if (D[j] > D[q[h]] + 1) { D[j] = D[q[h]] + 1; q.push(j); }
      this.riv = M.rivPaths.map((r) => ({ cls: r.cls, pts: this.curve(r.path, 9, 1) })); this.roads = M.roadPaths.map((p) => this.curve(p, 5, 1));
    }
    curve(path, jit, ext) { const M = this.M, P = path.map((i, k) => { const [x, y] = S.px(M, i, HS), e = k === 0 || k === path.length - 1 ? 0 : 1; return [x + (S.hash(i, 1, 9) - 0.5) * jit * 2 * e, y + (S.hash(i, 2, 9) - 0.5) * jit * 2 * e]; }); /* lines that reach the edge hexes run off the map */ if (ext && !this.india) { const off = (i) => { const x = i % M.w, y = (i / M.w) | 0, [a, b] = S.px(M, i, HS); return x === 0 ? [-40, b] : x === M.w - 1 ? [this.W + 40, b] : y === 0 ? [a, -40] : y === M.h - 1 ? [a, this.H + 40] : null; }, s = off(path[0]), t = off(path[path.length - 1]); if (s) P.unshift(s); if (t) P.push(t); } const out = []; for (let k = 0; k + 1 < P.length; k++) { const a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)]; for (let s = 0; s < 6; s++) { const t = s / 6, u = t * t, v = u * t; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v))); } } out.push(P[P.length - 1]); return out; }
    latAt(i) { return this.india ? this.M.latOf[(i / this.M.w) | 0] : this.lat; }
    ground(cx, cy) {
      const M = this.M, res = this.res / 2, n = this.CH / 2, im = new ImageData(n, n), d = im.data, w = M.w, h = M.h, colW = HS * Q3, R2 = colW * colW, deep = this.deep, ox = (cx * this.CH) / this.res, oy = (cy * this.CH) / this.res; let p = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, p += 4) {
        const X = ox + x / res, Y = oy + y / res, nx = X | 0, ny = Y | 0, a1 = N1[((ny & 511) << 9) | (nx & 511)], a2 = N2[((ny & 511) << 9) | (nx & 511)], big = N1[(((ny * 0.31) & 511) << 9) | ((nx * 0.31 + 90) & 511)];
        const wx = X + a1 * 30, wy = Y + a2 * 30, r = (wy / HS - 1) / 1.5; let r0 = Math.floor(r), sw = 0, land = 0, lw = 0, cr = 0, cg = 0, cb = 0, dp = 0; const mixv = S.clamp(0.5 + big * 1.5 + a1 * 0.5, 0, 1);
        for (let k = 0; k < 2; k++) { let ry = r0 + k; ry = ry < 0 ? 0 : ry >= h ? h - 1 : ry; const off = 0.5 * (ry & 1) + 0.5, cxx = wx / colW - off, c0 = Math.floor(cxx); for (let m = 0; m < 2; m++) { let rx = c0 + m; rx = rx < 0 ? 0 : rx >= w ? w - 1 : rx; const dx = wx - (rx + off) * colW, dy = wy - (1.5 * ry + 1) * HS; let q = 1 - (dx * dx + dy * dy) / R2; q = q < 0.02 ? 0.02 : q; q = q * q * q; const i = ry * w + rx, t = M.t[i]; sw += q; if (t !== 0) { const A = CA[t], B = CB[t]; land += q; lw += q; cr += q * (A[0] + (B[0] - A[0]) * mixv); cg += q * (A[1] + (B[1] - A[1]) * mixv); cb += q * (A[2] + (B[2] - A[2]) * mixv); } dp += q * deep[i]; } }
        const L = land / sw + a2 * 0.24, grain = 1 + a1 * 0.07 + (S.hash(nx, ny, 3) - 0.5) * 0.045;
        if (L > 0.5) { cr /= lw; cg /= lw; cb /= lw; if (L < 0.6) { const t = (0.6 - L) * 7; cr += (232 - cr) * t; cg += (212 - cg) * t; cb += (160 - cb) * t; } d[p] = cr * grain; d[p + 1] = cg * grain; d[p + 2] = cb * grain; }
        else { const f = S.clamp((dp / sw) * 0.26 + a2 * 0.3, 0, 1), A = CA[0], B = CB[0]; let k = grain; cr = A[0] + (B[0] - A[0]) * f; cg = A[1] + (B[1] - A[1]) * f; cb = A[2] + (B[2] - A[2]) * f; if (L > 0.46) k *= 1.2; else if (L > 0.36 && L < 0.385) k *= 1.09; d[p] = cr * k; d[p + 1] = cg * k; d[p + 2] = cb * k; }
        d[p + 3] = 255;
      }
      return im;
    }
    build(cx, cy) {
      const CH = this.CH, res = this.res, M = this.M, cv = S.canvas(CH, CH), c = cv.getContext('2d'), tmp = S.canvas(CH / 2, CH / 2); tmp.getContext('2d').putImageData(this.ground(cx, cy), 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(tmp, 0, 0, CH, CH);
      const x0 = (cx * CH) / res, y0 = (cy * CH) / res, ws = CH / res; c.save(); c.scale(res, res); c.translate(-x0, -y0); c.lineCap = c.lineJoin = 'round';
      const pad = 60, r0 = Math.max(0, Math.floor(((y0 - pad) / HS - 1) / 1.5)), r1 = Math.min(M.h - 1, Math.ceil(((y0 + ws + pad) / HS) / 1.5)), q0 = Math.max(0, Math.floor((x0 - pad) / (HS * Q3)) - 1), q1 = Math.min(M.w - 1, Math.ceil((x0 + ws + pad) / (HS * Q3)));
      const each = (f) => { for (let y = r0; y <= r1; y++) for (let x = q0; x <= q1; x++) { const i = y * M.w + x, [a, b] = S.px(M, i, HS); f(i, a, b, M.t[i]); } };
      each((i, x, y, t) => { if (t === T.farm) this.fields(c, i, x, y); });
      /* rivers */
      const bw = this.india ? 1 : 1.75; for (const pass of [0, 1, 2]) for (const r of this.riv) { const n = r.pts.length; for (let k = 0; k + 1 < n; k++) { const a = r.pts[k], b = r.pts[k + 1]; if (Math.max(a[0], b[0]) < x0 - 20 || Math.min(a[0], b[0]) > x0 + ws + 20 || Math.max(a[1], b[1]) < y0 - 20 || Math.min(a[1], b[1]) > y0 + ws + 20) continue; const w = (r.cls === 2 ? 8.6 : 3.6) * bw * (this.india ? 0.55 + 0.45 * Math.min(1, (k / n) * 1.6) : 1) * (1 + 0.16 * Math.sin(k * 0.7 + n)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = pass === 0 ? w + 3.2 : pass === 1 ? w : Math.max(0.8, w * 0.22); c.strokeStyle = pass === 0 ? 'rgba(94,74,40,.5)' : pass === 1 ? '#5f9da3' : 'rgba(214,238,232,.5)'; if (pass === 2) { if (k % 5 > 2) continue; } c.stroke(); } }
      /* roads */
      for (const pass of [0, 1]) for (const p of this.roads) { c.beginPath(); p.forEach((a, k) => (k ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]))); c.lineWidth = (pass ? 1.7 : 3.6) * (this.india ? 1 : 1.5); c.strokeStyle = pass ? '#e6cf9c' : 'rgba(112,78,42,.62)'; c.setLineDash(pass ? [7, 4] : []); c.stroke(); } c.setLineDash([]);
      each((i, x, y, t) => { if (M.works[i] === 2) { c.save(); c.globalAlpha = 0.85; for (let k = 0; k < 9; k++) ci(c, x + (S.hash(i, k, 1) - 0.5) * 34, y + (S.hash(i, k, 2) - 0.5) * 22, 2 + S.hash(i, k, 3) * 1.6, '#cfc3a4', 0.6, '#7a6a4c'); c.restore(); } });
      /* hex outlines, faint */
      c.lineWidth = 0.9; c.strokeStyle = 'rgba(60,38,14,.17)'; c.beginPath(); each((i, x, y) => { for (let k = 0; k < 3; k++) { const a = (Math.PI / 180) * (60 * k - 30), b = a + Math.PI / 3; c.moveTo(x + HS * Math.cos(a), y + HS * Math.sin(a)); c.lineTo(x + HS * Math.cos(b), y + HS * Math.sin(b)); } }); c.stroke();
      each((i, x, y, t) => this.decor(c, i, x, y, t)); c.restore(); return cv;
    }
    clear(i) { const M = this.M; return M.riv[i] || M.road[i] || (M.cities && M.cities.some((q) => q.i === i)) || (this.towns && this.towns[i]); }
    fields(c, i, x, y) {
      const h = (k) => S.hash(i, k, 21); c.save(); c.beginPath(); for (let k = 0; k < 6; k++) { const a = (Math.PI / 180) * (60 * k - 30); c.lineTo(x + 30 * Math.cos(a), y + 30 * Math.sin(a)); } c.clip(); c.translate(x, y); c.rotate((h(1) - 0.5) * 0.9); const cols = ['#cdbd5e', '#9fb457', '#87a34c', '#d8c878', '#b8a452', '#a9c068'];
      for (let k = 0; k < 5; k++) { const w = 13 + h(k + 2) * 9, hh = 9 + h(k + 8) * 7, px = -27 + (k % 3) * 19 + h(k + 14) * 5, py = (k < 3 ? -20 : 3) + h(k + 20) * 7, col = cols[(h(k + 26) * 6) | 0]; c.globalAlpha = 0.68; c.fillStyle = col; c.fillRect(px, py, w, hh); c.globalAlpha = 0.5; c.strokeStyle = S.shade(col, -0.34); c.lineWidth = 0.7; c.strokeRect(px, py, w, hh); c.beginPath(); for (let q = 2.4; q < hh; q += 2.6) { c.moveTo(px + 1, py + q); c.lineTo(px + w - 1, py + q); } c.stroke(); } c.restore();
    }
    decor(c, i, x, y, t) {
      const M = this.M, res = this.res, h = (k) => S.hash(i, k, 41), lat = this.latAt(i), busy = this.clear(i), put = (s, a, b, z) => c.drawImage(s, x + a - (s.w * z) / 2, y + b - s.h * z, s.w * z, s.h * z), pl = lat < 21 || (M.delta && M.delta[i]);
      if (t === T.forest) { const L = []; for (let k = 0; k < (busy ? 6 : 10); k++) { const a = (h(k) - 0.5) * 48, b = (h(k + 20) - 0.5) * 42 + 9; if (busy && Math.abs(b - 5) < 11 && Math.abs(a) < 19) continue; L.push([b, a, k]); } L.sort((p, q) => p[0] - q[0]).forEach(([b, a, k]) => { if (pl && h(k + 40) < 0.4) put(stamp('palm', res, 20, 25, palm), a, b, 0.78); else put(stamp('tree' + (k % 4), res, 18, 22, tree(k)), a, b, 0.78 + h(k + 60) * 0.3); }); }
      else if (t === T.hills) { const v = (h(1) * 3) | 0, sn = lat > 30 ? '#a99c74' : lat < 20 ? '#ad8f5e' : null, nm = 'hill' + v + (sn || ''); if (!busy) put(stamp(nm, res, 36, 28, hill(v, sn)), -8 + h(2) * 8, 5, 1.05); put(stamp(nm, res, 36, 28, hill(v, sn)), busy ? -15 : 11 - h(3) * 8, busy ? -4 : 21, busy ? 0.7 : 0.95); if (busy) put(stamp(nm, res, 36, 28, hill(v, sn)), 16, -6, 0.62); else if (h(4) < 0.6) put(stamp('tree1', res, 18, 22, tree(1)), -16, 20, 0.72); }
      else if (t === T.mount || t === T.peak) { const v = (h(1) * 3) | 0, sn = t === T.peak ? 2 : lat > 30.5 ? 1 : 0; if (lat < 24 && t === T.mount) { put(stamp('mg' + v, res, 48, 43, mount(v, 0)), 0, 24, 1.12); if (!busy) { put(stamp('tree2', res, 18, 22, tree(2)), -17, 25, 0.8); put(stamp('tree0', res, 18, 22, tree(0)), 16, 27, 0.84); } } else { put(stamp('mt' + v + sn, res, 48, 43, mount(v, sn)), (h(2) - 0.5) * 10, 23, t === T.peak ? 1.32 : 1.1); } }
      else if (t === T.desert) { if (!busy) put(stamp('dune', res, 28, 13, dune), (h(1) - 0.5) * 18, h(2) * 20, 1.1); if (h(3) < 0.12) put(stamp('palm', res, 20, 25, palm), 14, 12, 0.6); }
      else if (t === T.marsh) { c.save(); c.globalAlpha = 0.5; c.fillStyle = '#6fa3a0'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x + (h(k) - 0.5) * 34, y + (h(k + 5) - 0.5) * 32, 9 + h(k + 8) * 6, 3.6, 0, 0, 7); c.fill(); } c.restore(); for (let k = 0; k < 4; k++) put(stamp('reeds', res, 15, 16, reeds), (h(k + 11) - 0.5) * 42, (h(k + 16) - 0.5) * 38 + 8, 0.9); if (pl && h(30) < 0.5) put(stamp('palm', res, 20, 25, palm), 14, 6, 0.72); }
      else if (t === T.plain || t === T.farm) { for (let k = 0; k < 3; k++) if (h(k + 3) < 0.6 && t === T.plain) put(stamp('tuft', res, 8, 7, tuft), (h(k) - 0.5) * 46, (h(k + 7) - 0.5) * 46, 1); if (!busy && h(12) < 0.24) put(pl ? stamp('palm', res, 20, 25, palm) : stamp('tree3', res, 18, 22, tree(3)), (h(13) - 0.5) * 40, (h(14) - 0.5) * 34 + 8, 0.78); }
      else if (t === T.sea) { if (h(1) < 0.3) { c.save(); c.globalAlpha = 0.3; ln(c, 'M' + (x - 10 + h(2) * 12) + ' ' + (y + (h(3) - 0.5) * 30) + ' q4 -4 8 0 q4 4 8 0', '#e6f3ee', 1.2); c.restore(); } }
      if (M.works[i] === 1) { c.save(); c.translate(x, y); sh(c, 'M-25 17 L-22 9 Q0 3 22 9 L25 17 Q0 11 -25 17Z', '#a07a4a', 1, '#4a3218'); for (let k = -20; k <= 20; k += 6) ln(c, 'M' + k + ' ' + (12 - (1 - Math.abs(k) / 22) * 4) + ' l1.6 -8', '#6b4a2a', 1.7); sh(c, 'M-25 -13 L-20 -19 Q0 -25 20 -19 L25 -13 Q0 -19 -25 -13Z', 'rgba(120,88,50,.6)', 0.8, '#4a3218'); c.restore(); }
    }
    /* draw what the camera sees; build at most a few missing chunks per frame */
    draw(ctx, x0, y0, x1, y1, budget) {
      const ws = this.CH / this.res, a = Math.max(0, Math.floor(x0 / ws)), b = Math.min(Math.ceil(this.W / ws) - 1, Math.floor(x1 / ws)), c = Math.max(0, Math.floor(y0 / ws)), d = Math.min(Math.ceil(this.H / ws) - 1, Math.floor(y1 / ws)); let miss = 0; const t0 = performance.now(), L = [];
      for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) L.push([Math.abs(x - (a + b) / 2) + Math.abs(y - (c + d) / 2), x, y]); L.sort((p, q) => p[0] - q[0]);
      for (const [, x, y] of L) { const k = x + '_' + y; if (!this.chunks[k]) { if (performance.now() - t0 > budget) { miss++; continue; } this.chunks[k] = this.build(x, y); } ctx.drawImage(this.chunks[k], x * ws, y * ws, ws + 0.4, ws + 0.4); }
      return miss;
    }
  };
})();
