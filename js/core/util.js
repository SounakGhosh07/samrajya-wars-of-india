/* Samrajya - core helpers: maths, seeded random, hex grid, priority queue */
(function (F) { (window.KIT = window.KIT || []).push(F); F(); })(function () {

  'use strict';
  const S = (window.SAM = window.SAM || {});

  S.VERSION = 1;
  S.rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map((k) => parseInt(h.substr(k, 2), 16)); };
  S.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  S.lerp = (a, b, t) => a + (b - a) * t;
  S.sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  S.by = (arr, f) => arr.slice().sort((a, b) => f(a) - f(b));
  S.best = (arr, f) => {
    let b = null, bv = -Infinity;
    for (const x of arr) { const v = f(x); if (v > bv) { bv = v; b = x; } }
    return b;
  };

  /* Seeded random. The state lives in the game object so saves are repeatable. */
  S.rnd = (g) => {
    g.seed = (g.seed + 0x6d2b79f5) | 0;
    let t = g.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  S.rint = (g, a, b) => a + Math.floor(S.rnd(g) * (b - a + 1));
  S.pick = (g, arr) => arr[Math.floor(S.rnd(g) * arr.length)];
  S.chance = (g, p) => S.rnd(g) < p;
  S.strSeed = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h | 0;
  };
  /* Stateless noise */
  S.hash = (x, y, k) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  S.noise = (x, y, k) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return S.lerp(
      S.lerp(S.hash(xi, yi, k), S.hash(xi + 1, yi, k), sx),
      S.lerp(S.hash(xi, yi + 1, k), S.hash(xi + 1, yi + 1, k), sx), sy);
  };

  /* ---- Hex grid: pointy-top, odd rows shifted right. dir: 0 E,1 SE,2 SW,3 W,4 NW,5 NE ---- */
  const EV = [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
  const OD = [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]];
  S.step = (x, y, d) => { const o = (y & 1 ? OD : EV)[d]; return [x + o[0], y + o[1]]; };

  S.newMap = (w, h, fill) => {
    const n = w * h;
    const M = { w, h, n, t: new Uint8Array(n).fill(fill), riv: new Uint8Array(n), road: new Uint8Array(n), works: new Uint8Array(n), prov: new Int16Array(n).fill(-1), delta: new Uint8Array(n), rivPaths: [], roadPaths: [], nb: new Int32Array(n * 6) };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let d = 0; d < 6; d++) {
      const [a, b] = S.step(x, y, d);
      M.nb[(y * w + x) * 6 + d] = a < 0 || b < 0 || a >= w || b >= h ? -1 : b * w + a;
    }
    return M;
  };
  S.xy = (M, i) => [i % M.w, (i / M.w) | 0];
  S.idx = (M, x, y) => (x < 0 || y < 0 || x >= M.w || y >= M.h ? -1 : y * M.w + x);
  const cq = (x, y) => x - ((y - (y & 1)) >> 1);
  S.distXY = (ax, ay, bx, by) => {
    const aq = cq(ax, ay), bq = cq(bx, by), dq = aq - bq, dr = ay - by;
    return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
  };
  S.dist = (M, a, b) => S.distXY(a % M.w, (a / M.w) | 0, b % M.w, (b / M.w) | 0);
  S.neighbors = (M, i) => { const o = []; for (let d = 0; d < 6; d++) { const n = M.nb[i * 6 + d]; if (n >= 0) o.push(n); } return o; };
  S.within = (M, i, r) => {
    const [x, y] = S.xy(M, i), out = [];
    for (let yy = Math.max(0, y - r); yy <= Math.min(M.h - 1, y + r); yy++)
      for (let xx = Math.max(0, x - r); xx <= Math.min(M.w - 1, x + r); xx++)
        if (S.distXY(x, y, xx, yy) <= r) out.push(yy * M.w + xx);
    return out;
  };
  /* Pixel centre of a hex for size s */
  const Q3 = Math.sqrt(3);
  S.px = (M, i, s) => { const x = i % M.w, y = (i / M.w) | 0; return [s * Q3 * (x + 0.5 * (y & 1) + 0.5), s * (1.5 * y + 1)]; };
  S.fromPx = (M, px, py, s) => {
    const ry = Math.round((py / s - 1) / 1.5);
    let best = -1, bd = 1e9;
    for (let y = ry - 1; y <= ry + 1; y++) {
      const rx = Math.round(px / (s * Q3) - 0.5 - 0.5 * (y & 1));
      for (let x = rx - 1; x <= rx + 1; x++) {
        const i = S.idx(M, x, y); if (i < 0) continue;
        const [cx, cy] = S.px(M, i, s), d = (cx - px) ** 2 + (cy - py) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
    }
    return bd <= s * s ? best : -1;
  };
  /* Direction (0-5) that points most nearly from a to b */
  S.dirTo = (M, a, b) => {
    const [ax, ay] = S.px(M, a, 1), [bx, by] = S.px(M, b, 1);
    const ang = Math.atan2(by - ay, bx - ax);
    return ((Math.round(ang / (Math.PI / 3)) % 6) + 6) % 6;
  };
  S.dirDiff = (a, b) => { const d = Math.abs(a - b) % 6; return Math.min(d, 6 - d); };
  /* Straight line of hexes */
  S.line = (M, a, b) => {
    const n = S.dist(M, a, b), out = [a];
    const [ax, ay] = S.px(M, a, 1), [bx, by] = S.px(M, b, 1);
    for (let k = 1; k <= n; k++) {
      const i = S.fromPx(M, ax + ((bx - ax) * k) / n + 1e-4, ay + ((by - ay) * k) / n + 2e-4, 1);
      if (i >= 0 && i !== out[out.length - 1]) out.push(i);
    }
    return out;
  };

  /* Binary heap keyed by number */
  S.Heap = class {
    constructor() { this.k = []; this.v = []; }
    get size() { return this.k.length; }
    push(key, val) {
      const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
      while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
      k[i] = key; v[i] = val;
    }
    pop() {
      const k = this.k, v = this.v, rk = k[0], rv = v[0], lk = k.pop(), lv = v.pop(), n = k.length;
      if (n) {
        let i = 0;
        for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= lk) break; k[i] = k[c]; v[i] = v[c]; i = c; }
        k[i] = lk; v[i] = lv;
      }
      this.key = rk; return rv;
    }
  };
  S.fmt = (n) => Math.round(n).toLocaleString('en-IN');
  S.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  S.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
});
