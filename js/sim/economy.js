/* Conquest: starting position, revenue, recruiting, unrest, the calendar and victory */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;
  const BASE = [0, 3, 7, 12, 18, 26];
  /* land revenue follows the two harvests: autumn (kharif) and spring (rabi) */
  const HARVEST = [0, 0.9, 1, 1.35, 1.45, 1, 0.8, 0.6, 0.6, 0.7, 1.1, 1.4, 1.2];
  S.HARVEST = HARVEST;

  S.newConquest = (eraId, fid, opts) => {
    const e = S.ERAS[eraId], M = S.buildIndia();
    const g = { v: S.VERSION, mode: 'conquest', id: eraId, seed: (opts && opts.seed) || S.strSeed(eraId + fid + Date.now()), turn: 1, limit: opts && opts.years !== undefined ? opts.years * 24 : e.turns || 144, year: e.year, month: e.month || 1, half: 0, sides: [], cur: 0, units: [], cities: [], gens: {}, wx: 'clear', wxs: 'clear', log: [], over: null, nid: 1, rel: {}, offers: [], news: [], captives: {}, opts: Object.assign({ fog: true, fatigue: true, diff: 1 }, opts || {}) };
    delete g.opts.seed; delete g.opts.years; g._M = M; g._setup = 1;
    /* powers marked whatif never existed that year: they join only when the player picks one of them, and take their towns from the real owners */
    if (!e.facs[fid]) throw new Error(eraId + ': no power ' + fid);
    const wis = Object.keys(e.facs).filter((f) => e.facs[f].whatif), wOn = wis.includes(fid), ids = [fid].concat(Object.keys(e.facs).filter((f) => f !== fid && (wOn || !wis.includes(f))), 'local');
    const owner = {}, land = (k) => { if (!S.INDIA.CITIES[k]) throw new Error(eraId + ': unknown town ' + k); return k; }, taken = {};
    if (wOn) for (const f of wis) for (const c of e.facs[f].own.split(' ')) taken[land(c)] = 1;
    ids.forEach((f, k) => { if (f !== 'local') for (const c of e.facs[f].own.split(' ')) { if (taken[c] && !wis.includes(f)) continue; if (owner[land(c)] !== undefined) throw new Error(eraId + ': town owned twice ' + c); owner[c] = k; } });
    const purse = (x) => S.clamp(Math.round(150 + S.sum((x.own || '').split(' '), (c) => (c ? BASE[S.townSize(c, e.year)] : 0)) * 1.1), 200, 700);
    ids.forEach((f, k) => { const x = e.facs[f] || {}; g.sides.push({ f, n: x.n || S.FAC[f].n, human: f === fid, alive: true, gold: x.gold === undefined ? purse(x) : x.gold, horse: 4, elep: 2, powder: 6, cap: x.cap || (x.own || '').split(' ')[0], pers: x.pers || S.FAC[f].pers, rep: 70, wear: 0, sub: x.sub || 0, unpaid: 0, lord: null, trib: 0, cic: f === 'local' ? null : S.chiefOf(e, f), lost: 0, startCities: 0 }); });
    const L = ids.length - 1;
    for (const c of M.cities) {
      const size = S.townSize(c.id, e.year), nm = S.townName(c.id, e.year), own = owner[c.id] === undefined ? L : owner[c.id], w = c.w * 40, garm = Math.round(18 + size * 8 + c.w * 6);
      g.cities.push({ id: c.id, n: nm, i: c.i, size, wm: w, w, own, orig: own, gar: own === L ? garm : garm * 0.8, garm, food: size + c.w * 3 + 3, foodm: size + c.w * 3 + 3, port: c.port, horse: c.horse, ele: c.ele, salt: c.salt, men: size * 22, unrest: 0 });
    }
    S.index(g);
    /* an old empire can hold what it already has; hold below 1 marks one that is coming apart */
    g.sides.forEach((s, k) => { s.startCities = S.citiesOf(g, k).length; s.hold = Math.round(s.startCities * ((e.facs[s.f] || {}).hold || 1.06)); });
    for (let a = 0; a < L; a++) for (let b = a + 1; b < L; b++) g.rel[S.relKey(a, b)] = { st: 'peace', until: 0, base: 0, why: [], acc: [], ws: 0, since: 0 };
    const sx = (f) => ids.indexOf(f);
    for (const r of e.rels || []) { const a = sx(r[0]), b = sx(r[1]); if ((a < 0 || b < 0) && (wis.includes(r[0]) || wis.includes(r[1]))) continue; if (a < 0 || b < 0) throw new Error(eraId + ': bad relation ' + r); const q = S.rel(g, a, b); if (typeof r[2] === 'number') q.base = r[2]; else { q.st = r[2]; if (r[2] === 'war') { q.base = r[3] || -25; q.since = 1; } else q.base = r[3] || 25; if (r[2] === 'nap') q.until = 30; if (r[2] === 'ally') q.until = 44; } }
    for (const v of e.vassals || []) { const a = sx(v[0]), b = sx(v[1]); if ((a < 0 || b < 0) && (wis.includes(v[0]) || wis.includes(v[1]))) continue; if (a < 0 || b < 0) throw new Error(eraId + ': bad vassal ' + v); g.sides[a].lord = b; g.sides[a].trib = v[2] || 0.2; g.sides[a].auto = v[3] || 0; const q = S.rel(g, a, b); q.st = 'ally'; q.base = 15; }
    /* a power that already rules most of the land has to do more than sit still to win */
    const all0 = S.sum(g.cities, (c) => c.size); g.sides.forEach((s, k) => { if (s.f === 'local') return; const st = S.standing(g, k); s.goal = S.clamp(Math.max(0.62, st.own / all0 + 0.14), 0, 0.92); s.goal2 = S.clamp(Math.max(0.8, (st.own + st.vas) / all0 + 0.12), 0, 0.96); });
    S.claimGens(g);
    /* armies in proportion to land */
    for (let k = 0; k < L; k++) {
      const x = e.facs[ids[k]], cs = S.citiesOf(g, k), n = Math.max(3, Math.round((S.sum(cs, (c) => c.size) * 0.42 + 2) * (x.mil || 1)));
      const order = S.by(cs, (c) => -c.size * 2 - (c.id === g.sides[k].cap ? 4 : 0));
      if (x.u) for (const q of x.u.split(';')) { const [t, cid] = q.trim().split(' '), c = S.city(g, cid), i = S.freeNear(g, c.i, t, 4); if (i >= 0) S.newUnit(g, k, t, i); }
      for (let j = 0; j < n; j++) { const c = order[j % order.length], t = S.ai.pickTroop(g, k, c, true); if (!t) continue; const i = S.freeNear(g, c.i, t, 3); if (i >= 0) S.newUnit(g, k, t, i); }
      S.fillGeneralsFor(g, k);
    }
    /* independent chiefs hold their own towns */
    for (const c of S.citiesOf(g, L)) if (S.hash(c.i, e.year, 5) < 0.6) { const r = S.roster('local', e.year), t = S.pick(g, Object.keys(r).filter((q) => q !== 'train' && !S.placeOf(c, q, e.year).no)); if (!g._at[c.i]) S.newUnit(g, L, t, c.i, { q: 1 }); }
    /* A town on the map stands for a wide country. What the ruler draws from the villages, forests and customs posts around the first towns pays for the army the power really kept, and goes with those towns. */
    g.sides.forEach((s, k) => { if (s.f === 'local') return; const inc = S.sum(S.citiesOf(g, k), (c) => BASE[c.size] * (c.port ? 1.3 : 1)), up = S.sum(S.unitsOf(g, k), (u) => U[u.t].up * 1.25); s.home = Math.round(S.clamp(up * 0.97 - inc * (1 - (s.lord !== null ? s.trib : 0)) - s.sub * 0.8, 0, 12 + inc)); });
    g._setup = 0; S.rollWeather(g); S.refresh(g); S.startSide(g);
    S.log(g, 'The struggle for India begins: ' + e.name + '.', 0, 'event'); g.chron = { s: g.cities.map((c) => c.own), t: g.turn, d: [] }; return g;
  };
  /* the chronicle: who held each town at the start, then every change as turn, town, new owner. Saves from before it existed begin it now. */
  S.ownAt = (ch, turn) => { const o = ch.s.slice(); for (let k = 0; k < ch.d.length && ch.d[k] <= turn; k += 3) o[ch.d[k + 1]] = ch.d[k + 2]; return o; };
  S.chronicle = (g) => { if (!g.chron) g.chron = { s: g.cities.map((c) => c.own), t: g.turn, d: [] }; const H = g.chron, o = S.ownAt(H, 1e9); g.cities.forEach((c, k) => { if (o[k] !== c.own) { if (k >= H.s.length) H.s[k] = c.own; else H.d.push(g.turn, k, c.own); } }); };
  S.fillGeneralsFor = (g, k) => { const h = g.sides[k].human; g.sides[k].human = false; S.fillGenerals(g, k); g.sides[k].human = h; };

  /* cached per round: borders and strength */
  S.refresh = (g) => {
    const M = g._M;
    if (!M.provAdj) { const A = {}; for (let i = 0; i < M.n; i++) { const p = M.prov[i]; if (p < 0) continue; for (const j of S.neighbors(M, i)) { const q = M.prov[j]; if (q >= 0 && q !== p) { (A[p] = A[p] || {})[q] = 1; } } } M.provAdj = A; }
    const B = {}; for (const p in M.provAdj) for (const q in M.provAdj[p]) { const a = g.cities[p].own, b = g.cities[q].own; if (a !== b) { (B[a] = B[a] || {})[b] = (B[a][b] || 0) + 1; } }
    g._brd = B; g._str = g.sides.map((s, k) => (s.alive ? S.sidePower(g, k) + S.sum(S.citiesOf(g, k), (c) => c.size) * 0.35 : 0));
    const tot = S.sum(g._str.slice(0, -1), (x) => x) || 1; g._share = g._str.map((x) => x / tot);
  };
  S.border = (g, a, b) => { if (!g._brd) S.refresh(g); return (g._brd[a] && g._brd[a][b]) || 0; };
  S.strength = (g, s) => { if (!g._str) S.refresh(g); return g._str[s]; };
  S.warsOf = (g, s) => g.sides.map((x, k) => k).filter((k) => k !== s && g.sides[k].alive && g.sides[k].f !== 'local' && S.hostile(g, s, k));

  /* ---- revenue ---- */
  S.cityIncome = (g, c) => {
    let v = BASE[c.size] * HARVEST[g.month];
    if (c.port) v += BASE[c.size] * (S.season(g.month) === 'monsoon' && g._M.westSea(c.i) ? 0 : 0.4);
    v *= 1 - c.unrest / 125; if (c.sg) v *= 0.1; return v;
  };
  /* ---- the account book. Every change of the player's gold is written down with its reason, so nothing disappears unseen.
     Call it after the change. Anything that slipped past shows up as "Not accounted for". ---- */
  S.book = (g, s, x, v) => {
    const sd = g.sides[s]; if (!sd || !sd.human || g.mode !== 'conquest') return; const L = (sd.book = sd.book || []), put = (x, v) => { if (Math.abs(v) < 0.005) return; const o = L.find((q) => q.t === g.turn && q.x === x); if (o) o.v += v; else L.push({ t: g.turn, d: S.dateText(g), x, v }); };
    if (sd.bal !== undefined) put('Not accounted for', Math.round((sd.gold - sd.bal - v) * 100) / 100); put(x, v); sd.bal = sd.gold; while (L.length && g.turn - L[0].t > 6) L.shift();
  };
  S.budget = (g, s) => {
    const sd = g.sides[s], inc = S.sum(S.citiesOf(g, s), (c) => S.cityIncome(g, c)), up = S.sum(g.units, (u) => (u.s === s ? U[u.t].up * 1.25 : 0)); let trib = 0, pay = 0;
    if (sd.lord !== null) pay = inc * sd.trib; g.sides.forEach((x, k) => { if (x.alive && x.lord === s) trib += S.sum(S.citiesOf(g, k), (c) => S.cityIncome(g, c)) * x.trib; });
    const aid = !sd.human && sd.f !== 'local' ? inc * [-0.12, 0, 0.22][g.opts.diff] : 0; const sub = (sd.sub || 0) * (S.season(g.month) === 'monsoon' ? 0.4 : 1), home = sd.home ? sd.home * Math.min(1, S.citiesOf(g, s).filter((c) => c.orig === s && !c.sg).length / (sd.startCities || 1)) : 0; return { inc, up, trib, pay, aid, sub, home, net: inc + trib + aid + sub + home - up - pay };
  };
  S.startConquestSide = (g, s) => {
    const sd = g.sides[s]; if (sd.f === 'local') { for (const c of S.citiesOf(g, s)) c.men = Math.min(c.size * 25, c.men + 1); return; }
    for (const q of S.dues(g, s)) { sd.dues = sd.dues || {}; sd.dues[q.k] = (sd.dues[q.k] || 0) + q.pay; }
    const b = S.budget(g, s), lender = sd.lord !== null ? g.sides[sd.lord].n : ''; for (const [x, v] of [['Revenue of ' + S.MONTHS[g.month - 1], b.inc], ['Tribute from vassals', b.trib], ['Countryside and customs', b.home], ['Remittances from home', b.sub], ['Aid', b.aid], ['Tribute to ' + lender, -b.pay], ['Pay and supplies', -b.up]]) { sd.gold += v; S.book(g, s, x, v); } sd.last = b;
    /* the treasury never goes below nothing. What it cannot pay is owed to the army, and paid first when money comes in */
    if (sd.gold < 0) { const v = -sd.gold; sd.gold = 0; sd.owed = Math.min(300, (sd.owed || 0) + v); S.book(g, s, 'Pay that could not be paid', v); } else if (sd.owed) { const v = Math.min(sd.owed, sd.gold); sd.gold -= v; sd.owed = sd.owed - v < 0.5 ? 0 : sd.owed - v; S.book(g, s, 'Back pay to the army', -v); }
    const nC = S.citiesOf(g, s).length, over = Math.max(0, nC - Math.max(26, sd.hold || 0)) * 0.1 * (0.35 + sd.wear / 40), capC = S.city(g, sd.cap), era = S.ERAS[g.id].facs[sd.f], frail = era && era.hold < 1 ? (1 - era.hold) * 10 : 0;
    for (const c of S.citiesOf(g, s)) {
      c.men = Math.min(c.size * 30, c.men + c.size * 0.62 * (1 - c.unrest / 110) * (c.sg ? 0 : 1)); c.made = 0;
      if (c.horse) sd.horse += 0.35 * c.size; if (c.ele) sd.elep += 0.14 * c.size; if (c.salt) sd.powder += 0.7 * c.size; if (c.port) { sd.powder += 0.25 * c.size; if (!(S.season(g.month) === 'monsoon' && g._M.westSea(c.i))) sd.horse += 0.12 * c.size; }
      const v = g._at[c.i], held = v && v.s === s; c.unrest = S.clamp(c.unrest - (held ? 5 : 2.2) + (over && !held && capC && S.dist(g._M, c.i, capC.i) > 10 ? over : 0) + (frail && !held && c.orig === s && capC && S.dist(g._M, c.i, capC.i) > 7 ? frail * (0.55 + 0.9 * S.hash(c.i, 7, 3)) : 0), 0, 100);
      if (c.unrest > (c.orig !== s ? 55 : 78) && !held && S.chance(g, (c.unrest - 45) / 420)) S.revolt(g, c);
    }
    sd.horse = Math.min(40, sd.horse); sd.elep = Math.min(20, sd.elep); sd.powder = Math.min(80, sd.powder);
    if (sd.owed > 0) {
      sd.unpaid++; if (sd.unpaid === 1) { S.log(g, sd.n + ' cannot pay its soldiers.', s, 'bad'); if (sd.human) g.news.push('The treasury is empty and ' + Math.ceil(sd.owed) + ' gold of pay is owed to your army. After three turns unpaid, units may mutiny. Realm shows where the money went.'); }
      if (sd.unpaid >= 3) { const us = S.unitsOf(g, s).filter((u) => !u.gen || S.has(S.gen(u), 'fickle')); if (us.length && S.chance(g, 0.5)) { const u = S.pick(g, us); S.log(g, 'Unpaid ' + U[u.t].n + ' of ' + sd.n + ' have mutinied and gone home.', s, 'bad'); S.destroyUnit(g, u, {}, false); } }
    } else sd.unpaid = 0;
    const wars = S.warsOf(g, s).length; sd.wear = S.clamp(sd.wear + (wars ? 0.55 + wars * 0.2 : -2.2), 0, 100);
    for (const id in g.gens) { const q = g.gens[id]; if (q.s === s && q.st === 'wounded' && q.back <= g.turn) { q.st = 'free'; if (sd.human) S.log(g, S.GEN[id].n + ' has recovered and is ready to serve.', s, 'good'); } }
  };
  S.revolt = (g, c) => {
    const old = c.own, L = g.sides.length - 1, to = g.sides[c.orig].alive && c.orig !== old ? c.orig : L; c.own = to; c.gar = c.garm * 0.7; c.unrest = 15;
    S.log(g, c.n + ' has risen against ' + g.sides[old].n + (to === L ? ' and declared for its own chiefs.' : ' and gone back to ' + g.sides[to].n + '.'), old, 'bad'); S.afterLoss(g, old, to);
  };

  /* ---- recruiting ---- */
  S.cost = (g, s, t, c) => {
    const k = U[t], r = S.roster(g.sides[s].f, g.year)[t]; if (!r) return null; const sd = g.sides[s], h = k.h || 0, e = k.e || 0, p = k.p || 0;
    const mh = Math.max(0, h - Math.floor(sd.horse)), me = Math.max(0, e - Math.floor(sd.elep)), mp = Math.max(0, p - Math.floor(sd.powder));
    return { gold: Math.round(k.g * S.placePrice(c, t, g.year, r.k) + mh * 45 + me * 110 + mp * 18), men: k.men, h, e, p, bought: { h: mh, e: me, p: mp }, q: r.q };
  };
  S.waterAt = (g, c) => c.port || g._M.riv[c.i] === 2 || S.neighbors(g._M, c.i).some((i) => g._M.riv[i] === 2);
  S.canRecruit = (g, s, c, t) => {
    if (c.own !== s) return 'Not your city'; if (c.sg) return 'Under siege'; if (c.unrest > 60) return 'The town is in unrest'; const k = S.cost(g, s, t, c); if (!k) return 'Not available'; const at = S.placeOf(c, t, g.year); if (at.no) return at.no;
    if ((c.made || 0) >= (c.size >= 4 ? 2 : 1)) return 'Already raising troops this turn'; if (U[t].c === 'nav' && !S.waterAt(g, c)) return 'Needs a port or great river'; if ((t === 'india' || t === 'cruiser') && !c.port) return 'Needs a seaport'; if (t === 'euro' && !c.port && g.year < 1850) return 'Europeans land only at ports'; if ((t === 'tank' || t === 'acar') && c.size < 2) return 'Needs a larger town';
    if (c.men < k.men) return 'Not enough men'; if (g.sides[s].gold < k.gold) return 'Not enough gold'; if (S.freeNear(g, c.i, t, 2) < 0) return 'No room'; return '';
  };
  S.recruit = (g, s, c, t) => {
    if (S.canRecruit(g, s, c, t)) return null; const k = S.cost(g, s, t, c), sd = g.sides[s], i = S.freeNear(g, c.i, t, 2);
    sd.gold -= k.gold; S.book(g, s, 'Raised ' + U[t].n + ' at ' + c.n, -k.gold); c.men -= k.men; sd.horse -= k.h - k.bought.h; sd.elep -= k.e - k.bought.e; sd.powder -= k.p - k.bought.p; c.made = (c.made || 0) + 1;
    const u = S.newUnit(g, s, t, i, { mor: 70, act: true, mp: 0 }); u.mv = 1; return u;
  };
  S.fortCost = (c) => 70 + (c.wm / 40) * 70; S.canFortify = (g, s, c) => (c.own !== s ? 'Not your city' : c.wm >= 120 ? 'Walls are already the strongest' : c.sg ? 'Under siege' : c.fort === g.turn ? 'Already building' : g.sides[s].gold < S.fortCost(c) ? 'Not enough gold' : '');
  S.fortify = (g, s, c) => { if (S.canFortify(g, s, c)) return false; const v = S.fortCost(c); g.sides[s].gold -= v; S.book(g, s, 'Walls of ' + c.n, -v); c.wm += 40; c.fort = g.turn; c.garm += 6; c.foodm += 3; return true; };
  S.disband = (g, u) => { if (u.gen) S.assignGen(g, u.gen, null); const p = g._M.prov[u.i], c = p >= 0 ? g.cities[p] : null; if (c && c.own === u.s) c.men += U[u.t].men * 0.6 * u.hp / U[u.t].hp; S.removeUnit(g, u); };

  /* ---- war results ---- */
  S.onKill = (g, a, d) => { const r = S.rel(g, a.s, d.s); g.sides[d.s].wear = Math.min(100, g.sides[d.s].wear + 1.6); if (r) r.ws += (a.s < d.s ? 1 : -1) * 3; if (U[d.t].c === 'art' || U[d.t].c === 'sup') { g.sides[a.s].gold += 25; S.book(g, a.s, 'Captured guns and baggage', 25); } };
  S.onCapture = (g, c, old, s, u, peaceful) => {
    const sd = g.sides[s], ex = g.sides[old]; c.unrest = c.orig === s ? 5 : peaceful ? 25 : 45; c.sg = false; c.men *= 0.4; const loot = Math.round(BASE[c.size] * (peaceful ? 1 : 3) * (c.id === ex.cap ? 2 : 1)); sd.gold += loot; S.book(g, s, 'Taken in ' + c.n, loot); if (ex.f !== 'local') { const v = Math.min(Math.max(0, ex.gold), loot * 0.5); ex.gold -= v; S.book(g, old, 'Lost with ' + c.n, -v); }
    const r = S.rel(g, s, old); if (r) r.ws += (s < old ? 1 : -1) * (4 + c.size * 4); ex.wear = Math.min(100, ex.wear + 3 + c.size * 1.5);
    if (c.id === ex.cap && ex.f !== 'local') { S.log(g, c.n + ', capital of ' + ex.n + ', has fallen!', s, 'event'); for (const v of g.units) if (v.s === old) v.mor = Math.max(0, v.mor - 12); const n = S.best(S.citiesOf(g, old), (q) => q.size + q.wm / 60); if (n) ex.cap = n.id; ex.wear = Math.min(100, ex.wear + 10); }
    S.afterLoss(g, old, s); g._brd = null; g._str = null;
  };
  S.afterLoss = (g, old, by) => { if (g.sides[old].f !== 'local' && g.sides[old].alive && !S.citiesOf(g, old).length) S.eliminate(g, old, by); };
  S.eliminate = (g, s, by) => {
    const sd = g.sides[s]; sd.alive = false; S.log(g, sd.n + ' is no more.', by, 'event'); g.news.push(sd.n + ' has been destroyed.');
    for (const id of S.gensForSide(g, s)) { const G = S.GEN[id], st = g.gens[id]; if (st && ['dead', 'captive'].includes(st.st)) continue; const joins = by !== s && g.sides[by] && g.sides[by].f !== 'local' && G.loy < 88 && S.chance(g, 0.75 - G.loy / 160); g.gens[id] = joins ? { st: 'free', s: by } : { st: 'dead', s }; if (joins && g.sides[by].human) S.log(g, G.n + ' has entered your service.', by, 'good'); }
    for (const u of S.unitsOf(g, s)) S.removeUnit(g, u);
    g.sides.forEach((x, k) => { if (x.lord === s) { x.lord = null; x.trib = 0; } const r = k !== s && S.rel(g, k, s); if (r) { r.st = 'peace'; r.acc = []; } });
  };
  S.onGeneralLost = (g, id, how, s) => { if (how === 'captive') { const foe = S.warsOf(g, s); g.gens[id].by = foe.length ? S.best(foe, (k) => S.strength(g, k)) : -1; } };

  /* ---- calendar ---- */
  S.rollWeather = (g) => {
    const m = g.month, r = S.rnd(g); g.wx = m >= 6 && m <= 9 ? (r < 0.62 ? 'rain' : r < 0.78 ? 'storm' : 'clear') : m >= 4 && m <= 5 ? (r < 0.6 ? 'heat' : r < 0.7 ? 'dust' : 'clear') : m === 10 ? (r < 0.25 ? 'rain' : 'clear') : m === 12 || m === 1 ? (r < 0.15 ? 'fog' : 'clear') : 'clear'; g.wxs = S.rnd(g) < 0.6 ? 'rain' : 'clear';
  };
  S.dateText = (g) => (g.mode === 'battle' ? S.MONTHS[g.month - 1] + ' ' : (g.half ? 'Late ' : 'Early ') + S.MONTHS[g.month - 1] + ' ') + S.yearText(g.year);
  S.conquestRound = (g) => {
    S.chronicle(g); g.half ^= 1; if (!g.half) { g.month++; if (g.month > 12) { g.month = 1; g.year += g.year === -1 ? 2 : 1; S.newYear(g); } }
    S.rollWeather(g); S.refresh(g); S.driftRelations(g);
    if (g.month === 6 && !g.half) g.news.push('The monsoon has broken. Marches are slow, ' + (g.year > 1450 ? 'powder is damp' : 'bowstrings are slack') + ' and strangers fall sick in the delta.');
    /* chance events */
    if (S.chance(g, 0.09)) {
      const k = S.pick(g, g.sides.map((s, i) => i).filter((i) => g.sides[i].alive && g.sides[i].f !== 'local')), c = S.pick(g, S.citiesOf(g, k)), sd = g.sides[k]; if (c) {
        const q = S.rnd(g); let x;
        if (q < 0.25 && g.month >= 8) { c.unrest += 25; c.men *= 0.7; x = 'The rains have failed around ' + c.n + '. Prices rise and people leave their fields.'; } else if (q < 0.45) { sd.gold += 60; S.book(g, k, 'Rich harvest at ' + c.n, 60); x = 'A rich harvest around ' + c.n + ' fills the treasury of ' + sd.n + '.'; } else if (q < 0.6) { c.men *= 0.6; const u = g._at[c.i]; if (u) u.hp *= 0.85; x = 'Fever has struck ' + c.n + '.'; } else if (q < 0.8) { sd.horse += 5; x = 'A large horse caravan has reached ' + c.n + '.'; } else if (q < 0.9) { c.unrest += 18; x = 'Revenue disputes have led to riots in ' + c.n + '.'; } else { sd.gold += 90; S.book(g, k, 'Bankers of ' + c.n, 90); x = 'Bankers of ' + c.n + ' have offered ' + sd.n + ' a loan on easy terms.'; }
        S.log(g, x, k, 'event'); if (sd.human) g.news.push(x); if (S.hardship && /^(The rains have failed|Fever)/.test(x)) S.hardship(g, c);
      }
    }
    if (g.offers) g.offers = g.offers.filter((o) => o.until >= g.turn && g.sides[o.from].alive);
    S.checkConquest(g, true);
  };
  S.newYear = (g) => {
    for (const G of S.GEN_LIST) if (G.to === g.year - 1) {
      const st = g.gens[G.id], s = st && st.s !== undefined ? st.s : g.sides.findIndex((x) => x.alive && x.f !== 'local' && S.eraGens(S.ERAS[g.id], x.f, G.to).includes(G)); if (s < 0 || (st && st.st === 'dead')) continue;
      if (st && st.u && g._byId[st.u]) g._byId[st.u].gen = null; g.gens[G.id] = { st: 'dead', s }; if (g.sides[s].human) g.news.push(G.n + ', ' + G.title + ', has died.'); S.log(g, G.n + ' has died.', s, 'gen');
    }
    S.claimGens(g); for (const G of S.GEN_LIST) if (G.from === g.year) g.sides.forEach((x, k) => { if (x.human && x.alive && g.gens[G.id] && g.gens[G.id].s === k && S.eraGens(S.ERAS[g.id], x.f, g.year).includes(G)) g.news.push(G.n + ', ' + G.title + ', has come of age and joins your commanders.'); });
  };

  /* ---- standing and victory ---- */
  S.standing = (g, s) => { const own = S.sum(S.citiesOf(g, s), (c) => c.size); let v = 0; g.sides.forEach((x, k) => { if (x.alive && x.lord === s) v += S.sum(S.citiesOf(g, k), (c) => c.size); }); return { own, vas: v, tot: own + v * 0.7 }; };
  S.checkConquest = (g, round) => {
    if (g.over || g._setup) return; const all = S.sum(g.cities, (c) => c.size); const h = g.sides.findIndex((s) => s.human);
    if (h >= 0 && !g.sides[h].alive) { g.over = { win: false, grade: 0, why: 'Your realm has been destroyed' }; return; } if (!round) return;
    g.sides.forEach((s, k) => { if (g.over || !s.alive || s.f === 'local') return; const st = S.standing(g, k); let w = ''; const need = s.goal || 0.62, both = s.goal2 || 0.8; if (st.own >= all * need) w = 'Domination: ' + s.n + ' rules most of India'; else if (k === h && g.turn > 48 && st.own >= all * Math.min(0.4, need) && st.own + st.vas >= all * both) w ='Hegemony: the princes of India obey ' + s.n; if (!w && h >= 0 && k !== h && st.own >= all * (need - 0.12) && !(s.warned > g.turn)) { s.warned = g.turn + 12; g.news.push(s.n + ' rules ' + Math.round(100 * st.own / all) + '% of India. If they take ' + Math.ceil(all * need - st.own) + ' more points of land, the struggle is over and you have lost.'); } if (w) g.over = { win: k === h, winner: k, grade: k === h ? (g.turn < (g.limit || 288) * 0.6 ? 3 : 2) : 0, why: w }; });
    if (!g.over && g.limit && g.turn > g.limit) { const r = S.by(g.sides.map((s, k) => k).filter((k) => g.sides[k].alive && g.sides[k].f !== 'local'), (k) => -S.standing(g, k).tot), p = r.indexOf(h); g.over = { win: p === 0, winner: r[0], place: p + 1, grade: p === 0 ? 1 : 0, why: 'The years have run out. ' + g.sides[r[0]].n + ' is the greatest power in India' }; }
  };
})();
