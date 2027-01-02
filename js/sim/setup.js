/* Builds battle maps and starting positions from compact campaign data */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;
  S.CAMPAIGNS = []; S.BATTLE = {}; S.ERAS = {}; S.ERA_LIST = [];
  S.addCampaign = (c) => { S.CAMPAIGNS.push(c); c.battles.forEach((b, i) => { if (S.BATTLE[b.id]) throw new Error('duplicate battle ' + b.id); b.camp = c.id; b.no = i; S.BATTLE[b.id] = b; }); };
  /* Regions used as shorthand in the era lists: "@bihar" means all four towns, "-tirhut" takes one away again. */
  const REG = { varendra: 'gaur pandua ekdala ghoraghat rajmahal', radha: 'murshidabad nadia satgaon bishnupur', vanga: 'jessore dhaka bakla calcutta egarasindur', bengal: '@varendra @radha @vanga sonargaon bhulua', bihar: 'patna rohtasgarh munger tirhut', awadh: 'lucknow ayodhya gorakhpur', sindh: 'bhakkar sehwan thatta', saurashtra: 'junagadh diu navanagar bhuj', gujarat: 'patan ahmedabad cambay surat @saurashtra', malwa: 'mandu ujjain raisen chanderi', konkan: 'vasai bombay janjira raigad dabhol', desh: 'devagiri ahmadnagar pune salher solapur nanded', telangana: 'golconda warangal', andhra: 'kondavidu rajahmundry masulipatnam', seema: 'kurnool penukonda udayagiri chandragiri', kannada: 'halebidu chitradurga ikkeri mangalore mysore bangalore', tondai: 'kanchi madras jinji pondicherry', cholanadu: 'thanjavur nagapattinam trichy', pandinadu: 'madurai tirunelveli ramnad', kongu: 'coimbatore salem', kerala: 'calicut cochin quilon cannanore', lanka: 'jaffna polonnaruwa kandy colombo galle trinco', odisha: 'cuttack puri balasore', kamarupa: 'kamata gauhati nagaon', burma: 'ava prome pegu' };
  const spread = (txt, id) => { const out = [], add = (w) => { if (w[0] === '@') { if (!REG[w.slice(1)]) { S.DATA_ERR.push(id + ': unknown region ' + w); return; } REG[w.slice(1)].split(' ').forEach(add); } else if (w[0] === '-') { const k = out.indexOf(w.slice(1)); if (k < 0) S.DATA_ERR.push(id + ': nothing to take away ' + w); else out.splice(k, 1); } else if (!out.includes(w)) out.push(w); }; txt.trim().split(/\s+/).forEach(add); return out.join(' '); };
  S.REGIONS = REG;
  /* The twelve ages, four starting years in each */
  S.AGES = [
    { id: 'maurya', n: 'The Mauryas', t: 'From the fall of the Nandas to the murder of the last Maurya' }, { id: 'kushan', n: 'Greeks, Sakas and Kushans', t: 'Five centuries of invaders in the north and merchants in the south' },
    { id: 'gupta', n: 'The Guptas', t: 'From Samudragupta’s great march to the Huna wars' }, { id: 'after', n: 'After the Guptas', t: 'Harsha, Shashanka, the Chalukyas, the Pallavas and the first Arabs' },
    { id: 'pala', n: 'Palas, Pratiharas, Rashtrakutas', t: 'Two centuries of war for Kannauj' }, { id: 'chola', n: 'Cholas and Ghaznavids', t: 'Empires of the sea and of the passes' },
    { id: 'delhi', n: 'Ghurids and Delhi', t: 'The making and breaking of the Delhi Sultanate' }, { id: 'sultan', n: 'Sultanates and Vijayanagara', t: 'Every province finds its own king' },
    { id: 'mughal', n: 'The Mughals', t: 'Babur, Humayun and Sher Shah, Akbar, Aurangzeb' }, { id: 'maratha', n: 'The Marathas', t: 'From Shivaji’s hills to the eve of Panipat' },
    { id: 'company', n: 'The Company', t: 'From Plassey to the Sikh wars' }, { id: 'crown', n: 'Empire and Freedom', t: 'The rising of 1857, the Raj at its height, and the war at the gates' }
  ];
  S.addEra = (e) => { if (S.ERAS[e.id]) throw new Error('era twice: ' + e.id); if (!S.AGES.some((a) => a.id === e.age)) throw new Error(e.id + ': no age'); for (const f in e.facs) { const x = e.facs[f]; if (!S.FAC[f]) { S.DATA_ERR.push(e.id + ': unknown power ' + f); delete e.facs[f]; continue; } x.own = spread(x.own, e.id + ' ' + f); if (!x.cap) x.cap = x.own.split(' ')[0]; } if (!e.facs[e.lead]) S.DATA_ERR.push(e.id + ': lead'); S.ERAS[e.id] = e; S.ERA_LIST.push(e); S.ERA_LIST.sort((a, b) => a.year - b.year || (a.month || 1) - (b.month || 1)); };
  /* Who may command for a power in a starting year. noGen: "id" bars someone from the whole era, "power:id" only from that side.
     gens on a power lends it people who are listed elsewhere, and takes them away from everybody else. */
  S.eraGens = (e, f, year) => {
    const memo = e.memo || (e.memo = {}), key = f + year; if (memo[key]) return memo[key];
    const no = e.noGen || [], lent = {}; for (const k in e.facs) if (e.facs[k].gens) for (const id of e.facs[k].gens.split(' ')) { if (!S.GEN[id]) throw new Error(e.id + ': unknown commander ' + id); (lent[id] = lent[id] || []).push(k); }
    const L = S.gensOf(f, year).filter((G) => !lent[G.id]); for (const id in lent) if (lent[id].includes(f) && S.GEN[id].from <= year && S.GEN[id].to >= year) L.push(S.GEN[id]);
    return (memo[key] = L.filter((G) => !no.includes(G.id) && !no.includes(f + ':' + G.id)));
  };

  /* the ruler or commander-in-chief: named in the era data, else the best leader the power has */
  S.chiefOf = (e, f) => { const x = e.facs[f]; if (!x) return null; if (x.cic) return x.cic; const G = S.best(S.eraGens(e, f, e.year), (q) => q.r.lead * 10 + S.sum(S.RATINGS, (k) => q.r[k])); return G ? G.id : null; };

  const pts = (s) => s.split('>').map((p) => p.split(',').map(Number));
  const linePts = (M, s) => {
    const P = pts(s), out = [];
    if (P.length === 1) return [S.idx(M, S.clamp(P[0][0], 0, M.w - 1), S.clamp(P[0][1], 0, M.h - 1))];
    for (let k = 0; k + 1 < P.length; k++) {
      const c = (p) => S.idx(M, S.clamp(p[0], 0, M.w - 1), S.clamp(p[1], 0, M.h - 1));
      for (const i of S.line(M, c(P[k]), c(P[k + 1]))) if (out[out.length - 1] !== i) out.push(i);
    }
    return out;
  };
  const cache = {};
  S.battleMap = (b) => {
    if (cache[b.id]) return cache[b.id];
    const M = S.newMap(b.size[0], b.size[1], T[b.base || 'plain']), seed = S.strSeed(b.id) & 0xffff;
    /* gentle variety so the ground never looks like a flat board */
    const mix = b.mix || ['farm', 0.2, 'forest', 0.07];
    for (let i = 0; i < M.n; i++) { const [x, y] = S.xy(M, i), v = S.noise(x / 3.1, y / 3.1, seed); let acc = 0; const h = S.noise(x / 1.7, y / 1.7, seed + 9) * 0.5 + S.hash(x, y, seed) * 0.5; for (let k = 0; k < mix.length; k += 2) { acc = mix[k + 1]; const q = (v + k * 0.17) % 1; if (q > 0.55 && h < acc * 2) { M.t[i] = T[mix[k]]; break; } } }
    for (const f of b.feat || []) {
      const a = f.split(' '), ty = a[0];
      if (ty === 'rect') { const [p, q] = [pts(a[2])[0], pts(a[3])[0]]; for (let y = p[1]; y <= q[1]; y++) for (let x = p[0]; x <= q[0]; x++) { const i = S.idx(M, x, y); if (i >= 0) M.t[i] = T[a[1]]; } continue; }
      const L = linePts(M, a[1]);
      if (ty === 'river' || ty === 'stream') { const cls = ty === 'river' ? 2 : 1; for (const i of L) if (M.t[i] !== T.sea) { M.riv[i] = Math.max(M.riv[i], cls); if (M.t[i] === T.mount || M.t[i] === T.hills || M.t[i] === T.forest) M.t[i] = T.plain; } M.rivPaths.push({ cls, name: '', path: L }); continue; }
      if (ty === 'road') { for (const i of L) { if (M.riv[i] !== 2) M.road[i] = 1; if (M.t[i] === T.mount || M.t[i] === T.peak) M.t[i] = T.hills; } M.roadPaths.push(L); continue; }
      if (ty === 'works') { for (const i of L) { M.works[i] = 1; if (M.t[i] === T.forest || M.t[i] === T.mount) M.t[i] = T.plain; } continue; }
      if (ty === 'ford') { for (const i of L) M.works[i] = 2; continue; }
      const r = a[2] === undefined ? 1 : +a[2], den = a[3] === undefined ? 0.92 : +a[3], done = {};
      for (const c of L) for (const i of S.within(M, c, Math.ceil(r))) { if (done[i]) continue; const d = S.dist(M, c, i); if (d > r) continue; done[i] = 1; const [x, y] = S.xy(M, i); if (d === 0 || S.hash(x, y, seed + 3) < den * (d === Math.ceil(r) && r > 1 ? 0.75 : 1)) { M.t[i] = T[ty]; if (ty === 'sea') M.riv[i] = 0; } }
    }
    for (const c of b.cities || []) { const i = S.idx(M, c[2], c[3]); if (M.t[i] !== T.hills) M.t[i] = T.plain; M.works[i] = 0; }
    cache[b.id] = M; return M;
  };

  const KIND = { camp: [0, 10], village: [0, 6], town: [22, 10], fort: [40, 14], city: [45, 16] };
  /* "type[:quality][@general] x,y" or "3*type x,y>x,y", separated by ";" */
  S.parseUnits = (g, s, txt) => {
    const M = g._M, made = [];
    for (const raw of txt.split(';')) {
      const q = raw.trim(); if (!q) continue;
      const m = q.match(/^(?:(\d+)\*)?([a-z]+)(?::(\d))?(?:@([a-z0-9_]+))?(?:#([a-z]+))?\s+(\S+)$/); if (!m) throw new Error('bad unit "' + q + '" in ' + g.id);
      const n = +(m[1] || 1), t = m[2]; if (!U[t]) throw new Error('unknown unit ' + t + ' in ' + g.id);
      const P = pts(m[6]), a = P[0], z = P[P.length - 1];
      for (let k = 0; k < n; k++) {
        const f = n > 1 ? k / (n - 1) : 0, x = Math.round(S.lerp(a[0], z[0], f)), y = Math.round(S.lerp(a[1], z[1], f));
        const i0 = S.idx(M, S.clamp(x, 0, M.w - 1), S.clamp(y, 0, M.h - 1)); let i = i0;
        const cl = U[t].c, bad = (j) => g._at[j] || (cl === 'nav' ? !(M.t[j] === T.sea || M.riv[j] === 2) : M.t[j] === T.sea || M.riv[j] === 2 || (S.TERRAIN[M.t[j]].cost[cl] >= 99 && !M.road[j]));
        if (bad(i)) i = S.freeNear(g, i0, t, 6); if (i < 0) throw new Error('no room for ' + q + ' in ' + g.id);
        const o = { mor: 80 }; if (m[3] !== undefined) o.q = +m[3];
        const u = S.newUnit(g, s, t, i, o); u.home = i;
        if (m[4] && k === 0) { if (!S.GEN[m[4]]) throw new Error('unknown general ' + m[4] + ' in ' + g.id); u.gen = m[4]; g.gens[m[4]] = { st: 'unit', u: u.id, s }; }
        if (m[5]) u.tag = m[5];
        made.push(u);
      }
    }
    return made;
  };

  S.BAL = {};
  /* the stronger side fields fewer regiments, never one led by a named commander */
  S.thin = (g) => { const v = Math.abs(g.bal || 0); g.rest = 1 - v; if (!v) return; const L = g.units.filter((u) => g.sides[u.s].team >= 0 && (g.sides[u.s].team !== g.sides[g.human].team) === (g.bal > 0)), n = L.length; let cut = Math.floor(v * n + 0.02), left = n; while (cut-- > 0) { const c = {}; L.forEach((u) => { if (!u.gen && !u.dead) c[u.s + u.t] = (c[u.s + u.t] || 0) + 1; }); const k = S.best(Object.keys(c), (q) => c[q]); if (!k || (c[k] < 2 && left < 8)) break; const same = L.filter((u) => !u.gen && !u.dead && u.s + u.t === k); S.removeUnit(g, same[same.length >> 1]); left--; } g.rest = Math.min(1, (1 - v) * n / left); };
  S.muster = (g, u, first) => { const foe = g.sides[u.s].team !== g.sides[g.human].team, k = first ? g.rest : 1 - Math.abs(g.bal), mine = foe ? g.bal > 0 : g.bal < 0; u.hp = Math.max(12, Math.round(u.hp * (mine ? k : 1) * (foe ? [0.85, 1, 1.08][g.opts.diff] : 1))); u.hp = Math.min(u.hp, U[u.t].hp); };

  const edgeHexes = (M, e) => { const o = []; for (let i = 0; i < M.n; i++) { const [x, y] = S.xy(M, i); if ((e.includes('W') && x === 0) || (e.includes('E') && x === M.w - 1) || (e.includes('N') && y === 0) || (e.includes('S') && y === M.h - 1)) if (M.t[i] !== T.sea) o.push(i); } return o; };

  S.newBattle = (id, opts) => {
    const b = S.BATTLE[id], M = S.battleMap(b);
    const g = { v: S.VERSION, mode: 'battle', id, seed: (opts && opts.seed) || S.strSeed(id + Date.now()), turn: 1, limit: b.turns, year: b.year, month: b.month || 1, sides: [], cur: 0, units: [], cities: [], gens: {}, wx: b.wx || 'clear', wxs: 'clear', log: [], over: null, nid: 1, rel: {}, fired: {}, opts: Object.assign({ fog: true, fatigue: true, diff: 1 }, opts || {}) };
    delete g.opts.seed; g._M = M;
    (b.cities || []).forEach((c) => { const k = KIND[c[4]], w = (c[5] || 0) * 40; g.cities.push({ id: c[0], n: c[1], i: S.idx(M, c[2], c[3]), k: c[4], wm: w, w, own: c[6], gar: c[7] === undefined ? k[0] : c[7], garm: Math.max(10, c[7] === undefined ? k[0] : c[7]), food: c[8] || k[1], foodm: c[8] || k[1], size: c[4] === 'city' ? 4 : c[4] === 'town' ? 2 : 1, port: false, unrest: 0 }); });
    b.sides.forEach((s, k) => g.sides.push({ f: s.f, n: s.n || S.FAC[s.f].n, team: s.team === undefined ? k : s.team, human: !!s.human, ai: s.ai || 'attack', cic: s.cic || null, alive: true, startHp: 0, lost: 0, passive: !!s.passive, gold: 0, edge: edgeHexes(M, s.edge || ''), also: s.also || [] }));
    S.index(g);
    b.sides.forEach((s, k) => S.parseUnits(g, k, s.u));
    const hs = g.sides.findIndex((s) => s.human); g.human = hs;
    g.sides.forEach((s, k) => { s.startHp = S.sum(g.units, (u) => (u.s === k ? u.hp : 0)); });
    b.sides.forEach((s, k) => { for (const u of g.units) if (u.s === k) { if (s.mor) u.mor = s.mor; if (s.fat) u.fat = s.fat; if (s.hp) u.hp *= s.hp; } if (s.hp) g.sides[k].startHp *= s.hp; });
    /* battle balance: the stronger side starts under strength (see data/balance.js). Difficulty touches only the enemy. */
    g.bal = opts && opts.bal !== undefined ? opts.bal : S.BAL[id] || 0; delete g.opts.bal;
    S.thin(g); g.units.forEach((u) => S.muster(g, u, true)); g.sides.forEach((s, k) => { s.startHp = S.sum(g.units, (u) => (u.s === k ? u.hp : 0)); });
    for (const u of g.units) if (g.sides[u.s].team !== g.sides[hs].team) u.mor += [-10, 0, 6][g.opts.diff];
    for (const u of g.units) { const foe = S.best(g.units.filter((v) => S.hostile(g, u.s, v.s)), (v) => -S.dist(M, u.i, v.i)); if (foe) u.face = S.dirTo(M, u.i, foe.i); }
    /* no spare generals here: enemy armies are led only by the commanders named in the battle data */
    S.startSide(g); return g;
  };
  /* Every living general of a side's faction in that year is available */
  S.gensForSide = (g, s) => {
    const sd = g.sides[s], ex = g.mode === 'conquest' ? [] : S.BATTLE[g.id].noGen || [];
    const list = (g.mode === 'conquest' ? S.eraGens(S.ERAS[g.id], sd.f, g.year) : [sd.f].concat(sd.also || []).reduce((a, f) => a.concat(S.gensOf(f, g.year)), [])).filter((G) => !ex.includes(G.id)).map((G) => G.id);
    for (const id in g.gens) if (g.gens[id].s === s && !list.includes(id) && S.GEN[id].to >= g.year) list.push(id);
    return list.filter((id) => { const st = g.gens[id]; return !st || st.s === undefined || st.s === s; });
  };
  S.genState = (g, id) => (g.gens[id] ? g.gens[id].st : 'free');
  S.freeGens = (g, s) => S.gensForSide(g, s).filter((id) => { const st = g.gens[id]; return !st || st.st === 'free' || (st.st === 'wounded' && st.back <= g.turn); });
  S.assignGen = (g, id, u) => {
    const st = g.gens[id]; if (st && st.u) { const o = g._byId[st.u]; if (o) o.gen = null; }
    if (u && u.gen && u.gen !== id) g.gens[u.gen] = { st: 'free', s: u.s };
    if (u) { u.gen = id; g.gens[id] = { st: 'unit', u: u.id, s: u.s }; } else g.gens[id] = { st: 'free', s: st ? st.s : undefined };
  };
  /* Some commanders are listed for two powers, such as Bengal and the Mughals. Whoever is offered to the player belongs to the player from
     then on, or a computer player would put him to work on its next turn. fix: an older save, where that may already have happened. */
  S.claimGens = (g, fix) => {
    const s = g.sides.findIndex((x) => x.human && x.alive); if (g.mode !== 'conquest' || s < 0) return;
    if (fix && !g.claim) for (const G of S.eraGens(S.ERAS[g.id], g.sides[s].f, g.year)) { const st = g.gens[G.id]; if (!st || !(st.s >= 0) || st.s === s || !['free', 'unit'].includes(st.st) || !S.eraGens(S.ERAS[g.id], g.sides[st.s].f, g.year).includes(G) || g.log.some((l) => JSON.stringify(l).includes(G.n + ' has betrayed'))) continue; if (st.u && g._byId[st.u]) g._byId[st.u].gen = null; g.gens[G.id] = { st: 'free', s }; }
    g.claim = 1; for (const id of S.gensForSide(g, s)) { const st = g.gens[id]; if (!st || st.s === undefined) g.gens[id] = Object.assign({ st: 'free' }, st, { s }); }
  };
  /* conquest: AI sides put spare generals to work */
  S.fillGenerals = (g, only) => {
    g.sides.forEach((sd, s) => {
      if (only !== undefined && s !== only) return; if (sd.human || !sd.alive || sd.f === 'local') return;
      const free = S.freeGens(g, s); if (!free.length) return;
      const us = g.units.filter((u) => u.s === s && !u.gen && U[u.t].c !== 'sup');
      for (const id of S.by(free, (k) => -S.GEN[k].r.lead)) {
        const G = S.GEN[id]; const u = S.best(us.filter((v) => !v.gen), (v) => S.genRating(G, U[v.t].c) * 10 + S.power(v) + (S.has(G, 'river') && U[v.t].c === 'nav' ? 6 : 0)); if (!u) break; S.assignGen(g, id, u);
      }
    });
  };
})();
