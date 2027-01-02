/* Conquest AI: diplomacy, recruiting, choosing targets and moving armies */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;

  /* What should side s raise at city c? Balanced by what the army lacks. */
  S.ai.pickTroop = (g, s, c, free) => {
    const R = S.roster(g.sides[s].f, g.year), us = g.units.filter((u) => u.s === s), n = us.length + 1, cnt = {}; us.forEach((u) => (cnt[U[u.t].c] = (cnt[U[u.t].c] || 0) + 1));
    const want = { inf: 0.52, cav: 0.26, ele: 0.07, art: 0.13, nav: S.waterAt(g, c) ? ((R.rboat && R.rboat.q === 3) || (R.galley && R.galley.q === 3) ? 0.14 : 0.05) : 0, sup: 0.03 }; let b = null, bv = 0;
    for (const t in R) {
      if (S.placeOf(c, t, g.year).no) continue; if (t === 'levy' && S.rnd(g) < 0.55) continue; if (t === 'train' && (n < 9 || free)) continue; if ((t === 'india' || t === 'cruiser') && (!c.port || S.rnd(g) < 0.6)) continue; if (t === 'euro' && !c.port && g.year < 1850) continue; if ((t === 'tank' || t === 'acar') && c.size < 2) continue; if (U[t].c === 'nav' && !S.waterAt(g, c)) continue;
      const k = U[t], co = S.cost(g, s, t, c); if (!free && S.canRecruit(g, s, c, t)) continue; const pw = (Math.max(k.m, k.r * 1.1) + k.d) * S.QUALITY[R[t].q].x;
      const v = (Math.max(0.05, want[k.c] - (cnt[k.c] || 0) / n) + 0.05) * Math.pow(pw, 1.25) / Math.pow(co.gold + 25, free ? 0.3 : 0.72) * (0.6 + S.rnd(g) * 0.8); if (v > bv) { bv = v; b = t; }
    }
    return b;
  };

  S.ai.diplomacy = (g, s) => {
    const sd = g.sides[s], P = S.PERS[sd.pers], my = S.strength(g, s), wars = S.warsOf(g, s), oth = S.others(g, s); if (!oth.length) return;
    /* peace */
    for (const k of wars) {
      if (sd.lord !== null && sd.lord !== k) continue; if (g.sides[k].lord !== null && g.sides[k].lord !== s) continue; if (!S.chance(g, 0.4)) continue;
      const mine = S.dipEval(g, k, s, 'peace').v; if (mine <= 0) continue; const ws = S.warScore(g, s, k); let o = {};
      if (ws > 22) { const t = S.best(S.citiesOf(g, k).filter((c) => S.border(g, s, k) && c.sg), (c) => c.size); if (t) o.take = [t.id]; else o.gold = -Math.round(Math.min(150, Math.max(0, g.sides[k].gold) * 0.5)); } else if (ws < -18) o.gold = Math.round(Math.max(0, Math.min(sd.gold * 0.6, 160)));
      /* nothing left to fight with: everything for the lives of the family */
      if ((ws < -20 || S.citiesOf(g, s).some((c) => c.sg)) && S.citiesOf(g, s).length <= 2 && S.dipEval(g, k, s, 'annex').v > -15) { S.propose(g, s, k, 'yield'); if (!sd.alive) return; continue; }
      if (ws < -45 && S.strength(g, k) > my * 2.2 && S.citiesOf(g, s).length <= 5) { S.propose(g, s, k, 'submit'); continue; } if (!S.dipEval(g, s, k, 'peace', o).v && !g.sides[k].human) continue; S.propose(g, s, k, 'peace', o);
    }
    if (!S.chance(g, 0.5)) return;
    /* a vassal's patience */
    if (sd.lord !== null) { const L = sd.lord, op = S.opinion(g, s, L).v; if (my > S.strength(g, L) * 0.55 && (op < -8 || S.warsOf(g, L).length > 1) && S.chance(g, 0.06 * P.war)) S.freeVassal(g, s, true); return; }
    /* friends */
    if (S.chance(g, 0.45)) {
      const big = S.best(oth, (k) => g._share[k]), fear = g._share[big] > 0.24 && g._share[big] > g._share[s] && S.rel(g, s, big).st !== 'ally';
      const f = S.best(oth.filter((k) => ['peace', 'nap'].includes(S.rel(g, s, k).st) && g.sides[k].lord === null && k !== big), (k) => S.opinion(g, s, k).v + (fear && S.border(g, k, big) ? 25 : 0) + S.rnd(g) * 20);
      if (f !== null) { const op = S.opinion(g, s, f).v; const nAl = oth.filter((k) => S.rel(g, s, k).st === 'ally' && g.sides[k].lord !== s).length; if (nAl < 2 && (op > 26 || (fear && op > 4)) && S.dipEval(g, f, s, 'ally').v > -6) S.propose(g, s, f, 'ally'); else if (S.rel(g, s, f).st === 'peace' && op > 2 && S.chance(g, 0.4)) S.propose(g, s, f, 'nap'); }
      if (f !== null && S.canMarry(g, s, f) && S.opinion(g, s, f).v > 8 && S.chance(g, 0.12)) S.propose(g, s, f, 'marry', { from: S.brideFrom(g, s, f) });
      /* coalition against a runaway power */
      if (fear && g._share[big] > 0.3 && !S.hostile(g, s, big) && S.border(g, s, big) && wars.length === 0) { const pals = oth.filter((k) => k !== big && S.rel(g, k, s).st === 'ally'); if (my + S.sum(pals, (k) => S.strength(g, k)) + S.sum(S.warsOf(g, big), (k) => S.strength(g, k)) > S.strength(g, big) * 0.8) { S.log(g, sd.n + ' calls for a league against ' + g.sides[big].n + '.', s, 'event'); S.declareWar(g, s, big); for (const k of pals) if (!g.sides[k].human) S.propose(g, s, k, 'join', { x: big }); return; } }
    }
    /* war */
    if (g.turn < 5 || wars.length >= (sd.pers === 'expansionist' ? 2 : 1) || sd.wear > 28 || sd.unpaid) { if (wars.length && S.chance(g, 0.25)) { const x = S.best(wars, (k) => S.strength(g, k)), h = S.best(oth.filter((k) => !S.hostile(g, s, k) && k !== x && g.sides[k].lord === null && S.border(g, k, x)), (k) => S.opinion(g, k, s).v); if (h !== null) S.propose(g, s, h, 'join', { x, gold: sd.gold > 200 ? 60 : 0 }); } return; }
    if (!wars.length) sd.idle = (sd.idle || 0) + 1; else sd.idle = 0; const restless = Math.min(22, sd.idle * 0.9) + Math.min(14, sd.gold / 90);
    let best = null, bv = 0;
    for (const k of oth) {
      if (!S.border(g, s, k)) continue; const r = S.rel(g, s, k); if (r.st === 'ally' || g.sides[k].lord === s || g.sides[k].lord !== null && S.rel(g, s, g.sides[k].lord).st === 'ally') continue;
      let foe = S.strength(g, k); for (const j of S.others(g, k)) if (j !== s && (S.rel(g, j, k).st === 'ally')) foe += S.strength(g, j) * 0.55; const busy = S.sum(S.warsOf(g, k), (j) => S.strength(g, j)) * 0.45, ratio = (my * (S.season(g.month) === 'monsoon' ? 0.75 : 1) + busy) / (foe + 0.5);
      let v = (ratio - 1.15) * 30 * P.war - S.opinion(g, s, k).v * 0.35 * P.war - 8 + restless * P.war; if (r.st === 'nap') v -= 45 * P.trust; if ((r.kins || []).length) v -= 16; if (r.thr && r.thr.by === k && g.turn - r.thr.t < 8) v += r.thr.v > 20 ? -8 : 8; if (g.sides[k].human) v += [-8, 0, 6][g.opts.diff]; if (v > bv) { bv = v; best = k; }
    }
    if (best !== null && S.chance(g, S.clamp(bv / 160, 0.02, 0.35))) { const ratio = my / (S.strength(g, best) + 0.5); if (ratio > 3.2 && !g.sides[best].human && S.dipEval(g, s, best, 'vassal').v > 0) S.propose(g, s, best, 'vassal'); else S.declareWar(g, s, best); }
    else if (wars.length && sd.gold > 350 && S.chance(g, 0.3)) S.ai.plot(g, s, wars);
  };
  S.ai.plot = (g, s, wars) => {
    const o = []; for (const c of g.cities) if (wars.includes(c.own) && S.neighbors(g._M, c.i).some((i) => g._at[i] && g._at[i].s === s)) o.push(['gate', c.id]);
    for (const k of wars) for (const id of S.gensForSide(g, k)) if (S.GEN[id].loy < 45 && !['dead', 'captive'].includes(S.genState(g, id))) o.push(['defect', id]); if (!o.length) return; const q = S.pick(g, o), p = S.plotOdds(g, s, q[0], q[1]); if (p.p > 22 && p.cost < g.sides[s].gold * 0.7) S.doPlot(g, s, q[0], q[1]);
  };

  S.ai.spend = (g, s) => {
    const sd = g.sides[s], cs = S.citiesOf(g, s); if (!cs.length) return; const n = S.unitsOf(g, s).length, wars = S.warsOf(g, s).length, b = S.budget(g, s), cap = S.sum(cs, (c) => c.size) * 0.75 + 5; let guard = 0;
    const reserve = b.net < 0 ? 160 : wars ? 30 : 110, hot = (c) => { let v = c.size + S.rnd(g) * 2; for (const u of g.units) if (S.hostile(g, s, u.s) && g.sides[u.s].f !== 'local' && S.dist(g._M, u.i, c.i) < 9) v += 2; return v; };
    const order = S.by(cs, (c) => -hot(c)); let made = 0;
    while (sd.gold > reserve + 60 && n + made < cap && b.net - made * 5 > (wars ? -22 : -2) - sd.gold * 0.05 && guard++ < 12) { const c = order[guard % order.length]; const t = S.ai.pickTroop(g, s, c); if (!t) continue; const co = S.cost(g, s, t, c); if (sd.gold - co.gold < reserve * 0.5) continue; if (S.recruit(g, s, c, t)) made++; }
    if (sd.gold > 420) { const c = S.best(cs.filter((q) => q.wm < 120 && q.size >= 2 && !S.canFortify(g, s, q)), (q) => q.size + (q.id === sd.cap ? 3 : 0)); if (c) S.fortify(g, s, c); }
  };

  S.ai.conquestSide = function* (g) {
    const s = g.cur, sd = g.sides[s], M = g._M;
    if (sd.f === 'local') { yield* S.ai.run(g, s, (u) => ({ st: 'hold', home: u.i, leash: 0.5, agg: 6 })); return; }
    if (!g._str) S.refresh(g); if (!sd.human) S.ai.diplomacy(g, s); if (g.over) return; S.ai.spend(g, s); S.fillGeneralsFor(g, s);
    const mine = S.unitsOf(g, s), cs = S.citiesOf(g, s); if (!cs.length || !mine.length) return; const L = g.sides.length - 1, wars = S.warsOf(g, s);
    const land = mine.filter((u) => U[u.t].c !== 'nav' && U[u.t].c !== 'sup'), foes = g.units.filter((v) => wars.includes(v.s));
    const need = [], D0 = S.field(g, s, cs.map((c) => c.i), 'inf', 17);
    /* endangered towns: our own first, then those of allies and lord */
    for (const c of g.cities) { if (!S.friendly(g, s, c.own) || !S.mayEnter(g, s, c.i)) continue; const own = c.own === s; if (!own && D0[c.i] > 8) continue; let th = 0; for (const v of foes) { const d = S.dist(M, v.i, c.i); if (d <= 5) th += S.power(v) * (d <= 2 ? 1 : 0.6); } if (th > 0) need.push({ i: c.i, v: (own ? 20 : 7) + c.size * 6 + (c.id === sd.cap ? 14 : 0), p: th * 1.15, def: true, d: 0 }); }
    /* places worth taking */
    for (const c of g.cities) {
      if (!S.hostile(g, s, c.own) || D0[c.i] > 16) continue; const loc = c.own === L; if (loc && wars.length && c.size < 3) continue; let df = (c.gar / 45) * (1 + (c.wm / 40) * 0.35); for (const v of g.units) if (S.friendly(g, c.own, v.s) && S.dist(M, v.i, c.i) <= 2) df += S.power(v);
      need.push({ i: c.i, v: (loc ? 9 : 13) + c.size * 5 + (c.orig === s ? 12 : 0) + (S.season(g.month) === 'monsoon' && M.delta[c.i] && !S.isDelta(sd.f) ? -14 : 0) - D0[c.i] * 1.1 - df * 1.6, p: df * 1.5 + 1.6, d: D0[c.i], def: false, c });
    }
    need.sort((a, b) => b.v - a.v); const free = new Set(land.filter((u) => !u.rout)), goal = {}; let tot = S.sum(land, S.power), attacks = 0; const maxA = 1 + Math.floor(land.length / 7);
    for (const q of need) {
      if (!free.size) break; if (!q.def && (q.p > tot * 1.15 || attacks >= maxA || q.v < 0)) continue; let have = 0; const lim = q.def ? 11 : 26;
      const c = [...free].map((u) => [S.dist(M, u.i, q.i) - (u.goal === q.i ? 5 : 0), u]).filter((x) => x[0] <= lim).sort((a, b) => a[0] - b[0]); const pick = [];
      for (const [, u] of c) { if (have >= q.p) break; pick.push(u); have += S.power(u); } if (!q.def && have < q.p * 0.8) continue; if (q.def && have < q.p * 0.3 && !g._ca[q.i]) continue; for (const u of pick) { free.delete(u); goal[u.id] = q; } if (!q.def) attacks++;
    }
    /* the rest strengthen the main effort or watch the border */
    const main = need.find((q) => !q.def && Object.values(goal).includes(q)), rim = cs.filter((c) => { const p = g.cities.indexOf(c); return Object.keys(M.provAdj[p] || {}).some((q) => { const o = g.cities[q].own; return o !== s && !S.friendly(g, s, o); }); });
    for (const u of free) { if (main && S.dist(M, u.i, main.i) < 24) goal[u.id] = main; else { const c = S.best(rim.length ? rim : cs, (q) => -S.dist(M, q.i, u.i) - S.hash(u.id, q.i, 2) * 3 + q.size); goal[u.id] = { i: c.i, def: true, watch: true }; } }
    const fc = {}, field = (i, cls) => fc[i + cls] || (fc[i + cls] = S.field(g, s, [i], cls, 60)), med = {};
    for (const u of land) { const q = goal[u.id]; if (!q) continue; u.goal = q.i; if (!q.def) (med[q.i] = med[q.i] || []).push(field(q.i, 'inf')[u.i]); } for (const k in med) { const a = med[k].filter((v) => v < 1e8).sort((x, y) => x - y); med[k] = a.length ? a[a.length >> 1] : 0; }
    yield* S.ai.run(g, s, (u) => {
      const cls = U[u.t].c;
      if (cls === 'nav') { if (u.navT !== g.turn) { u.navT = g.turn; const t = S.best(foes.filter((v) => U[v.t].c === 'nav' || S.neighbors(M, v.i).some((j) => M.riv[j] === 2)), (v) => -S.dist(M, v.i, u.i)); u.goal = t && S.dist(M, t.i, u.i) < 12 ? t.i : -1; } const D = u.goal >= 0 ? field(u.goal, 'nav') : null; return { st: D ? 'attack' : 'hold', home: u.i, D, agg: 2, leash: D ? 0 : 4 }; }
      if (cls === 'sup') { const f = S.best(land.filter((v) => !v.dead && goal[v.id] && !goal[v.id].def), (v) => -S.dist(M, v.i, u.i)), i = f ? f.i : S.best(cs, (c) => -S.dist(M, c.i, u.i)).i; return { st: 'fallback', D: u.load <= 2 ? field(S.best(cs, (c) => -S.dist(M, c.i, u.i)).i, cls) : field(i, cls) }; }
      if ((u.hp < U[u.t].hp * 0.34 || u.mor < 26 || (u.ns > 1 && u.hp < U[u.t].hp * 0.7)) && S.citiesOf(g, s).length) { const c = S.best(S.citiesOf(g, s), (q) => -S.dist(M, q.i, u.i) - (q.sg ? 9 : 0)); return { st: 'fallback', D: field(c.i, cls), home: u.i, agg: 3 }; }
      const q = goal[u.id] || { i: u.i, def: true, watch: true }, D = field(q.i, cls); if (q.def) { const at = S.dist(M, u.i, q.i) <= 1; return { st: at ? 'defend' : 'attack', D, home: u.i, leash: at && !q.watch ? 3 : at ? 2 : 0, agg: 2, stay: at ? 1.5 : 0 }; }
      const close = D[u.i] < 5; return { st: 'attack', D, agg: 0, wantCity: true, pri: q.i, minD: close ? undefined : Math.max(2, med[q.i] - 3) };
    });
  };
})();
