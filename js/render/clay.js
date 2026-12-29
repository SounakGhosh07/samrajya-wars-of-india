/* Sculpting kit: bodies are blended out of soft shapes, then turned into a smooth skin that bends at the joints */
(function (F) { (window.KIT = window.KIT || []).push(F); F(); })(function () {

  'use strict';
  const S = window.SAM, sqrt = Math.sqrt, abs = Math.abs, BIG = 50;

  /* distance from a point to one soft shape. Kinds: 0 tapered limb, 1 egg */
  const dist = (p, x, y, z) => {
    if (p.k === 0) {
      const X = (x - p.ax) * p.ix, Y = y - p.ay, Z = (z - p.az) * p.iz; let t = (X * p.dx + Y * p.dy + Z * p.dz) * p.il; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = X - p.dx * t, b = Y - p.dy * t, c = Z - p.dz * t; return (sqrt(a * a + b * b + c * c) - p.ra - (p.rb - p.ra) * t) * p.sc;
    }
    let X = x - p.ax, Y = y - p.ay, Z = z - p.az; if (p.rot) { const c = p.rc, s = p.rs; if (p.rot === 1) { const q = Y * c + Z * s; Z = Z * c - Y * s; Y = q; } else { const q = X * c + Y * s; Y = Y * c - X * s; X = q; } }
    X *= p.ix; Y *= p.iy; Z *= p.iz; const k0 = sqrt(X * X + Y * Y + Z * Z), a = X * p.ix, b = Y * p.iy, c = Z * p.iz, k1 = sqrt(a * a + b * b + c * c); return k1 < 1e-5 ? -p.mr : (k0 * (k0 - 1)) / k1;
  };

  S.Clay = class {
    /* k: how softly neighbouring shapes melt together */
    constructor(k) { this.k = k || 0.4; this.p = []; this.cuts = []; this.fold = null; this.clip = null; this.base = null; this.off = 0; this.bw = 0.9; }
    /* limb from a (radius ra) to b (radius rb); sx, sz make it wider or flatter */
    limb(ax, ay, az, ra, bx, by, bz, rb, bone, sx, sz, k) {
      sx = sx || 1; sz = sz || 1; const dx = (bx - ax) / sx, dy = by - ay, dz = (bz - az) / sz, r = Math.max(ra, rb), q = { k: 0, ax, ay, az, dx, dy, dz, il: 1 / (dx * dx + dy * dy + dz * dz || 1), ra, rb, ix: 1 / sx, iz: 1 / sz, sc: Math.min(sx, sz, 1), bone: bone || 0, s: k === undefined ? this.k : k };
      q.lo = [Math.min(ax - ra * sx, bx - rb * sx), Math.min(ay - ra, by - rb), Math.min(az - ra * sz, bz - rb * sz)]; q.hi = [Math.max(ax + ra * sx, bx + rb * sx), Math.max(ay + ra, by + rb), Math.max(az + ra * sz, bz + rb * sz)]; q.r = r; this.p.push(q); return this;
    }
    /* egg; rx turns it about the side axis, rz about the front axis */
    egg(x, y, z, a, b, c, bone, k, rx, rz) { const q = { k: 1, ax: x, ay: y, az: z, ix: 1 / a, iy: 1 / b, iz: 1 / c, mr: Math.min(a, b, c), bone: bone || 0, s: k === undefined ? this.k : k, rot: rx ? 1 : rz ? 2 : 0, rc: Math.cos(rx || rz || 0), rs: Math.sin(rx || rz || 0) }, m = Math.max(a, b, c), e = q.rot ? [q.rot === 1 ? a : m, m, q.rot === 1 ? m : c] : [a, b, c]; q.lo = [x - e[0], y - e[1], z - e[2]]; q.hi = [x + e[0], y + e[1], z + e[2]]; this.p.push(q); return this; }
    pair(f) { f(-1); f(1); return this; }
    /* press a hollow into the surface */
    cut(x, y, z, a, b, c, k) { const o = new S.Clay(0.1); o.egg(x, y, z, a, b, c); this.cuts.push({ q: o.p[0], k: k || 0.1 }); return this; }
    /* a garment that follows another body, a little outside it */
    over(o, off, clip) { this.base = o; this.off = off; this.clip = clip || null; return this; }
    /* smooth value at a point: below zero is inside */
    raw(x, y, z) {
      let f = this.base ? this.base.raw(x, y, z) - this.off : BIG; const P = this.p; for (let i = 0; i < P.length; i++) { const p = P[i], m = f + p.s; if (x < p.lo[0] - m || y < p.lo[1] - m || z < p.lo[2] - m || x > p.hi[0] + m || y > p.hi[1] + m || z > p.hi[2] + m) continue; const d = dist(p, x, y, z), h = p.s - abs(f - d); f = (f < d ? f : d) - (h > 0 ? (h * h) / (4 * p.s) : 0); }
      for (const c of this.cuts) { const d = -dist(c.q, x, y, z), h = c.k - abs(f - d); f = (f > d ? f : d) + (h > 0 ? (h * h) / (4 * c.k) : 0); } return f;
    }
    at(x, y, z) { let f = this.raw(x, y, z); if (this.fold && f < 1.6 && f > -1.6) f += this.fold(x, y, z); if (this.clip) { const c = this.clip(x, y, z); if (c > f) f = c; } return f; }
    box() { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; if (this.base) { const q = this.base.box(); for (let j = 0; j < 3; j++) { lo[j] = q[0][j] - this.off; hi[j] = q[1][j] + this.off; } } for (const p of this.p) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p.lo[j]); hi[j] = Math.max(hi[j], p.hi[j]); } if (this.lim) for (let j = 0; j < 3; j++) { lo[j] = Math.max(lo[j], this.lim[0][j]); hi[j] = Math.min(hi[j], this.lim[1][j]); } return [lo, hi]; }
    /* the two nearest joints and how much each one pulls */
    joints(x, y, z, o) {
      if (this.wf) { const w = this.wf(x, y, z); if (w) { o[0] = w[0]; o[1] = w[1]; o[2] = w[2]; return; } } let b0 = -1, d0 = 1e9, b1 = -1, d1 = 1e9; const all = (c) => { if (c.base) all(c.base); for (const p of c.p) { const d = dist(p, x, y, z), b = p.bone; if (b === b0) { if (d < d0) d0 = d; } else if (d < d0) { b1 = b0; d1 = d0; b0 = b; d0 = d; } else if (b === b1) { if (d < d1) d1 = d; } else if (d < d1) { b1 = b; d1 = d; } } }; all(this);
      if (b1 < 0) { o[0] = b0; o[1] = b0; o[2] = 0; return; } let t = 1 - (d1 - d0) / this.bw; t = t < 0 ? 0 : t; o[0] = b0; o[1] = b1; o[2] = 0.5 * t * t * (3 - 2 * t);
    }
    /* turn it into triangles of size h and add them to a mesh builder in the builder's present colour. near: other shapes that throw soft shade on this one */
    mesh(b, h, near, tint) {
      const [lo, hi] = this.box(), m = h * 1.6, X0 = lo[0] - m, Y0 = lo[1] - m, Z0 = lo[2] - m, nx = Math.ceil((hi[0] - X0 + m) / h) + 1, ny = Math.ceil((hi[1] - Y0 + m) / h) + 1, nz = Math.ceil((hi[2] - Z0 + m) / h) + 1; if (nx < 2 || ny < 2 || nz < 2 || nx * ny * nz > 3e6) return b;
      const F = new Float32Array(nx * ny * nz); let i = 0;
      if (this.base || this.cuts.length) { for (let c = 0; c < nz; c++) for (let q = 0; q < ny; q++) for (let a = 0; a < nx; a++) F[i++] = this.raw(X0 + a * h, Y0 + q * h, Z0 + c * h); }
      else { F.fill(BIG); for (const p of this.p) { const w = p.s + h * 2.2, a0 = Math.max(0, Math.floor((p.lo[0] - w - X0) / h)), a1 = Math.min(nx - 1, Math.ceil((p.hi[0] + w - X0) / h)), q0 = Math.max(0, Math.floor((p.lo[1] - w - Y0) / h)), q1 = Math.min(ny - 1, Math.ceil((p.hi[1] + w - Y0) / h)), c0 = Math.max(0, Math.floor((p.lo[2] - w - Z0) / h)), c1 = Math.min(nz - 1, Math.ceil((p.hi[2] + w - Z0) / h)); for (let c = c0; c <= c1; c++) for (let q = q0; q <= q1; q++) { i = (c * ny + q) * nx + a0; for (let a = a0; a <= a1; a++, i++) { const d = dist(p, X0 + a * h, Y0 + q * h, Z0 + c * h), f = F[i], e = p.s - abs(f - d); F[i] = (f < d ? f : d) - (e > 0 ? (e * e) / (4 * p.s) : 0); } } } }
      if (this.fold || this.clip) { i = 0; for (let c = 0; c < nz; c++) for (let q = 0; q < ny; q++) for (let a = 0; a < nx; a++, i++) { const f = F[i]; if (f > h * 3 + 0.6 || f < -h * 3 - 0.6) { if (f > 0 || !this.clip) continue; } const x = X0 + a * h, y = Y0 + q * h, z = Z0 + c * h; let g = f; if (this.fold) g += this.fold(x, y, z); if (this.clip) g = Math.max(g, this.clip(x, y, z)); F[i] = g; } }
      const id = new Int32Array(nx * ny * nz).fill(-1), sx = 1, sy = nx, sz = nx * ny, C = [0, sx, sy, sx + sy, sz, sz + sx, sz + sy, sz + sx + sy], o = [0, 0, 0], e = h * 0.35, bm = {}, B = (k) => { let q = bm[k]; if (q === undefined) { b.bone(k); q = bm[k] = b.b; } return q; }, keep = b.c, cl = near || [this];
      const EDGE = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
      for (let c = 0; c < nz - 1; c++) for (let q = 0; q < ny - 1; q++) for (let a = 0; a < nx - 1; a++) {
        i = c * sz + q * sy + a; let mask = 0; for (let j = 0; j < 8; j++) if (F[i + C[j]] < 0) mask |= 1 << j; if (!mask || mask === 255) continue; let px = 0, py = 0, pz = 0, n = 0;
        for (const [u, v] of EDGE) { if (((mask >> u) & 1) === ((mask >> v) & 1)) continue; const f = F[i + C[u]], g = F[i + C[v]], t = f / (f - g); px += (u & 1) + ((v & 1) - (u & 1)) * t; py += ((u >> 1) & 1) + (((v >> 1) & 1) - ((u >> 1) & 1)) * t; pz += (u >> 2) + ((v >> 2) - (u >> 2)) * t; n++; }
        let x = X0 + (a + px / n) * h, y = Y0 + (q + py / n) * h, z = Z0 + (c + pz / n) * h, gx, gy, gz, l; const f0 = this.at(x, y, z);
        gx = this.at(x + e, y, z) - this.at(x - e, y, z); gy = this.at(x, y + e, z) - this.at(x, y - e, z); gz = this.at(x, y, z + e) - this.at(x, y, z - e); l = sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= l; gy /= l; gz /= l; if (abs(f0) < h) { x -= gx * f0 * 0.85; y -= gy * f0 * 0.85; z -= gz * f0 * 0.85; }
        let ao = 1; for (const [r, w] of [[0.7, 0.42], [1.9, 0.4]]) { let d = r; for (const s of cl) d = Math.min(d, s.raw(x + gx * r, y + gy * r, z + gz * r)); ao -= w * (1 - Math.max(0, d) / r); }
        this.joints(x, y, z, o); if (tint) { const k = tint(x, y, z); b.c = Array.isArray(k) ? [k[0], k[1], k[2], keep[3]] : [keep[0] * k, keep[1] * k, keep[2] * k, keep[3]]; for (let j = 0; j < 3; j++) b.c[j] = Math.max(0, Math.min(255, b.c[j])); }
        const b1 = B(o[1]); b.b = B(o[0]); b.b2 = b1; b.w2 = o[2]; id[i] = b.v(x, y, z, gx, gy, gz, Math.max(0.12, ao));
      }
      b.b2 = 0; b.w2 = 0; b.c = keep;
      const quad = (p, q, r, s, inn) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (inn) { b.tri(p, q, r); b.tri(p, r, s); } else { b.tri(p, r, q); b.tri(p, s, r); } };
      for (let c = 1; c < nz - 1; c++) for (let q = 1; q < ny - 1; q++) for (let a = 1; a < nx - 1; a++) { i = c * sz + q * sy + a; const f = F[i] < 0; if (f !== F[i + sx] < 0) quad(id[i - sy - sz], id[i - sz], id[i], id[i - sy], f); if (f !== F[i + sy] < 0) quad(id[i - sx - sz], id[i - sx], id[i], id[i - sz], f); if (f !== F[i + sz] < 0) quad(id[i - sx - sy], id[i - sy], id[i], id[i - sx], f); }
      return b;
    }
  };
  /* smooth random bumps in space, for wrinkles and hide */
  const hs = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) & 1023) / 1023; };
  S.bump = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const q = (a, b, t) => a + (b - a) * t; return q(q(q(hs(i, j, k), hs(i + 1, j, k), u), q(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), q(q(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), q(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w); };
});
