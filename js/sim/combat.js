/* Combat, morale, routs, commanders' fates, walls and sieges */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;
  /* Lethality. One good collision should settle a small fight: an even clash costs a unit a fifth of its men and much of its nerve, so it stands about two of them, and one well-aimed charge or flank attack can be enough. A battle turn is under an hour, a conquest turn is a fortnight, so campaign maps bleed faster. After a change run tests/balance.ps1. */
  S.TUNE = { battle: 10, conquest: 21, exp: 0.78, reply: 1, mor: 1.4, shock: 0.6, grit: 0.4 };

  /* What would side s hit at hex i? A unit first, then an ungarrisoned town's own guard. */
  S.target = (g, s, i) => {
    const u = g._at[i]; if (u) return S.hostile(g, s, u.s) ? u : null;
    const c = g._ca[i];
    if (c && c.gar > 0 && S.hostile(g, s, c.own)) return { garr: true, city: c, t: 'garrison', hp: c.gar, q: 1, mor: 75, fat: 0, s: c.own, i, face: 0, dug: 0, ns: c.food > 0 ? 0 : 3 };
    return null;
  };
  S.wallF = (c) => (c && c.wm > 0 ? (c.wm / 40) * 0.54 * (c.w / c.wm) : 0);
  const genRating = (G, cls, k) => (G ? (cls === 'inf' ? G.r.inf : cls === 'cav' || cls === 'ele' ? G.r.cav : cls === 'art' || cls === 'nav' ? G.r.gun : 2) : 0);
  S.genRating = genRating;
  const nearWater = (g, i) => { const M = g._M; if (M.riv[i] || M.t[i] === T.sea || M.t[i] === T.marsh) return true; for (let d = 0; d < 6; d++) { const j = M.nb[i * 6 + d]; if (j >= 0 && (M.riv[j] || M.t[j] === T.sea)) return true; } return false; };
  const rough = (t) => t === T.hills || t === T.forest || t === T.mount, level = (t) => (t === T.mount || t === T.peak ? 2 : t === T.hills ? 1 : 0);
  /* Where a unit stands while it attacks. Water is the worst place to fight from: [reason, blow, enemy's answer, own nerve] */
  S.footing = (g, u, i) => {
    const M = g._M, k = U[u.t], c = k.c; if (c === 'nav' || g._ca[i] || M.t[i] === T.sea) return null;
    if (M.riv[i] === 2) { if (S.ferryNear(g, u.s, i)) return [M.works[i] === 2 ? 'Fighting at a ford' : 'Boats cover the crossing', c === 'ele' ? 0.85 : 0.74, 1.2, 1.1]; return ['Fighting from the river', c === 'ele' ? 0.68 : c === 'art' || k.gun ? 0.38 : 0.48, c === 'ele' ? 1.25 : 1.55, 1.4]; }
    if (M.riv[i] === 1 && !M.road[i]) return ['Fighting from a stream', c === 'ele' ? 0.92 : 0.78, 1.15, 1.1];
    if (M.t[i] === T.marsh) return ['Deep in the marsh', c === 'ele' ? 0.92 : c === 'cav' ? 0.72 : 0.82, 1.1, 1.05];
    return null;
  };
  /* Hammer and anvil: a friend on the far side of an enemy strikes at the same moment as the attacker. One friend joins, once for each enemy in a turn, and it keeps its own action. */
  S.pincer = (g, a, d, ti, from) => {
    if (d.garr || d.rout || d.pin === g.turn * 100 + g.cur) return null; const M = g._M, back = S.dirTo(M, ti, from); let best = null;
    for (let k = 0; k < 6; k++) {
      const gap = S.dirDiff(k, back); if (gap < 2) continue; const j = M.nb[ti * 6 + k], v = j >= 0 ? g._at[j] : null;
      if (!v || v === a || j === from || v.rout || v.mor < 20 || U[v.t].c === 'sup' || !S.friendly(g, a.s, v.s) || !S.hostile(g, v.s, d.s)) continue;
      const c = S.calc(g, v, ti, j, true); if (!c) continue; const s = gap === 3 ? 0.62 : 0.46, p = { u: v, from: j, back: gap === 3, ranged: c.ranged, fire: c.fire, dD: c.dD * s, mD: c.mD * s, dA: c.dA * 0.35, mA: c.mA * 0.35 };
      if (!best || p.dD > best.dD) best = p;
    } return best;
  };
  /* chariots need firm, open ground */
  const bog = (a, b, w) => rough(a) || rough(b) || a === T.marsh || b === T.marsh || S.wet(w);

  /* Full forecast without luck. Returns losses, morale and the reasons. join: a is the second half of a pincer. */
  S.calc = (g, a, ti, from, join) => {
    const M = g._M, d = S.target(g, a.s, ti); if (!d) return null;
    if (from === undefined) from = a.i;
    const A = U[a.t], D = U[d.t], dist = S.dist(M, from, ti), city = g._ca[ti], wid = S.wxAt(g, ti), W = S.WEATHER[wid];
    const GA = S.gen(a), GD = S.gen(d), am = [], dm = [], td = M.t[ti], tf = M.t[from];
    const wall = city && !S.friendly(g, a.s, city.own) ? S.wallF(city) : 0;
    let rgMax = W.rg ? Math.min(W.rg, A.rg) : A.rg; if (dist > rgMax) return null;
    const foot = S.footing(g, a, from), m = A.m, r = A.r * (dist === 1 && A.rg > 1 ? 0.8 : 1), ranged = dist > 1 || r > m, fire = !!A.gun && ranged;
    if (S.embarked(g, a) && dist > 0 && M.t[from] === T.sea) return null;
    if (A.c !== 'nav' && !ranged && D.c === 'nav' && td === T.sea) return null;
    let av = ranged ? r : m, dv = D.d;
    const x = (L, n, v) => { if (Math.abs(v - 1) > 0.005) L.push([n, v]); };
    /* attacker */
    x(am, 'Strength left', 0.4 + 0.6 * (a.hp / A.hp));
    x(am, S.QUALITY[a.q].n + ' troops', S.QUALITY[a.q].x);
    x(am, 'Morale', 0.55 + 0.45 * (a.mor / 80));
    if (g.opts.fatigue) x(am, 'Fatigue', 1 - 0.28 * (a.fat / 100));
    if (GA) { x(am, GA.n, 1 + 0.05 * genRating(GA, A.c) + 0.01 * GA.r.lead); if (S.has(GA, 'shock') && (A.c === 'cav' || A.c === 'ele') && !ranged) x(am, 'Shock Leader', 1.15); if (S.has(GA, 'gunner') && fire) x(am, 'Master Gunner', 1.15); if (S.has(GA, 'ganimi') && (rough(td) || rough(tf))) x(am, 'Mountain Fighter', 1.2); if (S.has(GA, 'river') && (nearWater(g, from) || nearWater(g, ti))) x(am, 'River Commander', 1.2); if (S.has(GA, 'siege') && city) x(am, 'Siegemaster', 1.1); }
    const mu = S.matchup(a.t, d.t); if (mu) x(am, mu[1], mu[0]);
    const chargeable = (td === T.plain || td === T.farm || td === T.desert) && !M.works[ti] && !city && !S.wet(wid) && !M.riv[ti] && !foot && level(td) <= level(tf);
    const charge = A.c === 'cav' && !A.mot && !ranged && (a.charge || S.dist(M, a.i, from) >= 2) && chargeable;
    if (charge) x(am, 'Charge', a.t === 'hcav' ? 1.25 : 1.12);
    if ((A.c === 'cav' || A.c === 'ele') && !ranged && (rough(td) || td === T.marsh)) x(am, A.mot ? 'Bad ground for vehicles' : 'Bad ground for mounted troops', A.mot ? 0.7 : 0.78);
    if (a.t === 'rath' && bog(td, tf, wid)) x(am, 'Wheels bogged down', 0.7);
    if (A.c === 'cav' && !ranged && wall > 0.05) x(am, A.mot ? 'Vehicles cannot climb walls' : 'Horse cannot climb walls', A.mot ? 0.8 : 0.55);
    if (A.c === 'art' && td === T.forest) x(am, 'Target hidden by trees', 0.75);
    if (foot) x(am, foot[0], foot[1]);
    if (A.c !== 'nav' && level(tf) > level(td)) x(am, ranged ? 'Shooting from high ground' : 'Charging downhill', 1.15);
    if (tf === T.forest && td !== T.forest && !city && (A.c === 'inf' || a.t === 'lcav') && from === a.i && !a.mv && !join) x(am, 'Ambush from the trees', 1.18);
    if (A.c === 'nav' && td !== T.sea && M.riv[ti] !== 2 && !ranged) x(am, 'Boats against land', 0.75);
    if (fire && W.gun) x(am, A.dry ? W.n : W.n + ' and wet powder', A.dry ? 0.9 : W.gun);
    if (!A.gun && ranged && W.bow) x(am, W.n + ' and slack bows', W.bow);
    if (a.ns > 1) x(am, 'No supplies', 0.82);
    if (a.rout) x(am, 'Broken', 0.5);
    /* flank: a target already engaged from another side this turn */
    let flank = 0; const dirBack = S.dirTo(M, ti, from), stamp = g.turn * 100 + g.cur;
    if (join) flank = 2; else if (!d.garr && !wall && !d.rout && D.c !== 'nav') { const df = S.dirDiff(d.face, dirBack); if (d.eng === stamp) flank = df >= 3 ? 2 : df === 2 ? 1 : 0; else if (df >= 3 && dist === 1) flank = 1; }
    if (flank) x(am, flank === 2 ? 'Attack from the rear' : 'Flank attack', (flank === 2 ? 1.32 : 1.16) * (S.has(GA, 'cunning') ? 1.15 : 1));
    let arms = {}; for (let k = 0; k < 6; k++) { const j = M.nb[ti * 6 + k]; if (j < 0 || j === from) continue; const v = g._at[j]; if (v && v !== a && S.friendly(g, a.s, v.s) && !v.rout) arms[U[v.t].c] = 1; }
    const nArms = Object.keys(arms).filter((q) => q !== A.c && q !== 'sup').length; if (nArms) x(am, 'Combined arms', 1 + 0.06 * nArms);
    const pin = join || wall ? null : S.pincer(g, a, d, ti, from);
    let ring = 0; if (!d.garr && !city) for (let k = 0; k < 6; k++) { const j = M.nb[ti * 6 + k], v = j < 0 ? null : j === from ? a : j === a.i ? null : g._at[j]; if (v && !v.rout && U[v.t].c !== 'sup' && S.hostile(g, d.s, v.s)) ring++; }
    /* defender */
    x(dm, 'Strength left', 0.6 + 0.4 * (d.hp / (d.garr ? Math.max(d.hp, city.garm) : D.hp)));
    x(dm, S.QUALITY[d.q].n + ' troops', S.QUALITY[d.q].x);
    if (!d.garr) x(dm, 'Morale', 0.6 + 0.4 * (d.mor / 80));
    if (GD) { x(dm, GD.n, 1 + 0.035 * genRating(GD, D.c) + 0.015 * GD.r.lead); if (g.sides[d.s].cic === d.gen) x(dm, 'Household guards', 1.4); if (S.has(GD, 'wall')) x(dm, 'Stubborn Defender', 1.14); if (S.has(GD, 'ganimi') && rough(td)) x(dm, 'Mountain Fighter', 1.2); if (S.has(GD, 'river') && nearWater(g, ti)) x(dm, 'River Commander', 1.2); }
    if (!city && D.c !== 'nav') x(dm, S.TERRAIN[td].n, D.c === 'cav' && rough(td) ? 1 + (S.TERRAIN[td].def - 1) * 0.4 : S.TERRAIN[td].def);
    if (D.c !== 'nav' && M.riv[ti] === 2 && !city) x(dm, 'Caught in the river', S.ferryNear(g, d.s, ti) ? 0.72 : 0.5);
    else if (D.c !== 'nav' && M.riv[ti] === 1 && !city && !M.road[ti]) x(dm, 'Caught in a stream', 0.88);
    if (td === T.sea && D.c !== 'nav') x(dm, 'Troops on transports', 0.45);
    if (M.works[ti] === 1) x(dm, 'Field works', !ranged && A.c === 'cav' ? 1.6 : 1.35);
    if (city && level(td) && level(tf) < level(td)) x(dm, 'Fort on the heights', 1.12);
    if (city) x(dm, wall > 0.05 ? 'Walls' : 'Buildings', 1.1 + wall * (A.c === 'art' ? 0.55 : ranged ? 1.05 : 1.25));
    if (d.t === 'rath' && bog(td, td, wid)) x(dm, 'Wheels bogged down', 0.8);
    if (d.dug) x(dm, 'Dug in', 1 + 0.07 * d.dug);
    if (ring >= 4) x(dm, 'Surrounded', 0.85);
    if (d.ns > 1) x(dm, 'Starving', 0.8);
    if (d.rout) x(dm, 'Running, cut down from behind', 0.45);
    const P = (L) => L.reduce((s, q) => s * q[1], 1), ap = av * P(am), dp = dv * P(dm);
    const cap = d.garr ? 60 : 85;
    const K = S.TUNE[g.mode];
    let dD = S.clamp(K * Math.pow(ap / dp, S.TUNE.exp), 1.5, cap);
    /* answer blow */
    let dA = 0; const cm = [];
    const dRg = W.rg ? Math.min(W.rg, D.rg) : D.rg;
    if ((dist === 1 || (dRg >= dist && D.c !== 'art')) && !d.rout && !(S.embarked(g, d)) && !(A.c === 'nav' && D.c !== 'nav' && dist === 1 && D.r < 10 && td !== T.marsh && M.t[from] === T.sea)) {
      let cv = dist > 1 ? D.r * 0.6 : Math.max(D.m, D.c === 'art' ? D.r * 0.5 : D.r * 0.85);
      if (D.gun && W.gun && cv > D.m) cv = Math.max(D.m, cv * (D.dry ? 0.9 : W.gun));
      x(cm, 'Strength left', 0.4 + 0.6 * (d.hp / (d.garr ? Math.max(d.hp, 60) : D.hp))); x(cm, 'q', S.QUALITY[d.q].x); x(cm, 'm', 0.55 + 0.45 * (d.mor / 80));
      if (GD) x(cm, 'g', 1 + 0.05 * genRating(GD, D.c)); const mb = S.matchup(d.t, a.t); if (mb) x(cm, mb[1], mb[0]);
      if (flank) x(cm, 'f', flank === 2 ? 0.6 : 0.8); if (wall && !ranged) x(cm, 'w', 1 + wall * 0.7); if (d.ns > 1) x(cm, 's', 0.8);
      if (ranged && dist === 1 && !D.gun && D.c === 'inf') x(cm, 'fire first', 0.85);
      if (foot) x(cm, 'r', foot[2]); if (pin) x(cm, 'two', 0.8);
      let ad = A.d * S.QUALITY[a.q].x * (0.6 + 0.4 * (a.hp / A.hp)) * (0.6 + 0.4 * (a.mor / 80)); if (GA) ad *= 1 + 0.035 * genRating(GA, A.c) + 0.015 * GA.r.lead;
      ad *= D.c === 'cav' ? 1 : S.TERRAIN[M.t[from]].def > 1 ? 1 + (S.TERRAIN[M.t[from]].def - 1) * 0.5 : 1;
      dA = S.clamp(K * S.TUNE.reply * Math.pow((cv * P(cm)) / ad, S.TUNE.exp), 1, 70);
    }
    const tot = dD + (pin ? pin.dD : 0), kill = tot >= d.hp;
    let mD = dD * S.TUNE.mor * (flank === 2 ? 1.6 : flank ? 1.3 : 1) * (charge ? 1.25 : 1) * (a.t === 'rocket' ? 2.1 : A.c === 'art' ? 1.2 : 1) * (S.has(GA, 'terror') ? 1.3 : 1) * (S.has(GD, 'steady') ? 0.6 : 1) * (GD ? 1 - 0.04 * GD.r.lead : 1) * (city ? 0.5 : 1);
    let mA = dA * S.TUNE.mor * 0.86 * (S.has(GA, 'steady') ? 0.6 : 1) * (GA ? 1 - 0.04 * GA.r.lead : 1) * (S.has(GD, 'terror') ? 1.3 : 1) * (foot ? foot[3] : 1);
    const wd = city && !S.friendly(g, a.s, city.own) && city.w > 0 ? A.sg * (S.has(GA, 'siege') ? 1.4 : 1) * (0.5 + 0.5 * a.hp / A.hp) * (GA ? 1 + 0.06 * GA.r.siege : 1) * (fire && W.gun ? (A.dry ? 0.9 : W.gun) : 1) : 0;
    return { a, d, ti, from, dist, ranged, fire, flank, charge, foot, pin, tot, ring: city ? 0 : ring, dD, dA: kill ? dA * 0.4 : dA, mD, mA, kill, am, dm, wall, wd, city, panic: D.c === 'ele' && A.gun && ranged ? S.clamp(0.1 + (62 - d.mor) / 160, 0.05, 0.4) : 0 };
  };

  S.inRange = (g, u, from, mv) => {
    const W = S.WEATHER[S.wxAt(g, from)], r = W.rg ? Math.min(W.rg, U[u.t].rg) : U[u.t].rg;
    return S.within(g._M, from, r).filter((i) => i !== from && S.target(g, u.s, i));
  };
  S.canAttack = (u) => !u.act && !u.rout && U[u.t].c !== 'sup';

  const shake = (u, v) => { u.mor = S.clamp(u.mor - v, 0, 100); };

  /* Commander's fate */
  S.loseGeneral = (g, u, how, ev) => {
    const id = u.gen; if (!id) return; const G = S.GEN[id], s = u.s; u.gen = null;
    const st = g.gens[id] || (g.gens[id] = {}); st.u = null; st.st = how; st.t = g.turn;
    if (how === 'wounded') st.back = g.mode === 'battle' ? 999 : g.turn + 6 + S.rint(g, 0, 6);
    const chief = g.sides[s].cic === id;
    for (const v of g.units) if (v.s === s || (g.mode === 'battle' && S.friendly(g, s, v.s))) {
      if (chief && (g.mode === 'battle' || S.dist(g._M, v.i, u.i) <= 6)) shake(v, how === 'wounded' ? 10 : 16); else if (S.dist(g._M, v.i, u.i) <= 3) shake(v, 7 * S.TUNE.shock);
    }
    const word = how === 'dead' ? 'has fallen' : how === 'captive' ? 'has been captured' : 'is badly wounded and carried from the field';
    S.log(g, G.n + ' ' + word + (chief ? '. The whole army wavers' : '') + '.', s, 'gen');
    ev.gens = ev.gens || []; ev.gens.push({ id, how, chief, s });
    if (g.mode === 'conquest' && S.onGeneralLost) S.onGeneralLost(g, id, how, s);
  };
  const riskGeneral = (g, u, dmg, ev) => {
    if (!u.gen || (g.sides[u.s].cic === u.gen && u.hp > U[u.t].hp * 0.45)) return; const p = 0.012 + (dmg / U[u.t].hp) * 0.09 * (U[u.t].c === 'ele' ? 1.6 : 1);
    if (S.chance(g, p)) S.loseGeneral(g, u, S.chance(g, 0.34) ? 'dead' : 'wounded', ev);
  };
  const destroy = (g, u, ev, byMelee) => {
    if (u.gen) { const r = S.rnd(g); S.loseGeneral(g, u, r < 0.3 ? 'dead' : r < 0.62 && byMelee ? 'captive' : 'wounded', ev); }
    S.removeUnit(g, u); g.sides[u.s].lost = (g.sides[u.s].lost || 0) + 1;
    for (const v of g.units) if (S.dist(g._M, v.i, u.i) <= 2) { if (v.s === u.s) shake(v, 6 * S.TUNE.shock); else if (S.hostile(g, v.s, u.s)) v.mor = Math.max(v.mor, Math.min(S.capMor(v), v.mor + 2)); }
    ev.dead = ev.dead || []; ev.dead.push(u.id);
  };
  S.destroyUnit = destroy;

  /* Flight away from hex 'from' */
  const flee = (g, u, from, ev) => {
    const M = g._M; let path = [u.i], cur = u.i;
    for (let k = 0; k < 2; k++) {
      let b = -1, bv = -1e9;
      for (let d = 0; d < 6; d++) {
        const j = M.nb[cur * 6 + d]; if (j < 0 || g._at[j] || path.includes(j)) continue; const c = g._ca[j]; if (c && !S.friendly(g, u.s, c.own)) continue;
        if (S.moveCost(g, u, cur, j) >= 99 || !S.mayEnter(g, u.s, j)) continue;
        const v = S.dist(M, j, from) * 3 - (S.inZoc(g, u.s, j) ? 4 : 0) - (M.riv[j] === 2 ? 1 : 0) + S.rnd(g) * 0.5; if (v > bv) { bv = v; b = j; }
      }
      if (b < 0 || S.dist(M, b, from) < S.dist(M, cur, from)) break; cur = b; path.push(b);
    }
    if (cur === u.i) return false;
    g._at[u.i] = null; u.i = cur; g._at[cur] = u; u.dug = 0; ev.flee = ev.flee || []; ev.flee.push({ u: u.id, path }); return true;
  };
  const checkRout = (g, u, from, ev) => {
    if (u.dead || u.mor > 16 || u.rout) { if (u.rout && !u.dead && u.mor < 6 && S.chance(g, 0.5)) { S.log(g, S.nameU(g, u) + ' scattered.', u.s); destroy(g, u, ev, true); } return; }
    const c = g._ca[u.i]; if (c && S.friendly(g, u.s, c.own)) return;
    u.rout = true; u.mp = 0; ev.rout = ev.rout || []; ev.rout.push(u.id);
    for (let d = 0; d < 6; d++) { const j = g._M.nb[u.i * 6 + d]; const v = j >= 0 && g._at[j]; if (v && v.s === u.s && v !== u && !S.has(S.gen(v), 'steady')) shake(v, 5 * S.TUNE.shock); }
    if (!flee(g, u, from, ev) && S.neighbors(g._M, u.i).filter((j) => g._at[j] && S.hostile(g, u.s, g._at[j].s)).length >= 3 && S.chance(g, 0.6)) { S.log(g, S.nameU(g, u) + ' was surrounded and laid down its arms.', u.s); destroy(g, u, ev, true); }
  };
  const panic = (g, u, ev) => {
    const M = g._M, hurt = [];
    for (let d = 0; d < 6; d++) { const j = M.nb[u.i * 6 + d]; const v = j >= 0 && g._at[j]; if (v && !v.dead) { const h = 10 + S.rnd(g) * 14; v.hp -= h; shake(v, 14); hurt.push([v.id, h]); } }
    shake(u, 18); ev.panic = { u: u.id, hurt }; S.log(g, 'Frightened elephants trampled the men around them.', u.s, 'bad');
    for (const [id] of hurt) { const v = g._byId[id]; if (v && v.hp <= 0) destroy(g, v, ev, false); }
  };

  /* nerve lost to seeing enemies on every side */
  S.hemmed = (c) => (c.ring >= 5 ? 11 : c.ring >= 3 ? 6 : 0);
  S.doAttack = (g, a, ti) => {
    const c = S.calc(g, a, ti); if (!c || !S.canAttack(a)) return null;
    const d = c.d, city = c.city, luck = () => 0.84 + S.rnd(g) * 0.32, M = g._M, stamp = g.turn * 100 + g.cur;
    const ev = { type: 'attack', a: a.id, at: a.t, as: a.s, ds: d.s, d: d.garr ? null : d.id, from: a.i, to: ti, dist: c.dist, ranged: c.ranged, fire: c.fire, flank: c.flank, charge: c.charge, foot: c.foot ? c.foot[0] : null, wet: !!c.foot && c.foot[1] < 0.7 };
    let dD = c.dD * luck(), dA = c.dA * luck(); const p = c.pin; let pD = p ? p.dD * luck() : 0;
    a.act = true; a.face = S.dirTo(M, a.i, ti); a.dug = 0; a.charge = false; if (g.opts.fatigue) a.fat = Math.min(100, a.fat + (S.has(S.gen(a), 'supply') ? 4 : 7));
    a.mp = S.skirmisher(a) ? Math.min(a.mp, 2) : 0;
    if (c.wd && city) { const w = Math.min(city.w, c.wd * luck()); city.w = Math.max(0, city.w - w); ev.wall = w; }
    if (d.garr) {
      dD = Math.min(dD, city.gar); city.gar = Math.max(0, city.gar - dD); if (city.gar < 1) city.gar = 0; ev.dD = dD; ev.dA = dA = Math.min(dA, a.hp); a.hp -= dA; shake(a, c.mA * 0.8); ev.fellOpen = city.gar === 0;
      if (g.mode === 'conquest') city.unrest = Math.min(100, city.unrest + 2);
      if (ev.fellOpen) S.log(g, 'The garrison of ' + city.n + ' has been broken.', a.s);
    } else {
      dD = Math.min(dD, d.hp); dA = Math.min(dA, a.hp); d.hp -= dD; a.hp -= dA;
      if (p) { const v = p.u, lost = Math.min(p.dA * luck(), v.hp - 1); pD = Math.min(pD, d.hp); d.hp -= pD; dD += pD; d.pin = stamp; v.hp -= lost; v.mor = Math.max(Math.min(v.mor, 20), v.mor - p.mA); v.face = S.dirTo(M, v.i, ti); v.dug = 0; if (g.opts.fatigue) v.fat = Math.min(100, v.fat + 3); ev.pin = { u: v.id, t: v.t, s: v.s, from: v.i, back: p.back, ranged: p.ranged, fire: p.fire, dD: pD, dA: lost }; }
      ev.dD = dD; ev.dA = dA;
      if (d.eng !== stamp) { d.eng = stamp; if (!city) d.face = S.dirTo(M, ti, a.i); }
      shake(d, (c.mD + (p ? p.mD : 0)) * luck() + S.hemmed(c)); shake(a, c.mA * luck());
      if (dD > dA * 1.3) a.mor = Math.min(100, a.mor + 2);
      riskGeneral(g, d, dD, ev);
      if (d.hp <= 0.5) {
        const wasIn = g._ca[ti]; destroy(g, d, ev, c.dist === 1); ev.killed = true; a.mor = Math.min(S.capMor(a) + 5, a.mor + 4);
        if (!a.purs && (U[a.t].c === 'cav') && c.dist === 1 && a.hp > 0 && !wasIn) { a.act = false; a.purs = true; a.mp = Math.max(a.mp, 2); ev.pursuit = true; }
        if (g.mode === 'conquest' && S.onKill) S.onKill(g, a, d);
      } else { if (c.panic && S.chance(g, c.panic)) panic(g, d, ev); checkRout(g, d, a.i, ev); }
    }
    if (!a.dead) { riskGeneral(g, a, dA, ev); if (a.hp <= 0.5) { destroy(g, a, ev, true); ev.selfKilled = true; } else checkRout(g, a, ti, ev); }
    S.checkEnd(g); return ev;
  };

  /* ---- sieges ---- */
  S.canMine = (g, u) => !u.act && !u.rout && (U[u.t].c === 'inf' || U[u.t].c === 'art') && S.neighbors(g._M, u.i).map((i) => g._ca[i]).find((c) => c && c.w > 8 && S.hostile(g, u.s, c.own));
  S.doMine = (g, u) => {
    const c = S.canMine(g, u); if (!c) return null; const G = S.gen(u), wet = S.wet(S.wxAt(g, c.i));
    c.mine = (c.mine || 0) + (wet ? 8 : 24) + (G ? G.r.siege * 5 : 0) + (S.has(G, 'siege') ? 12 : 0); u.act = true; u.mp = 0; const ev = { type: 'mine', u: u.id, city: c.id, to: c.i, from: u.i };
    if (c.mine >= 100) { c.mine = 0; c.w = Math.max(0, c.w - c.wm * 0.6); c.gar = Math.max(0, c.gar - 24); const v = g._at[c.i]; if (v) { v.hp = Math.max(5, v.hp - 24); shake(v, 22); } ev.blown = true; S.log(g, 'A mine has brought down part of the wall at ' + c.n + '.', u.s, 'good'); }
    return ev;
  };
  /* Ask a fort to surrender */
  S.canParley = (g, u) => { if (u.act || u.rout) return null; const c = S.neighbors(g._M, u.i).map((i) => g._ca[i]).find((q) => q && S.hostile(g, u.s, q.own) && q.parley !== g.turn && q.k !== 'camp'); return c || null; };
  S.parleyOdds = (g, u, c) => {
    const G = S.gen(u), v = g._at[c.i], dG = S.gen(v), why = []; let p = -30; const add = (n, x) => { x = Math.round(x); if (x) { p += x; why.push([n, x]); } };
    if (S.besieged(g, c)) add('Cut off on every side', 22); add('Food running out', 30 * (1 - c.food / c.foodm)); add('Walls broken', c.wm ? 25 * (1 - c.w / c.wm) : 12);
    add('Garrison weakened', 25 * (1 - (v ? v.hp / U[v.t].hp : c.gar / Math.max(1, c.garm)))); if (v) add('Troops inside', -18 + (60 - v.mor) * 0.4); if (dG) add(dG.n + ' commands', -dG.loy * 0.35 + (S.has(dG, 'fickle') ? 25 : 0));
    if (G) add(G.n, G.r.lead * 2 + (S.has(G, 'envoy') ? 14 : 0)); if (g.mode === 'conquest') add('Unrest in the town', c.unrest * 0.25);
    return { p: S.clamp(p, 0, 92), why };
  };
  S.doParley = (g, u) => {
    const c = S.canParley(g, u); if (!c) return null; const o = S.parleyOdds(g, u, c); c.parley = g.turn; u.act = true; u.mp = 0; const ev = { type: 'parley', u: u.id, city: c.id, to: c.i, from: u.i, p: o.p };
    if (S.chance(g, o.p / 100)) {
      ev.ok = true; const v = g._at[c.i]; c.gar = 0;
      if (v) { const j = S.freeNear(g, c.i, v.t, 3); if (j >= 0) { g._at[v.i] = null; v.i = j; g._at[j] = v; shake(v, 10); } else destroy(g, v, ev, true); }
      if (!g._at[c.i]) { g._at[u.i] = null; u.i = c.i; g._at[c.i] = u; } S.log(g, c.n + ' has opened its gates on terms.', u.s, 'good'); S.capture(g, c, u.s, u, true);
    } else S.log(g, c.n + ' refused to surrender.', u.s);
    S.checkEnd(g); return ev;
  };

  S.capture = (g, c, s, u, peaceful) => {
    const old = c.own; c.own = s; c.gar = Math.min(c.garm, peaceful ? 25 : 12); c.mine = 0; c.food = Math.max(c.food, 3);
    const N = g.sides[s].n; S.log(g, N + (peaceful ? ' has taken over ' : ' has captured ') + c.n + '.', s, 'city');
    if (g.mode === 'battle') { for (const v of g.units) { if (v.s === old) shake(v, c.k === 'camp' ? 14 : 7); else if (S.friendly(g, s, v.s)) v.mor = Math.min(100, v.mor + 5); } }
    else S.onCapture(g, c, old, s, u, peaceful);
    S.checkEnd(g); return { city: c.id, old, s };
  };
  S.digIn = (g, u) => { if (u.act || u.mv || u.rout || g._M.t[u.i] === T.sea || U[u.t].c === 'nav') return false; u.dug = Math.min(3, u.dug + 1); u.act = true; u.mp = 0; return true; };
})();
