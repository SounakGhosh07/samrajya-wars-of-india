/* Fights seen from close by: where the camera stands, how men pair off, and how it all returns to the map */
(function () {
  'use strict';
  const S = window.SAM, U = S.UNITS, HS = S.HS, LV = S.WATER, PI = Math.PI, P3 = S.View3D.prototype, rnd = Math.random, sgn = () => rnd() - 0.5, wrap = (a) => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };

  /* ---- camera ---- */
  /* glide the camera anywhere, free of the limits of the map view. A later move takes over from an earlier one. */
  P3.shot = function (to, ms) {
    const c = this.cam, f = { x: c.x, y: c.y, z: c.z, a: wrap(c.a || 0), h: c.h || 0, n: this.cin || 0 }, tk = (this.ftk = (this.ftk || 0) + 1), da = wrap((to.a || 0) - f.a);
    return this.tween(ms, (k) => { if (tk !== this.ftk) return; const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; c.x = f.x + (to.x - f.x) * e; c.y = f.y + (to.y - f.y) * e; c.z = Math.exp(Math.log(f.z) + Math.log(to.z / f.z) * e); c.a = f.a + da * e; c.h = f.h + ((to.h || 0) - f.h) * e; this.cin = f.n + ((to.n || 0) - f.n) * e; this.dirty(); });
  };
  /* does this fight deserve a close look? */
  P3.cineOn = function (ev, snap) {
    const c = S.cfg && S.cfg.cine, a = snap[ev.a], d = ev.d ? snap[ev.d] : null; if (!c || c === 'off' || this.calm || this.demo || this.q < 1 || this.speed > 2.7 || !a || (!d && ev.ranged && U[ev.at].c === 'nav')) return false; if (c === 'all') return true;
    const big = (ev.dead || []).length || (ev.rout || []).length || (ev.gens || []).length || ev.panic || ev.fellOpen || ev.pin || ev.flank === 2 || (d && a.gen && d.gen); return a.s === this.me || (ev.ds === this.me && !!big);
  };
  /* choose the side with the clearest view: few hills, towns or other troops in the way, and not too far to turn */
  P3.stance = function (x, z, ux, uz, back, dist, keep) {
    let best = null, bv = 1e9; const g = this.g, M = g._M, h0 = this.land.height(x, z); for (const s of [1, -1]) {
      let ex = -uz * s * (1 - back) - ux * back, ez = ux * s * (1 - back) - uz * back; const l = Math.hypot(ex, ez) || 1; ex /= l; ez /= l; const a = Math.atan2(ex, ez); let c = Math.abs(wrap(a - (keep === undefined ? this.turn || 0 : keep))) * (keep === undefined ? 1.0 : 3) + (ex * 0.95 - ez * 0.31) * 0.7;
      for (let t = 0.15; t <= 1; t += 0.12) c += Math.max(0, this.land.height(x + ex * dist * t, z + ez * dist * t) - h0 - 4 - 16 * t) * 0.35;
      const by = (X, Z, r) => { const px = X - x, pz = Z - z, t = px * ex + pz * ez; return t > 14 && t < dist && Math.abs(px * ez - pz * ex) < r; }; for (const q of this.sq.values()) if (!q.fight && by(q.x, q.z, 24)) c += 0.5; for (const k of g.cities) { const p = S.px(M, k.i, HS); if (by(p[0], p[1], 34)) c += 1.6; }
      if (c < bv) { bv = c; best = a; }
    } return best;
  };
  const spot = (v, x, z, w, a, n) => { const s = S.clamp(v.vw / (v.vw < 720 ? w * 0.8 : w), 2.4, 10.5); return { x, y: z, z: s, a, h: Math.max(LV, v.land.height(x, z)) + (v.vw < 720 ? 4 : 0), n: n === undefined ? 0.84 : n }; }, away = (v, z) => (v.vh / (2 * z * Math.tan(S.FOV / 2)));
  P3.cineIn = async function (ev, qa, T, ux, uz, L) {
    const c = this.cam, back = this.cinHome || { x: c.x, y: c.y, z: c.z, a: this.turn || 0, h: 0, n: 0 }; this.cinHome = back; this.cinOn = true; document.body.classList.add('cine'); const far = ev.ranged && L > 118, k = U[ev.at], big = k.c === 'ele' || k.c === 'nav' || k.c === 'art' || k.mot, w = (k.c === 'foot' || !k.c ? 118 : 138) + (big ? 26 : 0), o = { far };
    if (far) { const x = qa.x + ux * 8, z = qa.z + uz * 8, zz = S.clamp(this.vw / w, 2.4, 10.5), a = this.stance(x, z, ux, uz, 0.62, away(this, zz)); o.a = a; o.next = () => { const x2 = T[0] - ux * 6, z2 = T[1] - uz * 6; return this.shot(spot(this, x2, z2, w + 16, this.stance(x2, z2, ux, uz, 0.5, away(this, zz), a)), Math.min(620, 260 + L * 1.1)); }; await this.shot(spot(this, x, z, w, a), 430); }
    else { const p = ev.pin, f = p ? 0.92 : ev.ranged ? 0.5 : 0.62, x = qa.x + (T[0] - qa.x) * f, z = qa.z + (T[1] - qa.z) * f, W = p ? (p.ranged || ev.ranged ? 2 * L + 56 : w + 40) : ev.ranged ? L + 84 : w, zz = S.clamp(this.vw / W, 2.4, 10.5); await this.shot(spot(this, x, z, W, this.stance(x, z, ux, uz, ev.ranged ? 0.4 : 0.3, away(this, zz))), 430); }
    this.pan = (rnd() < 0.5 ? -1 : 1) * 0.05; return o;
  };
  P3.cineOut = function (now) {
    this.cinOn = false; this.pan = 0; document.body.classList.remove('cine'); if (this.hurried) { this.speed = this.hurried; this.hurried = 0; } const b = this.cinHome; if (!b) return; if (now || this.speed > 6) { this.cinHome = null; this.ftk = (this.ftk || 0) + 1; this.cin = 0; if (!now) Object.assign(this.cam, { x: b.x, y: b.y, z: b.z }); this.cam.a = this.turn || 0; this.cam.h = 0; this.clampCam(); this.dirty(); return; }
    const tk = (this.ftk || 0) + 1; this.shot(b, 460).then(() => { if (this.ftk === tk) { this.cinHome = null; this.cam.a = this.turn || 0; this.cam.h = 0; this.cin = 0; this.clampCam(); this.dirty(); } });
  };
  /* a tap or a key hurries the scene */
  const hurry = (e) => { const v = S.game && S.game.view; if (!v || !v.cinOn || (e.type === 'keydown' && !['Escape', ' ', 'Enter'].includes(e.key))) return; e.stopPropagation(); e.preventDefault(); if (!v.hurried) { v.hurried = v.speed; v.speed = 14; } };
  addEventListener('pointerdown', hurry, true); addEventListener('keydown', hurry, true);

  /* ---- men against men ---- */
  const HALF = { foot: 2.2, horse: 6.4, camel: 6.6, ele: 9.5, chariot: 8, gun: 6, ox: 5, boat: 14 }, half = (m) => HALF[m.rig.split('_')[0]] || 6;
  P3.pairUp = function (qa, qd, ux, uz, ring) {
    const ahead = (m) => m.x * ux + m.z * uz, A = qa.men.slice().sort((a, b) => ahead(b) - ahead(a)), B = qd.men.slice(), n = new Map(), duo = []; for (const b of B) { b.q = qd; b.foe = null; }
    for (const a of A) {
      let b = null, bv = 80; for (const x of B) { const d = Math.hypot(a.x - x.x, a.z - x.z) + (n.get(x) || 0) * 13; if (d < bv) { bv = d; b = x; } } a.q = qa; a.foe = b; if (!b) continue; const c = n.get(b) || 0; n.set(b, c + 1); let dx = b.x - a.x + ux * 14, dz = b.z - a.z + uz * 14; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const gap = half(a) + half(b) + 1.4;
      if (!c) { const still = !['foot', 'horse', 'camel'].includes(b.rig.split('_')[0]), k = still ? 0 : 0.42, x = b.x + (a.x - b.x) * k, z = b.z + (a.z - b.z) * k; b.foe = a; b.dir = [dx, dz]; b.at2 = [x, z]; duo.push([b, a, dx, dz, gap]); } else { const r = (c % 2 ? 1 : -1) * (0.75 + 0.45 * (c >> 1)), cs = Math.cos(r), sn = Math.sin(r); a.off = [cs, sn, gap]; }
    }
    /* a garrison comes out to fight at the foot of its walls, so nobody walks through stone */
    const front = () => { if (ring) for (const d of duo) { const p = d[0].at2, X = p[0] - ring.x, Z = p[1] - ring.z, w = S.clamp(Z * ux - X * uz, -ring.r * 0.86, ring.r * 0.86), t = Math.max(-X * ux - Z * uz, Math.sqrt(ring.r * ring.r - w * w)), nx = -ux * t - uz * w, nz = -uz * t + ux * w, l = Math.hypot(nx, nz); p[0] = ring.x + nx; p[1] = ring.z + nz; d[2] = -nx / l; d[3] = -nz / l; d[0].dir = [d[2], d[3]]; } }; front();
    for (let k = 0; k < 7; k++, front()) for (let i = 0; i < duo.length; i++) for (let j = i + 1; j < duo.length; j++) { const p = duo[i][0].at2, q = duo[j][0].at2, r = Math.max(duo[i][4], duo[j][4]) * 0.62 + 4, dx = q[0] - p[0], dz = q[1] - p[1], d = Math.hypot(dx, dz) || 0.1; if (d < r) { const e = ((r - d) / d) * 0.5; p[0] -= dx * e; p[1] -= dz * e; q[0] += dx * e; q[1] += dz * e; } }
    for (const [b, a, dx, dz, gap] of duo) { a.at2 = [b.at2[0] - dx * gap, b.at2[1] - dz * gap]; b.look = Math.atan2(-dx, -dz); a.look = Math.atan2(dx, dz); }
    for (const a of A) if (a.off && a.foe && a.foe.at2) { const o = a.off, p = a.foe.at2, D = a.foe.dir, x = D[0] * o[0] - D[1] * o[1], z = D[1] * o[0] + D[0] * o[1]; a.at2 = [p[0] - x * o[2], p[1] - z * o[2]]; a.look = Math.atan2(x, z); a.off = null; }
    for (const m of A.concat(B)) if (m.at2) m.rush = true;
  };
  /* the friend on the far side takes the defenders from behind; every other man there turns round to meet it */
  P3.pairRear = function (q, qd, ux, uz) {
    const n = new Map(); let c = 0; for (const a of q.men) { a.q = q; let b = null, bv = 1e9; for (const x of qd.men) { if (x.gone) continue; const p = x.at2 || [x.x, x.z], d = Math.hypot(a.x - p[0], a.z - p[1]) + (n.get(x) || 0) * 26; if (d < bv) { bv = d; b = x; } } if (!b) continue; const k = n.get(b) || 0; n.set(b, k + 1); const r = k ? (k % 2 ? 1 : -1) * (0.55 + 0.4 * (k >> 1)) : 0, cs = Math.cos(r), sn = Math.sin(r), x = ux * cs - uz * sn, z = uz * cs + ux * sn, p = b.at2 || [b.x, b.z], gap = half(a) + half(b) + 1.6; b.q = qd; a.foe = b; a.at2 = [p[0] - x * gap, p[1] - z * gap]; a.look = Math.atan2(x, z); a.rush = true; if (!k && c++ % 2 === 0) { b.foe = a; b.look = Math.atan2(-x, -z); if (!b.at2) b.at2 = [b.x, b.z]; } }
  };
  P3.bout = function (m, F) {
    const foe = m.foe; if (!foe || foe.gone || F.over || m.gone) return; this.act(m, 'strike', { rate: 1 + rnd() * 0.45, delay: rnd() * F.lag, at: 0.42, on: () => {
      if (F.over || foe.gone) return; const y = Math.max(LV, this.land.height(m.x, m.z)); if (rnd() < 0.55 && this.speed < 7) this.sparks((m.x + foe.x) / 2, y + 8 + rnd() * 3, (m.z + foe.z) / 2, 2); if (rnd() < 0.3) this.dust((m.x + foe.x) / 2, (m.z + foe.z) / 2, 1, 0.6); if (foe.doom) { foe.gone = true; this.kill(foe.q, foe, 0); } else if (foe.clip !== 'strike' && foe.clip !== 'hit') this.act(foe, 'hit', { rate: 1.1, end: () => this.bout(foe, F) }); }, end: () => { if (foe.gone && !F.over) { const L = foe.q.men.filter((x) => !x.gone && Math.hypot(x.x - m.x, x.z - m.z) < 26); m.foe = L[(rnd() * L.length) | 0] || null; if (m.foe) m.look = Math.atan2(m.foe.x - m.x, m.foe.z - m.z); } this.bout(m, F); } });
  };
  /* choose who will fall; each one drops when his opponent's blow lands */
  P3.doom = function (q, u, hp, all) { if (!q) return; const n = all ? 0 : Math.max(1, Math.min(q.spec.f.length, Math.ceil((q.spec.f.length * hp) / U[q.t].hp - 0.02))); let k = q.men.filter((m) => !m.doom).length - n; const L = q.men.slice().sort((a, b) => (b.foe ? 1 : 0) - (a.foe ? 1 : 0) + sgn() * 0.8); for (const m of L) { if (k-- <= 0) break; m.doom = true; } };
  P3.partMen = function (q) { if (q) for (const m of q.men) { m.at2 = m.foe = m.go = m.dir = m.off = null; m.look = undefined; m.rush = m.doom = false; } };
})();
