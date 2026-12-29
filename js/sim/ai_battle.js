/* Tactical AI. Written as a generator so the screen can animate each step and tests can run it at full speed. */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;
  S.ai = {};
  const worth = (t) => S.clamp((U[t].g + 50) / 130, 0.5, 2.2);

  const threatAt = (g, s, i) => { let n = 0; for (let d = 0; d < 6; d++) { const j = g._M.nb[i * 6 + d], v = j >= 0 && g._at[j]; if (v && !v.rout && S.hostile(g, s, v.s)) n += U[v.t].c === 'cav' || U[v.t].c === 'ele' ? 1.3 : 1; } return n; };

  /* how well hex p closes a trap: is a friend of ours already on the far side of the enemy at ti? */
  const trap = (g, u, ti, p) => { const M = g._M, d = g._at[ti]; if (!d || d.rout || d.pin === g.turn * 100 + g.cur) return 0; const k = S.dirTo(M, ti, p); for (const e of [3, 2, 4]) { const j = M.nb[ti * 6 + ((k + e) % 6)], v = j >= 0 ? g._at[j] : null; if (v && v !== u && !v.rout && v.mor >= 20 && U[v.t].c !== 'sup' && S.friendly(g, u.s, v.s)) return e === 3 ? 9 : 6; } return 0; };

  /* Best attack for a unit over every hex it can reach */
  S.ai.bestAttack = (g, u, R, foes, o) => {
    const M = g._M, k = U[u.t], frail = k.c === 'art' || (k.rg > 1 && k.c !== 'cav'), W = S.WEATHER[S.wxAt(g, u.i)], rg = W.rg ? Math.min(W.rg, k.rg) : k.rg;
    let best = null;
    for (const ti of foes) {
      if (S.dist(M, u.i, ti) > u.mp * 1.3 + rg + 1) continue;
      if (!S.target(g, u.s, ti)) continue;
      const c = g._ca[ti], opts = [];
      for (const p of S.within(M, ti, rg)) {
        if (p === ti || !R.has(p) || !S.canStop(g, u, p)) continue; if (o.leash && S.dist(M, o.home, p) > o.leash) continue;
        if (k.c !== 'nav' && M.t[p] === T.sea) continue;
        const dd = S.dist(M, p, ti); let v = (S.TERRAIN[M.t[p]].def - 1) * 14 - threatAt(g, u.s, p) * (frail ? 9 : 2) - R.get(p)[0] * 0.4;
        if (rg > 1) v += dd * (frail ? 5 : 3); if (k.c !== 'nav' && !g._ca[p]) { if (M.riv[p] === 2) v -= S.ferryNear(g, u.s, p) ? 9 : 26; else if (M.riv[p] === 1 && !M.road[p]) v -= 6; } v += trap(g, u, ti, p); if (M.works[p] === 1) v += 6; if (p === u.i) v += 1.5 + u.dug * 2; if (g._ca[p] && S.friendly(g, u.s, g._ca[p].own)) v += 7;
        opts.push([v, p]);
      }
      opts.sort((a, b) => b[0] - a[0]);
      for (let q = 0; q < Math.min(3, opts.length); q++) {
        const p = opts[q][1], e = S.calc(g, u, ti, p); if (!e) continue; const d = e.d;
        let v = Math.min(e.tot, d.hp) * worth(d.garr ? 'spear' : d.t) * 1.05 + (e.mD + (e.pin ? e.pin.mD : 0)) * 0.3 - Math.min(e.dA, u.hp) * worth(u.t) * 0.85 - e.mA * 0.2 + opts[q][0] * 0.35;
        if (e.kill) v += 16; if (e.dA >= u.hp) v -= 25; if (e.wd) v += Math.min(e.wd, c.w) * 0.55; if (c) v += o.wantCity ? 7 : 3; if (d.garr) v += 3;
        if (d.gen) v += 3 + (g.sides[d.s].cic === d.gen ? 5 : 0); if (!d.garr && d.mor < 35) v += 5; if (e.flank) v += 3 * e.flank; if (d.rout) v -= 5;
        if (u.hp < k.hp * 0.3) v -= 9; if (o.pri && o.pri === ti) v += 8;
        if (!best || v > best.v) best = { v, p, ti, e };
      }
    }
    return best;
  };

  const doUnit = function* (g, u, foes, o) {
    for (let loop = 0; loop < 3; loop++) {
      if (u.dead || !S.canAttack(u) || g.over) return true;
      const R = S.reach(g, u), M = g._M;
      /* walk into an open town */
      if (U[u.t].c !== 'nav' && U[u.t].c !== 'sup' && !o.leash) {
        let cap = -1; for (const [i] of R) { const c = g._ca[i]; if (c && i !== u.i && !g._at[i] && c.gar <= 0 && S.hostile(g, u.s, c.own)) { cap = i; break; } }
        if (cap >= 0) { const ev = S.doMove(g, u, cap, R); if (ev) { yield ev; return true; } }
      }
      const b = S.ai.bestAttack(g, u, R, foes, o);
      /* talk first when the odds are good */
      const pc = S.canParley(g, u); if (pc && (!b || b.v < 25)) { const od = S.parleyOdds(g, u, pc); if (od.p >= 38) { yield S.doParley(g, u); return true; } }
      if (b && b.v > (o.agg === undefined ? 0 : o.agg)) {
        if (b.p !== u.i) { const ev = S.doMove(g, u, b.p, R); if (!ev) return true; yield ev; if (u.dead || g.over) return true; }
        const ev = S.doAttack(g, u, b.ti); if (!ev) return true; yield ev;
        if (u.dead || g.over) return true; if (!u.act) continue;
        if (S.skirmisher(u) && u.mp > 0 && !u.rout) {
          const R2 = S.reach(g, u); let bp = u.i, bv = -threatAt(g, u.s, u.i) * 5; for (const [i] of R2) { if (!S.canStop(g, u, i) || (g._ca[i] && !S.friendly(g, u.s, g._ca[i].own))) continue; const v = -threatAt(g, u.s, i) * 5 + (S.TERRAIN[M.t[i]].def - 1) * 6 - S.dist(M, i, u.i) * 0.2 - (M.riv[i] === 2 ? 6 : 0); if (v > bv + 0.5) { bv = v; bp = i; } }
          if (bp !== u.i) { const m = S.doMove(g, u, bp, R2); if (m) yield m; }
        }
        return true;
      }
      if (S.canMine(g, u) && U[u.t].c === 'inf') { yield S.doMine(g, u); return true; }
      return false;
    }
    return true;
  };

  /* Walk along a distance field */
  const march = function* (g, u, D, o) {
    if (u.dead || u.mp <= 0 || g.over) return; const M = g._M, R = S.reach(g, u); let bp = u.i, bv = D[u.i] - (o.stay || 0);
    const frail = U[u.t].c === 'art' || U[u.t].c === 'sup' || U[u.t].rg > 1;
    for (const [i] of R) {
      if (i === u.i || !S.canStop(g, u, i)) continue; const c = g._ca[i]; if (o.noCity && c) continue;
      let v = D[i]; if (v > 1e8) continue; v += threatAt(g, u.s, i) * (frail ? 4 : 0.4) + (U[u.t].c === 'nav' || c ? 0 : M.riv[i] === 2 ? 2 : M.riv[i] === 1 && !M.road[i] ? 0.4 : 0) - (S.TERRAIN[M.t[i]].def - 1) * 1.2 - (M.works[i] === 1 ? 0.5 : 0);
      if (o.minD !== undefined && D[i] < o.minD) v += (o.minD - D[i]) * 2.5;
      if (v < bv - 0.05) { bv = v; bp = i; }
    }
    if (bp !== u.i) { const ev = S.doMove(g, u, bp, R); if (ev) yield ev; }
  };
  S.ai.march = march;

  /* plan(u) -> {st:'attack'|'defend'|'hold'|'fallback', D, home, leash, agg, wantCity, minD} */
  S.ai.run = function* (g, s, plan) {
    const mine = g.units.filter((u) => u.s === s && !u.dead), foesList = () => { const o = []; for (const v of g.units) if (S.hostile(g, s, v.s)) o.push(v.i); for (const c of g.cities) if (c.gar > 0 && !g._at[c.i] && S.hostile(g, s, c.own)) o.push(c.i); return o; };
    const rank = (u) => { const k = U[u.t]; return (k.c === 'art' ? 0 : k.rg > 1 ? 1 : k.c === 'nav' ? 1.5 : k.gun ? 2 : k.c === 'ele' ? 3 : k.c === 'inf' ? 4 : 5) - u.hp / 1000; };
    let foes = foesList(); const later = [];
    for (const u of S.by(mine, rank)) {
      if (g.over) return; if (u.dead) continue; if (u.rout) { later.push(u); continue; } if (U[u.t].c === 'sup') { later.push(u); continue; }
      const p = plan(u); if (p.st === 'fallback') { later.push(u); continue; }
      const n0 = g.units.length; const acted = yield* doUnit(g, u, foes, p); if (g.units.length !== n0 || acted) foes = foesList();
      if (!acted && !u.dead) later.push(u);
    }
    const withD = later.filter((u) => !u.dead).map((u) => { const p = plan(u); return [p.D ? p.D[u.i] : 0, u, p]; }).sort((a, b) => a[0] - b[0]);
    for (const [, u, p] of withD) {
      if (g.over) return; if (u.dead) continue;
      if (u.rout) { const M = g._M, R = S.reach(g, u); let bp = u.i, bv = -1e9; for (const [i] of R) { if (!S.canStop(g, u, i)) continue; let near = 9; for (const f of foes) near = Math.min(near, S.dist(M, f, i)); const v = near * 3 + (g._ca[i] && S.friendly(g, u.s, g._ca[i].own) ? 8 : 0) - (M.riv[i] === 2 ? 2 : 0); if (v > bv) { bv = v; bp = i; } } if (bp !== u.i) { const ev = S.doMove(g, u, bp, R); if (ev) yield ev; } continue; }
      if (p.st === 'hold' && u.i === (p.home === undefined ? u.i : p.home)) { S.digIn(g, u); continue; }
      const x = u.i; if (p.D) yield* march(g, u, p.D, p);
      if (!u.dead && u.i === x && !u.act) { if (!u.mv) S.digIn(g, u); }
      else if (!u.dead && !u.act && S.canAttack(u) && u.mp >= 0) { /* arrived next to something worth hitting? */ const R = new Map([[u.i, [0, -1]]]), b = S.ai.bestAttack(g, u, R, foes, p); if (b && b.v > (p.agg || 0) + 2) { const ev = S.doAttack(g, u, b.ti); if (ev) { yield ev; foes = foesList(); } } }
    }
  };

  /* Whole side in a campaign battle */
  S.ai.battleSide = function* (g) {
    const s = g.cur, sd = g.sides[s], M = g._M; if (sd.passive || sd.team < 0) return;
    const b = S.BATTLE[g.id], mode = sd.ai, cache = {}, foeU = g.units.filter((v) => S.hostile(g, s, v.s)), foeC = g.cities.filter((c) => S.hostile(g, s, c.own)), ownC = g.cities.filter((c) => S.friendly(g, s, c.own));
    const key = b.lose.concat(b.win).filter((c) => c.ids).reduce((a, c) => a.concat(c.ids), []);
    const nearW = (i) => S.within(M, i, 2).some((j) => M.riv[j] === 2 || M.t[j] === T.sea);
    const fieldFor = (cls) => {
      if (cache[cls]) return cache[cls]; let goals;
      if (cls === 'nav') { goals = foeU.filter((v) => U[v.t].c === 'nav').map((v) => v.i); if (!goals.length) goals = foeU.filter((v) => nearW(v.i)).map((v) => v.i).concat(foeC.filter((c) => nearW(c.i)).map((c) => c.i)); }
      else if (mode === 'take') { goals = foeC.filter((c) => key.includes(c.id)).map((c) => c.i); if (!goals.length) goals = foeC.map((c) => c.i); }
      if (!goals || !goals.length) goals = foeU.filter((v) => cls === 'nav' || U[v.t].c !== 'nav').map((v) => v.i).concat(foeC.map((c) => c.i));
      return (cache[cls] = goals.length ? S.field(g, s, goals, cls) : null);
    };
    const homeField = (i, cls) => cache['h' + i + cls] || (cache['h' + i + cls] = S.field(g, s, [i], cls, 60));
    /* keep the line together: nobody runs far ahead of the main body */
    const land = g.units.filter((u) => u.s === s && U[u.t].c !== 'nav' && U[u.t].c !== 'sup' && !u.rout);
    const Dm = land.length ? fieldFor('inf') : null, ds = Dm ? land.map((u) => Dm[u.i]).filter((v) => v < 1e8).sort((a, c) => a - c) : [], med = ds.length ? ds[ds.length >> 1] : 0;
    yield* S.ai.run(g, s, (u) => {
      const cls = U[u.t].c; if (u.home === undefined) u.home = u.i;
      const near = foeU.some((v) => !v.dead && S.dist(M, v.i, u.i) <= 4);
      if (cls === 'sup') { const c = S.best(ownC, (q) => -S.dist(M, q.i, u.i)); return { st: 'fallback', D: c ? homeField(c.i, cls) : null, noCity: true }; }
      const weak = (u.hp < U[u.t].hp * 0.24 || u.mor < 24) && ownC.length && S.rnd(g) < 0.6;
      if (weak) { const c = S.best(ownC, (q) => -S.dist(M, q.i, u.i)); if (S.dist(M, c.i, u.i) > 1) return { st: 'fallback', D: homeField(c.i, cls) }; }
      const esc = b.win.find((c) => c.c === 'reach' && c.g === u.gen && u.gen); if (esc && sd.human) return { st: 'attack', D: homeField(S.city(g, esc.ids[0]).i, cls), agg: 9 };
      if (mode === 'hold') return { st: 'hold', home: u.home, leash: 1, agg: 1, D: homeField(u.home, cls) };
      if (mode === 'defend') { const inC = g._ca[u.i] && S.friendly(g, s, g._ca[u.i].own); return { st: near ? 'defend' : 'hold', home: u.home, leash: inC ? 0.5 : 3, agg: inC ? -2 : 1, D: homeField(u.home, cls) }; }
      const chief = u.gen && u.gen === sd.cic && land.length > 5;
      return { st: 'attack', D: fieldFor(cls), agg: chief ? 5 : -2, wantCity: mode === 'take', minD: chief ? med + 1 : near ? undefined : Math.max(1, med - (cls === 'cav' ? 5 : 3)) };
    });
  };
  /* Run any side to the end of its turn without drawing */
  S.ai.drain = (gen) => { let n = 0; for (const ev of gen) { if (ev) n++; if (n > 4000) throw new Error('AI did not finish'); } return n; };
  S.ai.sideTurn = (g) => (g.mode === 'battle' ? S.ai.battleSide(g) : S.ai.conquestSide(g));
})();
