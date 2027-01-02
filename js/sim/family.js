/* Houses, marriages, vassal dues and giving up a whole realm */
(function () {
  'use strict';
  const S = window.SAM;
  const num = (t) => { const c = t[0] === 'c', v = parseInt(c ? t.slice(1) : t, 10); return isNaN(v) ? null : { v, c }; };
  /* a tree as a flat list in reading order: {n, w, d: depth, up: index of the parent, b, e, wed: [{n, f}]} */
  const grow = (H) => {
    if (H.L) return H.L; const at = []; H.L = [];
    for (const q of H.t.trim().split('\n')) { const m = q.match(/^(\.*)(\*?)([^|]*)\|?([^|]*)\|?([^|]*)/), d = m[1].length, y = m[4].split(':'); at[d] = H.L.length; H.L.push({ n: m[3].trim().replace(/'/g, '’'), w: !!m[2], d, up: d ? at[d - 1] : -1, b: num(y[0] || ''), e: num(y[1] || ''), wed: m[5].split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const p = x.split('@'); return { n: p[0].replace(/'/g, '’'), f: p[1] || '' }; }) }); }
    return H.L;
  };
  S.housesOf = (f, year) => S.HOUSES.filter((H) => H.f.split(' ').includes(f) && year >= H.from && year <= H.to).map((H) => ({ n: H.n, L: grow(H) }));
  /* in the war of 1658 the court of Bengal is that of Shah Shuja, a Mughal prince */
  S.houseAt = (g, k) => S.housesOf(g.id === 'e1658' && g.sides[k].f === 'bengal' ? 'mughal' : g.sides[k].f, g.year);
  /* where several courts share one family, each speaks only for its own ruler and that ruler’s descendants */
  const branch = (g, k, H) => { const id = S.rulerOf && S.rulerOf(g, k), at = id ? H.L.findIndex((p) => p.n === S.GEN[id].n) : -1; if (at < 0 || !g.sides.some((x, j) => j !== k && x.alive && S.houseAt(g, j).some((q) => q.n === H.n))) return H.L; return H.L.filter((p, i) => { while (i > at) i = H.L[i].up; return i === at; }); };
  S.hasHouse = (g, k) => !S.NO_HOUSE.includes(g.sides[k].f);
  /* nobody is shown before they are born. Where no birth is known, a life of sixty years is assumed */
  S.bornBy = (p, year) => (p.b ? p.b.v <= year : p.e ? p.e.v - 60 <= year : true); S.aliveIn = (p, year) => S.bornBy(p, year) && (!p.e || p.e.v >= year);
  const wedded = (g) => { const L = []; for (const k in g.rel) for (const q of g.rel[k].kins || []) L.push(q.bride, q.groom); return L; };
  /* grown men and women of a house who are free to marry and whose names are known. Nobody under eighteen. */
  S.freeKin = (g, k, woman) => { if (!S.hasHouse(g, k) || g.year > 1900) return []; const used = wedded(g), out = []; for (const H of S.houseAt(g, k)) for (const p of branch(g, k, H)) { if (p.w !== woman || !p.b || !S.aliveIn(p, g.year) || !/^[A-Z]/.test(p.n) || used.includes(p.n)) continue; const age = g.year - p.b.v; if (age < (p.b.c ? 21 : 18) || age > (woman ? 42 : 55) || (woman && p.wed.length)) continue; out.push(p.n); } return out; };
  /* who would marry whom. from: the court that gives the bride */
  S.match = (g, a, b, from) => {
    const other = from === a ? b : a, w = S.freeKin(g, from, true), m = S.freeKin(g, other, false), ru = S.rulerOf ? S.rulerOf(g, other) : null, house = (k) => g.sides[k].n, name = ru && S.GEN[ru].n;
    return { from, bride: w[0] || 'a daughter of ' + house(from), groom: (name && m.includes(name) ? name : m[0]) || 'a prince of ' + house(other), known: !!w[0] };
  };
  S.brideFrom = (g, a, b) => (S.freeKin(g, b, true).length || !S.freeKin(g, a, true).length ? b : a);
  S.kinOf = (g, a, b) => { const r = S.rel(g, a, b); return (r && r.kins) || []; };
  S.oneHouse = (g, a, b) => { const A = S.houseAt(g, a).map((q) => q.n); return S.houseAt(g, b).some((q) => A.includes(q.n)); };
  S.canMarry = (g, a, b) => !S.oneHouse(g, a, b) && S.hasHouse(g, a) && S.hasHouse(g, b) && !S.kinOf(g, a, b).some((q) => g.turn - q.t < 72);
  S.wed = (g, a, b, from) => { const r = S.rel(g, a, b), m = S.match(g, a, b, from); (r.kins = r.kins || []).push({ t: g.turn, y: g.year, from: m.from, bride: m.bride, groom: m.groom }); return m; };

  /* ---- what each vassal pays: [{k, inc, rate, pay, sum}] ---- */
  S.dues = (g, s) => g.sides.map((x, k) => k).filter((k) => g.sides[k].alive && g.sides[k].lord === s).map((k) => { const x = g.sides[k], inc = S.sum(S.citiesOf(g, k), (c) => S.cityIncome(g, c)); return { k, inc, rate: x.trib, pay: inc * x.trib, sum: ((g.sides[s].dues || {})[k] || 0) }; });

  /* ---- a ruler gives up throne, towns, army and treasury, and the family lives ---- */
  S.capitulate = (g, v, w, pension) => {
    const V = g.sides[v], W = g.sides[w], n = S.citiesOf(g, v).length, men = S.unitsOf(g, v).length, loot = Math.max(0, Math.floor(V.gold)); pension = Math.min(Math.max(0, pension || 0), Math.max(0, W.gold));
    for (const u of S.unitsOf(g, v)) { u.s = w; u.mor = Math.min(u.mor, 45); u.act = true; u.mp = 0; if (u.gen) { if (S.GEN[u.gen].loy < 88) g.gens[u.gen] = { st: 'unit', u: u.id, s: w }; else { g.gens[u.gen] = { st: 'dead', s: v, out: 1 }; u.gen = null; } } }
    for (const id of S.gensForSide(g, v)) { const q = g.gens[id]; if (q && ['dead', 'captive', 'unit'].includes(q.st)) continue; g.gens[id] = S.GEN[id].loy < 70 ? { st: 'free', s: w } : { st: 'dead', s: v, out: 1 }; }
    for (const c of S.citiesOf(g, v)) { c.own = w; c.unrest = c.orig === w ? 0 : 22; c.sg = false; }
    W.gold += loot; S.book(g, w, 'Treasury of ' + V.n, loot); W.gold -= pension; S.book(g, w, 'Pension, ' + V.n, -pension); V.gold = 0; S.book(g, v, 'Given up to ' + W.n, -loot); V.owed = 0; V.alive = false; V.lord = null; V.trib = 0; W.rep = Math.min(100, W.rep + 4);
    g.sides.forEach((x, k) => { if (x.lord === v) { x.lord = null; x.trib = 0; } const r = k !== v && S.rel(g, k, v); if (r) { r.st = 'peace'; r.acc = []; } }); if (g.offers) g.offers = g.offers.filter((q) => q.from !== v);
    S.log(g, V.n + ' has given up throne, towns and army to ' + W.n + '. The family was spared.', w, 'event'); if (!V.human && !W.human) g.news.push(V.n + ' has laid everything at the feet of ' + W.n + ' in exchange for life.');
    S.pushOut(g); S.refresh(g); if (V.human) g.over = { win: false, grade: 0, winner: w, why: 'You gave up your realm, and your family lives' }; return { n, men, loot };
  };
})();
