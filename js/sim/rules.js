/* Game state helpers, movement, sight, supply and season. No drawing code in js/sim. */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;

  /* ---- lookups ---- */
  S.index = (g) => {
    g._at = new Array(g._M.n).fill(null); g._ca = new Array(g._M.n).fill(null); g._byId = {};
    for (const u of g.units) { g._at[u.i] = u; g._byId[u.id] = u; }
    for (const c of g.cities) g._ca[c.i] = c;
  };
  S.unitAt = (g, i) => g._at[i];
  S.cityAt = (g, i) => g._ca[i];
  S.unit = (g, id) => g._byId[id];
  S.city = (g, id) => g.cities.find((c) => c.id === id);
  S.gen = (u) => (u && u.gen ? S.GEN[u.gen] : null);
  S.fac = (g, s) => S.FAC[g.sides[s].f];
  S.unitsOf = (g, s) => g.units.filter((u) => u.s === s);
  S.citiesOf = (g, s) => g.cities.filter((c) => c.own === s);
  S.maxHp = (u) => U[u.t].hp;
  S.log = (g, text, s, kind) => { g.log.push({ t: g.turn, x: text, s: s === undefined ? -1 : s, k: kind || '' }); if (g.log.length > 220) g.log.splice(0, 60); };
  S.nameU = (g, u) => { const G = S.gen(u); return G ? G.n + '’s ' + U[u.t].n : U[u.t].n; };

  /* ---- who fights whom ---- */
  S.relKey = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  S.rel = (g, a, b) => g.rel[S.relKey(a, b)];
  S.hostile = (g, a, b) => {
    if (a === b || a < 0 || b < 0) return false;
    if (g.mode === 'battle') { const x = g.sides[a].team, y = g.sides[b].team; return x >= 0 && y >= 0 && x !== y; }
    if (g.sides[a].f === 'local' || g.sides[b].f === 'local') return true;
    const r = S.rel(g, a, b); return !!r && r.st === 'war';
  };
  S.friendly = (g, a, b) => {
    if (a === b) return true;
    if (g.mode === 'battle') return g.sides[a].team === g.sides[b].team && g.sides[a].team >= 0;
    if (g.sides[a].f === 'local' || g.sides[b].f === 'local') return false;
    const r = S.rel(g, a, b); return !!r && r.st !== 'war' && (r.st === 'ally' || g.sides[a].lord === b || g.sides[b].lord === a);
  };
  /* May side s march through hex i? */
  S.mayEnter = (g, s, i) => {
    if (g.mode === 'battle') return true;
    const p = g._M.prov[i]; if (p < 0) return true;
    const o = g.cities[p].own; if (o === s || S.hostile(g, s, o) || S.friendly(g, s, o)) return true;
    const r = S.rel(g, s, o); return !!(r && r.acc && r.acc.includes(s));
  };

  /* ---- season and weather ---- */
  /* years before Christ are negative, and there is no year 0 */
  S.transport = (y) => (y < 1500 ? 'galley' : y < 1860 ? 'wship' : 'steamer');
  S.yearText = (y) => (y < 0 ? -y + ' BC' : y < 1000 ? y + ' AD' : '' + y);
  S.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  S.season = (m) => (m >= 6 && m <= 9 ? 'monsoon' : m >= 3 && m <= 5 ? 'hot' : m === 10 ? 'autumn' : 'winter');
  S.SEASON_NAME = { monsoon: 'Monsoon', hot: 'Hot season', autumn: 'Autumn', winter: 'Cool season' };
  S.wxAt = (g, i) => {
    if (g.mode === 'battle') return g.wx;
    const M = g._M, lat = M.latOf[(i / M.w) | 0], lon = M.lonOf[i];
    if (lon < 72.5 && lat > 26) return g.month >= 5 && g.month <= 6 ? 'heat' : 'clear';
    if (lat < 13.8 && lon > 78 && lon < 82.5) return g.month >= 10 && g.month <= 11 ? g.wxs : g.month >= 4 && g.month <= 6 ? 'heat' : 'clear';
    return g.wx;
  };
  S.wet = (w) => w === 'rain' || w === 'storm';

  /* ---- movement ---- */
  const FAST = { lcav: 1, harch: 1, camel: 1, acar: 1 };
  S.skirmisher = (u) => !!FAST[u.t];
  S.embarked = (g, u) => U[u.t].c !== 'nav' && g._M.t[u.i] === T.sea;
  S.ferryNear = (g, s, i) => {
    if (g._M.works[i] === 2) return true;
    const nb = g._M.nb; for (let d = 0; d < 6; d++) { const j = nb[i * 6 + d]; if (j >= 0) { const v = g._at[j]; if (v && U[v.t].c === 'nav' && S.friendly(g, s, v.s)) return true; } }
    return false;
  };
  S.moveCost = (g, u, a, b) => {
    const M = g._M, k = U[u.t], tb = M.t[b], ta = M.t[a], c = k.c, city = g._ca[b];
    if (c === 'nav') {
      if (tb === T.sea) {
        if (u.t === 'rboat' && g.mode !== 'battle') { let coast = false; for (let d = 0; d < 6; d++) { const j = M.nb[b * 6 + d]; if (j >= 0 && M.t[j] !== T.sea) { coast = true; break; } } if (!coast) return 99; }
        return g.mode === 'conquest' && S.season(g.month) === 'monsoon' && M.westSea(b) ? (u.t === 'cruiser' || u.t === 'steamer' ? 1 : u.t === 'india' ? 2 : 3) : 1;
      }
      if (M.riv[b] === 2) return u.t === 'india' || u.t === 'cruiser' ? 99 : u.t === 'wship' || u.t === 'galley' ? 1.5 : 1;
      if (city && city.port && (S.friendly(g, u.s, city.own))) return 1;
      return 99;
    }
    if (tb === T.sea) {
      if (g.mode === 'battle') return 99;
      if (ta === T.sea) return S.season(g.month) === 'monsoon' && M.westSea(b) ? 1.5 : 0.8;
      const ca = g._ca[a]; return ca && ca.port && S.friendly(g, u.s, ca.own) ? 2 : 99;
    }
    let v = k.c === 'cav' && u.t === 'camel' && tb === T.desert ? 1 : S.TERRAIN[tb].cost[c];
    const road = M.road[b] && (M.road[a] || g._ca[a]);
    if (road && tb !== T.peak) v = Math.min(v === 99 ? 1.5 : v, tb === T.mount ? 1.5 : 1);
    if (v >= 99) return 99;
    const G = u.gen && S.GEN[u.gen];
    if (G && v > 1 && G.tr.includes('ganimi') && (tb === T.hills || tb === T.forest || tb === T.mount)) v = Math.max(1, v - 1);
    if (!city) {
      if (M.riv[b] === 2) v = S.ferryNear(g, u.s, b) ? 1.5 : 3;
      else if (M.riv[b] === 1 && !road) v += g.mode === 'conquest' && S.season(g.month) === 'monsoon' ? 2 : S.wet(g.wx) ? 1.5 : 1;
    }
    if (ta === T.sea) v = Math.max(v, 3);
    return v;
  };
  /* Does entering b from a use up the rest of the move? */
  S.stops = (g, u, a, b) => {
    const M = g._M, k = U[u.t];
    if (k.c !== 'nav') {
      if (M.t[a] === T.sea && M.t[b] !== T.sea) return true;
      if (M.riv[b] === 2 && !g._ca[b] && M.t[b] !== T.sea && !S.ferryNear(g, u.s, b)) return true;
    }
    if (FAST[u.t]) return false;
    return S.inZoc(g, u.s, b);
  };
  S.inZoc = (g, s, i) => {
    const nb = g._M.nb, sea = g._M.t[i] === T.sea;
    for (let d = 0; d < 6; d++) {
      const j = nb[i * 6 + d]; if (j < 0) continue; const v = g._at[j];
      if (!v || v.rout || U[v.t].c === 'sup' || !S.hostile(g, s, v.s)) continue;
      /* boats control water, armies control land */
      const water = sea || (g._M.riv[i] === 2 && !g._ca[i]);
      if ((U[v.t].c === 'nav') === water) return true;
    }
    return false;
  };
  S.baseMv = (g, u) => {
    const k = U[u.t]; let m = k.mv; const G = S.gen(u);
    if (S.embarked(g, u)) m = 5;
    if (S.has(G, 'swift')) m += 1;
    const w = S.WEATHER[S.wxAt(g, u.i)]; if (w.mv && k.c !== 'nav') m += w.mv;
    if (g.opts.fatigue && u.fat > 75) m -= 1;
    return Math.max(1, m);
  };
  /* All hexes a unit can reach: Map hex -> [cost, prev]. Hexes held by friends can be crossed but not used. */
  S.reach = (g, u) => {
    const out = new Map(), M = g._M; out.set(u.i, [0, -1]);
    if (u.mp <= 0 || U[u.t].mv === 0) return out;
    const full = u.mp >= S.baseMv(g, u), q = new S.Heap(); q.push(0, u.i); const closed = new Set(), dead = new Set();
    while (q.size) {
      const i = q.pop(), ci = q.key; if (closed.has(i)) continue; closed.add(i); if (dead.has(i)) continue;
      for (let d = 0; d < 6; d++) {
        const j = M.nb[i * 6 + d]; if (j < 0 || closed.has(j)) continue;
        const v = g._at[j]; if (v && !S.friendly(g, u.s, v.s)) continue;
        const c = g._ca[j]; if (c && !S.friendly(g, u.s, c.own)) { if (!S.hostile(g, u.s, c.own) || c.gar > 0 || U[u.t].c === 'nav' || U[u.t].c === 'sup') continue; }
        if (!S.mayEnter(g, u.s, j)) continue;
        let mc = S.moveCost(g, u, i, j); if (mc >= 99) continue;
        if (mc > u.mp - ci) { if (i === u.i && full) mc = u.mp - ci; else continue; }
        const nc = ci + mc, old = out.get(j); if (old && old[0] <= nc) continue;
        out.set(j, [nc, i]); q.push(nc, j);
        if (S.stops(g, u, i, j) || (c && !S.friendly(g, u.s, c.own))) dead.add(j); else dead.delete(j);
      }
    }
    return out;
  };
  S.canStop = (g, u, i) => i === u.i || !g._at[i];
  S.pathTo = (R, i) => { const p = [i]; let k = R.get(i); while (k && k[1] >= 0) { p.unshift(k[1]); k = R.get(k[1]); } return p; };

  S.doMove = (g, u, i, R) => {
    R = R || S.reach(g, u); const r = R.get(i);
    if (!r || i === u.i || !S.canStop(g, u, i)) return null;
    const path = S.pathTo(R, i), from = u.i, M = g._M;
    let endMove = false;
    for (let k = 1; k < path.length; k++) if (S.stops(g, u, path[k - 1], path[k])) endMove = true;
    g._at[from] = null; u.i = i; g._at[i] = u;
    u.face = S.dirTo(M, path[path.length - 2], i); u.mp = endMove ? 0 : Math.max(0, u.mp - r[0]);
    u.mv = (u.mv || 0) + path.length - 1; u.dug = 0; u.charge = S.dist(M, from, i) >= 2;
    if (g.opts.fatigue) u.fat = Math.min(100, u.fat + r[0] * (S.has(S.gen(u), 'supply') ? 1 : 2));
    const ev = { type: 'move', u: u.id, path, from, to: i };
    const c = g._ca[i];
    if (c && !S.friendly(g, u.s, c.own) && S.hostile(g, u.s, c.own)) { ev.capture = S.capture(g, c, u.s, u); u.mp = 0; }
    return ev;
  };

  /* Distance field to goals for AI routing. cls: inf cav ele art sup nav */
  S.field = (g, s, goals, cls, max) => {
    const M = g._M, D = new Float64Array(M.n).fill(1e9), done = new Uint8Array(M.n), q = new S.Heap(); max = max || 1e8;
    for (const i of goals) { D[i] = 0; q.push(0, i); }
    const monsoon = g.mode === 'conquest' && S.season(g.month) === 'monsoon', battle = g.mode === 'battle';
    while (q.size) {
      const b = q.pop(), db = q.key; if (done[b] || db > max) continue; done[b] = 1;
      const tb = M.t[b], cb = g._ca[b]; let base;
      if (cls === 'nav') base = tb === T.sea ? 1 : M.riv[b] === 2 ? 1 : cb && cb.port ? 1 : db === 0 ? 1 : 99;
      else if (tb === T.sea) base = battle ? 99 : 1.3;
      else {
        base = S.TERRAIN[tb].cost[cls]; if (M.road[b] && tb !== T.peak) base = Math.min(base, tb === T.mount ? 1.5 : 1);
        if (!cb) { if (M.riv[b] === 2) base = 3.5; else if (M.riv[b] === 1 && !M.road[b]) base += monsoon ? 2 : 1; }
      }
      if (base >= 99) continue;
      const blk = g._at[b]; if (blk && db > 0 && S.hostile(g, s, blk.s)) base += 5;
      for (let d = 0; d < 6; d++) {
        const a = M.nb[b * 6 + d]; if (a < 0) continue; const ta = M.t[a]; let c = base;
        if (cls !== 'nav') {
          if (ta === T.sea && tb !== T.sea) c = Math.max(c, 3) + 1;
          else if (tb === T.sea && ta !== T.sea) { const ca = g._ca[a]; if (!(ca && ca.port)) continue; c = 5; }
        }
        if (!battle && !S.mayEnter(g, s, a)) continue;
        const nd = db + c; if (nd < D[a]) { D[a] = nd; q.push(nd, a); }
      }
    }
    return D;
  };

  /* ---- sight ---- */
  S.vision = (g, s) => {
    const M = g._M, V = new Uint8Array(M.n), w = S.WEATHER[g.mode === 'battle' ? g.wx : 'clear'].vis || 0;
    const see = (i, r) => { for (const j of S.within(M, i, Math.max(1, r))) V[j] = 1; };
    for (const u of g.units) if (S.friendly(g, s, u.s)) see(u.i, (U[u.t].c === 'cav' ? 5 : 3) + (M.t[u.i] === T.hills || M.t[u.i] === T.mount ? 1 : 0) + w);
    for (const c of g.cities) if (S.friendly(g, s, c.own)) see(c.i, 4 + w);
    return V;
  };

  /* ---- supply ---- */
  S.besieged = (g, c) => {
    if (c.own < 0) return false;
    const M = g._M; let foes = 0, open = 0;
    for (let d = 0; d < 6; d++) {
      const j = M.nb[c.i * 6 + d]; if (j < 0) continue;
      const v = g._at[j], t = M.t[j];
      if (v && S.hostile(g, c.own, v.s)) { foes++; continue; }
      if (t === T.peak || (t === T.sea && !c.port)) continue;
      if (v && S.friendly(g, c.own, v.s)) { open++; continue; }
      let z = false;
      for (let e = 0; e < 6; e++) { const k = M.nb[j * 6 + e]; if (k < 0) continue; const w = g._at[k]; if (w && !w.rout && S.hostile(g, c.own, w.s) && (t === T.sea ? U[w.t].c === 'nav' : true)) { z = true; break; } }
      if (!z) open++;
    }
    return foes >= 2 && open === 0;
  };
  S.supplyMap = (g, s) => {
    const M = g._M, V = new Uint8Array(M.n), D = new Float64Array(M.n).fill(1e9), done = new Uint8Array(M.n), q = new S.Heap(), range = g.mode === 'battle' ? 60 : 9;
    const src = (i, d) => { if (d < D[i]) { D[i] = d; V[i] = 1; q.push(d, i); } };
    for (const c of g.cities) if (S.friendly(g, s, c.own)) { if (S.besieged(g, c)) { if (c.food > 0) V[c.i] = 1; } else src(c.i, 0); }
    if (g.mode === 'battle') for (const i of g.sides[s].edge || []) if (!g._at[i] || S.friendly(g, s, g._at[i].s)) src(i, 0);
    const trains = g.units.filter((u) => u.t === 'train' && S.friendly(g, s, u.s) && u.load > 0);
    for (const u of trains) src(u.i, g.mode === 'battle' ? 0 : 5);
    for (const u of g.units) if (U[u.t].c === 'nav' && S.friendly(g, s, u.s)) src(u.i, g.mode === 'battle' ? 0 : 6);
    while (q.size) {
      const i = q.pop(); if (done[i]) continue; done[i] = 1;
      for (let d = 0; d < 6; d++) {
        const j = M.nb[i * 6 + d]; if (j < 0) continue; const t = M.t[j]; if (t === T.peak || t === T.sea) continue;
        const v = g._at[j]; if (v && S.hostile(g, s, v.s)) continue;
        const nd = D[i] + (M.road[j] ? 0.7 : Math.min(3, S.TERRAIN[t].cost.inf)) + (M.riv[j] === 2 ? 0.5 : 0);
        if (nd > range || nd >= D[j]) continue;
        const zone = !(v && S.friendly(g, s, v.s)) && S.inZoc(g, s, j);
        V[j] = 1; if (zone) continue; D[j] = nd; q.push(nd, j);
      }
    }
    return V;
  };

  S.newUnit = (g, s, t, i, o) => {
    const u = Object.assign({ id: g.nid++, s, t, i, hp: U[t].hp, q: S.qualityOf(g.sides[s].f, t, g.year), mor: 80, fat: 0, mp: 0, act: false, face: 0, gen: null, dug: 0, ns: 0 }, o || {});
    if (t === 'train') u.load = 8;
    g.units.push(u); g._at[i] = u; g._byId[u.id] = u; return u;
  };
  S.removeUnit = (g, u) => { const k = g.units.indexOf(u); if (k >= 0) g.units.splice(k, 1); if (g._at[u.i] === u) g._at[u.i] = null; delete g._byId[u.id]; u.dead = true; };
  S.freeNear = (g, i, t, r) => {
    const M = g._M, cl = U[t].c;
    const ok = (j) => { if (g._at[j]) return false; const c = g._ca[j]; if (c && c.i !== i && g.mode === 'battle') return false; const te = M.t[j]; return cl === 'nav' ? te === T.sea || M.riv[j] === 2 || (c && c.port) : te !== T.sea && te !== T.peak && (S.TERRAIN[te].cost[cl] < 99 || M.road[j]) && (M.riv[j] !== 2 || !!c); };
    let b = -1, bd = 1e9; for (const j of S.within(M, i, r || 3)) if (ok(j)) { const d = S.dist(M, i, j) + (g._ca[j] && j !== i ? 0.5 : 0); if (d < bd) { bd = d; b = j; } }
    return b;
  };
  /* Rough fighting value, used by AI and diplomacy */
  S.power = (u) => { const k = U[u.t]; return (Math.max(k.m, k.r * 1.05) + k.d) * (u.hp / k.hp) * S.QUALITY[u.q].x * (u.gen ? 1.15 : 1) * (0.6 + 0.4 * u.mor / 100) / 50; };
  S.sidePower = (g, s) => S.sum(g.units, (u) => (u.s === s ? S.power(u) : 0));

  /* ---- saving ---- */
  S.freeze = (g) => JSON.stringify(g, (k, v) => (k[0] === '_' ? undefined : v));
  S.thaw = (txt) => { const g = JSON.parse(txt); g._M = g.mode === 'battle' ? S.battleMap(S.BATTLE[g.id]) : S.buildIndia(); if (g.mode === 'conquest') { S.addTowns(g); /* older games kept debts as a treasury below nothing */ for (const x of g.sides) if (x.gold < 0) { x.owed = (x.owed || 0) - x.gold; x.gold = 0; x.bal = 0; } } S.index(g); S.claimGens(g, true); return g; };
  /* towns added to the map after a game was saved join it under their own chiefs */
  S.addTowns = (g) => { const L = g.sides.length - 1; for (const c of g._M.cities.slice(g.cities.length)) { const size = S.townSize(c.id, g.year), garm = Math.round(18 + size * 8 + c.w * 6); g.cities.push({ id: c.id, n: S.townName(c.id, g.year), i: c.i, size, wm: c.w * 40, w: c.w * 40, own: L, orig: L, gar: garm, garm, food: size + c.w * 3 + 3, foodm: size + c.w * 3 + 3, port: c.port, horse: c.horse, ele: c.ele, salt: c.salt, men: size * 22, unrest: 0 }); } };
})();
