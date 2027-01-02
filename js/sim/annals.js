/* What has happened between the player and every other court, kept with the game so that rulers can speak of it. Also threats, and what they are worth.
   Notes live in rel.hist as {t, d, x}; #3 in a text stands for side 3, so one note can be told from either side. */
(function () {
  'use strict';
  const S = window.SAM, KEEP = 18, cq = (g) => g.mode === 'conquest';
  S.note = (g, a, b, x) => { if (!cq(g) || a === b || !(g.sides[a].human || g.sides[b].human)) return; const r = S.rel(g, a, b); if (!r || g.sides[a].f === 'local' || g.sides[b].f === 'local') return; (r.hist = r.hist || []).push({ t: g.turn, d: S.dateText(g), x }); if (r.hist.length > KEEP) r.hist.splice(0, r.hist.length - KEEP); };
  const tell = (g, x, me, k) => { const t = x.replace(/#(\d+)/g, (m, i) => (+i === me ? 'the player' : +i === k ? 'you' : g.sides[i] ? g.sides[i].n : 'somebody')); return t[0].toUpperCase() + t.slice(1); };
  const ago = (g, t) => { const n = g.turn - t; return n < 1 ? 'this fortnight' : n === 1 ? 'a fortnight ago' : n < 24 ? n + ' fortnights ago' : 'about ' + Math.round(n / 24) + (n < 36 ? ' year ago' : ' years ago'); };
  /* as side k would remember it, oldest first */
  S.annals = (g, me, k, n) => ((S.rel(g, me, k) || {}).hist || []).slice(-(n || 10)).map((q) => ago(g, q.t) + ': ' + tell(g, q.x, me, k));

  /* ---- the events themselves ---- */
  const wrap = (name, f) => { const was = S[name]; S[name] = function (...a) { return f(was, ...a); }; };
  const town = (g, ids) => (ids || []).map((id) => S.city(g, id).n).join(' and ');
  let deep = 0;
  wrap('declareWar', (was, g, a, b, ...z) => {
    if (!cq(g) || deep || !g.sides.some((x) => x.human)) return was(g, a, b, ...z); const H = g.sides.findIndex((x) => x.human), all = S.others(g, H), st = all.map((k) => S.rel(g, H, k).st), r = S.rel(g, a, b), old = r && r.st, kin = r && (r.kins || []).length, serf = g.sides[a].lord === b;
    deep++; try { was(g, a, b, ...z); } finally { deep--; }
    all.forEach((k, i) => { const q = S.rel(g, H, k); if (st[i] === 'war' || q.st !== 'war') return; if ((a === H && b === k) || (a === k && b === H)) { S.note(g, a, b, serf ? '#' + a + ' rebelled against #' + b : '#' + a + ' declared war on #' + b + (old === 'ally' ? ', breaking your alliance' : old === 'nap' ? ', breaking the pact you had both signed' : '') + (kin ? ', though your houses are joined by marriage' : '')); if (q.thr && q.thr.by === a) q.bluff = 0; } else S.note(g, H, k, '#' + H + ' and #' + k + ' were drawn into war with each other, when #' + a + ' attacked #' + b); });
  });
  wrap('dipDo', (was, g, a, b, act, o) => {
    o = o || {}; const before = cq(g) ? g.sides[a].gold : 0, L = g.sides[b].lord === a ? b : a; deep++; try { was(g, a, b, act, o); } finally { deep--; } if (!cq(g)) return; const moved = Math.round(Math.abs(g.sides[a].gold - before)), A = '#' + a, B = '#' + b;
    const x = { peace: () => A + ' and ' + B + ' made peace' + (moved ? ', and ' + (o.gold > 0 ? A : B) + ' paid ' + moved + ' gold' : '') + ((o.give || []).length ? ', and ' + A + ' gave up ' + town(g, o.give) : '') + ((o.take || []).length ? ', and ' + B + ' gave up ' + town(g, o.take) : ''), nap: () => A + ' and ' + B + ' signed a pact not to attack', ally: () => A + ' and ' + B + ' became allies', access: () => B + ' let the armies of ' + A + ' pass', join: () => B + ' joined ' + A + ' in the war against #' + o.x, vassal: () => B + ' bowed and became the vassal of ' + A, submit: () => A + ' bowed and became the vassal of ' + B, tribute: () => B + ' handed ' + moved + ' gold to ' + A + ' on demand', gift: () => A + ' sent ' + B + ' a gift of ' + moved + ' gold', rate: () => 'the tribute of #' + L + ' was set at ' + Math.round(g.sides[L].trib * 100) + '% of revenue', marry: () => { const q = S.kinOf(g, a, b).slice(-1)[0]; return 'your two houses were joined: ' + q.bride + ' married ' + q.groom; }, ransom: () => A + ' bought back ' + S.GEN[o.id].n + ' from ' + B + ' for ' + moved + ' gold' }[act];
    if (x) S.note(g, a, b, x());
  });
  wrap('breakTreaty', (was, g, a, b) => { const r = S.rel(g, a, b), old = r && r.st; was(g, a, b); if (r && old !== r.st) S.note(g, a, b, '#' + a + ' walked out of ' + (old === 'ally' ? 'the alliance' : 'the pact') + ' with #' + b); });
  wrap('freeVassal', (was, g, v, war) => { const L = g.sides[v].lord; was(g, v, war); if (L !== null && !war) S.note(g, v, L, '#' + L + ' released #' + v + ' from service'); });
  wrap('onCapture', (was, g, c, old, s, ...z) => { const cap = c.id === g.sides[old].cap; was(g, c, old, s, ...z); S.note(g, s, old, '#' + s + ' took ' + c.n + (cap ? ', the capital,' : '') + ' from #' + old); });
  wrap('onKill', (was, g, a, d) => { was(g, a, d); if (!cq(g) || !(g.sides[a.s].human || g.sides[d.s].human)) return; const r = S.rel(g, a.s, d.s); if (r) { r.lost = r.lost || {}; r.lost[d.s] = (r.lost[d.s] || 0) + 1; } });
  wrap('loseGeneral', (was, g, u, how, ev) => { const id = u.gen, s = u.s; was(g, u, how, ev); if (!id || !cq(g) || how === 'wounded') return; for (const j of S.warsOf(g, s)) S.note(g, j, s, S.GEN[id].n + ', a commander of #' + s + ', was ' + (how === 'dead' ? 'killed' : 'captured') + ' in the war'); });
  wrap('doPlot', (was, g, s, kind, id) => { const at = kind === 'defect' ? S.GEN[id].n : S.city(g, id).n, vic = kind === 'defect' ? -1 : S.city(g, id).own, r = was(g, s, kind, id); if (r && r.caught && vic >= 0 && vic !== s) S.note(g, s, vic, '#' + s + ' was caught plotting in ' + at); return r; });

  /* ---- how things stand on the ground between two courts, in plain words ---- */
  const near = (g, a, b, d) => { const C = S.citiesOf(g, b); let n = 0, at = null, best = 99; for (const u of S.unitsOf(g, a)) { let m = 99, c0 = null; for (const c of C) { const q = S.dist(g._M, u.i, c.i); if (q < m) { m = q; c0 = c; } } if (m <= d) { n++; if (m < best) { best = m; at = c0; } } } return { n, at }; };
  S.front = (g, me, k) => {
    const L = [], r = S.rel(g, me, k), p = near(g, me, k, 4), q = near(g, k, me, 4), us = S.unitsOf(g, k).length, them = S.unitsOf(g, me).length, war = r.st === 'war';
    L.push('Armies: the player ' + them + ' units, you ' + us); if (p.n) L.push(p.n + ' of the player’s units stand close to your towns, nearest to ' + p.at.n); else L.push('None of the player’s soldiers are near your towns'); if (q.n) L.push(q.n + ' of your units stand close to the player’s towns');
    const sg = S.citiesOf(g, k).filter((c) => c.sg).map((c) => c.n); if (sg.length) L.push('Besieged: ' + sg.slice(0, 4).join(', '));
    const held = g.cities.filter((c) => c.orig === k && c.own === me).map((c) => c.n), mine = g.cities.filter((c) => c.orig === me && c.own === k).map((c) => c.n); if (held.length) L.push('Towns that were yours and the player now holds: ' + held.slice(0, 6).join(', ')); if (mine.length) L.push('Towns that were the player’s and you now hold: ' + mine.slice(0, 6).join(', '));
    if (war) { const ws = S.warScore(g, k, me), n = g.turn - r.since; L.push('The war is ' + (n < 2 ? 'new' : n + ' fortnights old') + ' and you are ' + (ws > 25 ? 'winning clearly' : ws > 8 ? 'ahead' : ws > -8 ? 'level' : ws > -25 ? 'behind' : 'losing badly')); } if (r.lost && (r.lost[k] || r.lost[me])) L.push('Units destroyed between you: you lost ' + (r.lost[k] || 0) + ', the player lost ' + (r.lost[me] || 0));
    return L.join('. ') + '.';
  };
  /* recent news that this court would have heard: what touches it, the player or its neighbours */
  S.newsFor = (g, me, k, n) => g.log.filter((q) => g.turn - q.t <= 8 && ['event', 'war', 'city'].includes(q.k) && q.s >= 0 && (q.s === me || q.s === k || S.border(g, k, q.s))).slice(-(n || 6)).map((q) => ago(g, q.t) + ': ' + q.x);

  /* ---- a threat. Its weight comes from what stands behind it, and it fades when nothing follows ---- */
  const LASTS = 3;
  S.threatWeight = (g, by, k) => {
    const X = g.sides[k], r = S.rel(g, by, k), why = [], add = (x, v) => { v = Math.round(v); if (v) why.push([x, v]); }, ratio = (S.strength(g, by) + 0.1) / (S.strength(g, k) + 0.1), n = near(g, by, k, 4).n, pals = S.others(g, k).filter((j) => j !== by && S.rel(g, j, k).st === 'ally');
    add('Balance of strength', S.clamp((ratio - 1) * 18, -35, 40)); if (n) add('Soldiers near their towns', Math.min(24, n * 5)); if (!S.border(g, by, k) && !n) add('Your army is far away', -28); if (r.st === 'war') add('Fortunes of war', S.warScore(g, by, k) * 0.3); add('Their other wars', S.warsOf(g, k).filter((j) => j !== by).length * 6); add('Friends who would help them', -6 * Math.min(3, pals.length)); add('Threats you did not carry out', -14 * (r.bluff || 0)); add('Temper of the ruler', { honourable: -10, expansionist: -8, cautious: 8, mercantile: 6 }[X.pers] || 0);
    return { v: S.clamp(S.sum(why, (w) => w[1]), 0, 40), why };
  };
  S.talkThreat = (g, by, k) => {
    const r = S.rel(g, by, k); if (r.thr && r.thr.t === g.turn && r.thr.by === by) return Object.assign({ again: true }, r.thr); if (r.thr && r.thr.by === by && r.st !== 'war' && g.turn - r.thr.t < 40) r.bluff = Math.min(4, (r.bluff || 0) + 1);
    const w = S.threatWeight(g, by, k), lvl = w.v >= 24 ? 'deadly' : w.v >= 9 ? 'serious' : 'hollow'; r.thr = { t: g.turn, by, v: w.v, lvl, why: w.why }; S.addWhy(g, by, k, 'Threats', lvl === 'hollow' ? -7 : -5); S.note(g, by, k, '#' + by + ' threatened #' + k); return r.thr;
  };
  /* what it adds to a demand */
  const BOWS = { peace: 0.8, nap: 0.7, access: 0.8, vassal: 1, tribute: 1, rate: 1, annex: 0.6 };
  wrap('dipEval', (was, g, from, to, act, o) => {
    const e = was(g, from, to, act, o), r = S.rel(g, from, to), T = r && r.thr; if (!T || T.by !== from || !T.v || g.turn - T.t > LASTS || !BOWS[act] || (act === 'rate' && g.sides[to].lord !== from)) return e;
    const v = Math.round(T.v * BOWS[act]); if (v) { e.why.push(['Fear of your threat', v]); e.v += v; } return e;
  });
})();
