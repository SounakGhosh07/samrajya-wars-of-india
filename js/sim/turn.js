/* Turn sequence, upkeep of troops, events and victory */
(function () {
  'use strict';
  const S = window.SAM, T = S.T, U = S.UNITS;

  S.capMor = (u) => 80 + u.q * 5;
  /* Start of a side's turn: supply, sickness, rest, sieges */
  S.startSide = (g) => {
    const s = g.cur, sd = g.sides[s], M = g._M; if (!sd.alive) return;
    const sup = S.supplyMap(g, s), cq = g.mode === 'conquest', sea = S.season(g.month), delta = S.isDelta(sd.f);
    const insp = g.units.filter((u) => u.s === s && S.has(S.gen(u), 'inspire'));
    for (const u of g.units.slice()) {
      if (u.s !== s || u.dead) continue;
      const k = U[u.t], G = S.gen(u), c = g._ca[u.i], home = c && S.friendly(g, s, c.own), rested = !u.act && !u.mv, wid = S.wxAt(g, u.i);
      u.fat = Math.max(0, u.fat - (rested ? 18 : 9) + (S.WEATHER[wid].fat || 0));
      const calm = !S.inZoc(g, s, u.i); let mor = (rested ? 4 : 1) + (calm ? 4 : 0) + (cq ? 3 : 0); if (home) mor += 3; if (sd.unpaid) mor -= 6;
      if (insp.some((v) => S.dist(M, v.i, u.i) <= 2)) mor += 4; if (G) mor += 1;
      u.mor = u.mor < S.capMor(u) ? Math.min(S.capMor(u), u.mor + mor) : u.mor - 1;
      /* supply */
      const quarter = S.has(G, 'supply');
      if (sup[u.i] || k.c === 'nav' || quarter) { u.ns = 0; if (u.t === 'train' && !cq) u.load = Math.min(8, u.load + 1); }
      else {
        u.ns++; const f = S.TERRAIN[M.t[u.i]].forage;
        if (u.t === 'train') { u.load--; if (u.load <= 0) { S.removeUnit(g, u); continue; } }
        else if (cq) { const loss = Math.min(14, Math.max(0, u.ns - 1) * 3.2 * (1 - f * 0.6)); u.hp -= loss; u.mor -= 4 + loss * 0.6; } else if (u.ns > 2) u.mor -= 4;
      }
      if (cq) {
        if (u.t === 'train' && u.load < 8) { const near = c && home; if (near) u.load = 8; else u.load -= 0; }
        /* climate and sickness */
        let sick = 0; if (!home && k.c !== 'nav') {
          if (sea === 'monsoon' && S.wet(wid)) sick += 1.5; if (M.delta[u.i] && !delta) sick += (sea === 'monsoon' ? 4.5 : 1.2) * (g.year < 1860 ? 1 : 0.5); if (sea === 'monsoon' && M.t[u.i] === T.forest && !delta && !['forest', 'hill'].includes(S.FAC[sd.f].cul)) sick += 1.5;
          if (M.t[u.i] === T.desert && sea === 'hot' && u.t !== 'camel') sick += 3; if ((M.t[u.i] === T.mount || M.t[u.i] === T.hills) && sea === 'winter' && M.latOf[(u.i / M.w) | 0] > 29.5) sick += S.FAC[sd.f].cul === 'hill' ? 0 : 3;
          if (c === null && S.neighbors(M, u.i).some((j) => g._ca[j] && S.hostile(g, s, g._ca[j].own))) sick += 1;
        }
        if (quarter) sick *= 0.4; u.hp -= sick; u.mor -= sick * 0.5;
        /* replacements, but none while the enemy stands next to them */
        if (calm && !u.rout && u.hp < k.hp && sup[u.i] && !sd.unpaid) {
          const pc = M.prov[u.i] >= 0 ? g.cities[M.prov[u.i]] : null;
          if (pc && pc.own === s && !S.besieged(g, pc)) { const want = Math.min(k.hp - u.hp, home ? 13 : 5), men = (want / 100) * Math.max(4, k.men); const fee = want * k.g * 0.006; if (pc.men >= men && (sd.f === 'local' || sd.gold >= fee)) { pc.men -= men; u.hp += want; if (sd.f !== 'local') sd.gold -= fee; S.book(g, s, 'Replacements for worn units', -fee); } }
        }
      } else if (home && calm && !S.besieged(g, c)) u.hp = Math.min(k.hp, u.hp + 4);
      if (u.rout && u.mor >= 30 && !S.inZoc(g, s, u.i)) u.rout = false; else if (u.rout && u.mor >= 40) u.rout = false;
      u.mor = S.clamp(u.mor, 0, 100);
      if (u.hp <= 1) { S.log(g, S.nameU(g, u) + ' has wasted away.', s, 'bad'); S.destroyUnit(g, u, {}, false); continue; }
      u.act = false; u.mv = 0; u.purs = false; u.charge = false; u.mp = S.baseMv(g, u);
      if (u.rout) { u.act = true; }
    }
    for (const c of g.cities) {
      if (c.own !== s) continue; const b = S.besieged(g, c); c.sg = b;
      if (b) {
        c.food = Math.max(0, c.food - 1); if (c.food <= 0) { c.gar = Math.max(0, c.gar - c.garm * 0.14); const v = g._at[c.i]; if (v) { v.hp -= 9; v.mor -= 10; if (v.hp <= 1 || v.mor <= 2) { S.log(g, 'Hunger has forced the defenders of ' + c.n + ' to give up.', s, 'bad'); S.destroyUnit(g, v, {}, true); } } }
        if (c.food === 3) S.log(g, c.n + ' is running out of food.', s, 'bad');
      } else { c.food = Math.min(c.foodm, c.food + 2); c.gar = Math.min(c.garm, c.gar + (cq ? 4 : 1)); const foe = S.neighbors(M, c.i).some((j) => g._at[j] && S.hostile(g, s, g._at[j].s)); if (!foe) { c.w = Math.min(c.wm, c.w + (cq ? c.wm * 0.05 : 1)); c.mine = Math.max(0, (c.mine || 0) - 15); } }
    }
    g._vis = null;
    if (cq && S.startConquestSide) S.startConquestSide(g, s);
    S.checkEnd(g);
  };

  S.endSide = (g) => {
    if (g.over) return;
    for (const u of g.units) if (u.s === g.cur && !u.act && !u.mv && !u.rout && U[u.t].c === 'inf' && g.mode === 'battle') u.dug = Math.min(2, u.dug + 1);
    let guard = 0;
    do { g.cur++; if (g.cur >= g.sides.length) { g.cur = 0; S.endRound(g); if (g.over) return; } } while (!g.sides[g.cur].alive && guard++ < 60);
    S.startSide(g);
  };

  S.endRound = (g) => {
    if (g.mode === 'battle') { S.checkEnd(g, true); if (g.over) return; g.turn++; S.runEvents(g); }
    else { g.turn++; S.conquestRound(g); }
  };

  /* ---- scripted battle events ---- */
  S.runEvents = (g, trig) => {
    const b = S.BATTLE[g.id], ev = b.events || [], out = [];
    ev.forEach((e, k) => {
      if (g.fired[k]) return;
      if (e.t !== undefined && g.turn < e.t) return;
      if (e.lost && !(g.gens[e.lost] && ['dead', 'wounded', 'captive'].includes(g.gens[e.lost].st))) return;
      if (e.taken) { const c = S.city(g, e.taken); if (!c || c.own === (b.cities.find((q) => q[0] === e.taken) || [])[6]) return; }
      if (e.broken !== undefined && S.broken(g, g.sides[e.s || 0].team) < e.broken / 100) return;
      if (e.t === undefined && !e.lost && !e.taken && e.broken === undefined) return;
      g.fired[k] = 1;
      if (e.wx) g.wx = e.wx;
      if (e.add) { const us = S.parseUnits(g, e.s, e.add); us.forEach((u) => S.muster(g, u)); g.sides[e.s].startHp += S.sum(us, (u) => u.hp); for (const u of us) { u.mp = 0; } }
      if (e.team !== undefined) { g.sides[e.s].team = e.team; g.sides[e.s].passive = e.team < 0; if (e.team < 0) g.sides[e.s].startHp = 0; }
      if (e.ai) { g.sides[e.s].ai = e.ai; g.sides[e.s].passive = false; }
      if (e.mor) for (const u of g.units) if (u.s === e.s) u.mor = S.clamp(u.mor + e.mor, 5, 100);
      if (e.hurt) { const h = e.hurt, at = h.at ? S.idx(g._M, h.at[0], h.at[1]) : -1; for (const u of g.units) if (u.s === e.s && (at < 0 || S.dist(g._M, u.i, at) <= h.at[2])) { u.hp = Math.max(8, u.hp * h.f); u.fat = Math.min(100, u.fat + 20); } }
      if (e.x) { S.log(g, e.x, e.s, 'event'); out.push(e.x); }
    });
    if (out.length) { g.news = (g.news || []).concat(out); S.checkEnd(g); }
    return out;
  };

  /* Share of a team's army that is dead or running */
  S.broken = (g, team) => {
    let st = 0, now = 0; g.sides.forEach((s, k) => { if (s.team === team) { st += s.startHp; for (const u of g.units) if (u.s === k && !u.rout) now += u.hp; } });
    return st ? S.clamp(1 - now / st, 0, 1) : 0;
  };
  /* Units fall fast, so a whole army holds on past its first losses: a share of the gap to total ruin is added to the figure in the battle data. */
  S.breakAt = (c) => Math.round(c.p + (100 - c.p) * S.TUNE.grit);
  S.condText = (g, c) => {
    const n = (ids) => ids.map((i) => (S.city(g, i) || { n: i }).n).join(ids.length === 2 ? ' and ' : ', ');
    if (c.c === 'take') return 'Capture ' + n(c.ids); if (c.c === 'rout') return 'Break the enemy army (' + S.breakAt(c) + '% losses)'; if (c.c === 'kill') return 'Defeat ' + S.GEN[c.g].n;
    if (c.c === 'last') return 'Hold out until the end of turn ' + (c.t || g.limit) + (c.ids ? ' with ' + n(c.ids) + ' in your hands' : ''); if (c.c === 'reach') return 'Bring ' + (c.g ? S.GEN[c.g].n : c.n + ' units') + ' to ' + n(c.ids);
    if (c.c === 'lost') return 'You lose ' + n(c.ids); if (c.c === 'slain') return S.GEN[c.g].n + ' falls'; if (c.c === 'time') return 'Turn ' + g.limit + ' ends without victory'; return c.c;
  };
  S.loseText = (g, c) => (c.c === 'rout' ? 'Your army breaks (' + S.breakAt(c) + '% losses)' : S.condText(g, c));
  const met = (g, c, me, foe, roundEnd) => {
    const mine = (id) => { const q = S.city(g, id); return q && S.friendly(g, me, q.own); };
    switch (c.c) {
      case 'take': return c.any ? c.ids.some(mine) : c.ids.every(mine);
      case 'rout': return S.broken(g, foe) * 100 >= S.breakAt(c);
      case 'kill': { const q = g.gens[c.g]; return !!q && ['dead', 'wounded', 'captive'].includes(q.st); }
      case 'last': return roundEnd && g.turn >= (c.t || g.limit) && (!c.ids || c.ids.every(mine));
      case 'reach': return c.ids.some((id) => { const q = S.city(g, id), u = g._at[q.i]; if (c.g) return u && u.gen === c.g; const near = g.units.filter((v) => v.s === me && S.dist(g._M, v.i, q.i) <= 1); return near.length >= c.n; });
      case 'lost': return c.any ? c.ids.some((i) => !mine(i)) : c.ids.every((i) => !mine(i));
      case 'slain': { const q = g.gens[c.g]; return !!q && ['dead', 'captive', 'wounded'].includes(q.st); }
      case 'time': return roundEnd && g.turn >= g.limit;
    }
    return false;
  };
  S.checkEnd = (g, roundEnd) => {
    if (g.over || g._setup) return; if (g.mode === 'conquest') return S.checkConquest(g);
    const b = S.BATTLE[g.id], me = g.human, my = g.sides[me].team; let foe = 0; g.sides.forEach((s) => { if (s.team >= 0 && s.team !== my) foe = s.team; });
    if (!g._ev) { g._ev = 1; S.runEvents(g); g._ev = 0; if (g.over) return; }
    const w = b.win.find((c) => met(g, c, me, foe, roundEnd));
    if (w) { const L = S.broken(g, my), q = g.turn / g.limit; g.over = { win: true, grade: L < 0.38 && (w.c === 'last' || q < 0.6) ? 3 : L < 0.62 ? 2 : 1, why: S.condText(g, w), loss: L, foeLoss: S.broken(g, foe) }; return; }
    const l = b.lose.find((c) => (c.c === 'rout' ? S.broken(g, my) * 100 >= S.breakAt(c) : met(g, c, me, foe, roundEnd)));
    if (l) g.over = { win: false, grade: 0, why: S.loseText(g, l), loss: S.broken(g, my), foeLoss: S.broken(g, foe) };
    else if (roundEnd && g.turn >= g.limit) g.over = { win: false, grade: 0, why: 'Time ran out', loss: S.broken(g, my), foeLoss: S.broken(g, foe) };
  };
  S.GRADES = ['Defeat', 'Costly Victory', 'Victory', 'Decisive Victory'];
})();
