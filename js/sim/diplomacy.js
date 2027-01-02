/* Diplomacy: relations with visible reasons, treaties, overlordship and intrigue */
(function () {
  'use strict';
  const S = window.SAM, U = S.UNITS;
  const real = (g, k) => g.sides[k].alive && g.sides[k].f !== 'local';
  S.others = (g, s) => g.sides.map((x, k) => k).filter((k) => k !== s && real(g, k));
  S.addWhy = (g, a, b, text, v) => { const r = S.rel(g, a, b); if (!r) return; const o = r.why.find((w) => w.x === text); if (o) o.v = S.clamp(o.v + v, -100, 60); else r.why.push({ x: text, v: S.clamp(v, -100, 60) }); if (r.why.length > 9) r.why.sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).pop(); };
  S.driftRelations = (g) => {
    for (const k in g.rel) {
      const r = g.rel[k]; for (const w of r.why) w.v *= 0.985; r.why = r.why.filter((w) => Math.abs(w.v) > 1);
      if (r.st === 'nap' && r.until && g.turn > r.until) { r.st = 'peace'; r.until = 0; const [a, b] = k.split('_').map(Number); if (real(g, a) && real(g, b) && (g.sides[a].human || g.sides[b].human)) S.log(g, 'The pact between ' + g.sides[a].n + ' and ' + g.sides[b].n + ' has run out.', a); }
      /* families joined by marriage renew their alliance without being asked */
      if (r.st === 'ally' && r.until && g.turn > r.until && (r.kins || []).length) { const [a, b] = k.split('_').map(Number); if (real(g, a) && real(g, b) && S.opinion(g, a, b).v > 0 && S.opinion(g, b, a).v > 0) r.until = g.turn + 48; }
      if (r.st === 'ally' && r.until && g.turn > r.until) { const [a, b] = k.split('_').map(Number); r.until = 0; if (g.sides[a].lord !== b && g.sides[b].lord !== a) { r.st = 'peace'; if (real(g, a) && real(g, b) && (g.sides[a].human || g.sides[b].human)) { S.log(g, 'The alliance between ' + g.sides[a].n + ' and ' + g.sides[b].n + ' has run its term.', a, 'dip'); g.news.push('Your alliance with ' + g.sides[g.sides[a].human ? b : a].n + ' has run its term. Renew it if you still want it.'); } } }
      if (r.st === 'war') r.ws *= 0.995;
    }
    g.sides.forEach((s) => { s.rep = Math.min(75, s.rep + 0.12); if (s.bled) s.bled = s.bled < 4 ? 0 : s.bled * 0.96; });
  };
  const shared = (g, a, b) => S.warsOf(g, a).filter((k) => S.warsOf(g, b).includes(k));
  /* -100..100 with reasons, as b feels about a */
  S.opinion = (g, b, a) => {
    const r = S.rel(g, a, b), why = []; if (!r) return { v: 0, why }; const add = (x, v) => { v = Math.round(v); if (v) why.push([x, v]); };
    add(r.base > 0 ? 'Old friendship' : 'Old enmity', r.base); for (const w of r.why) add(w.x, w.v);
    if ((r.kins || []).length) add('Marriage tie', 16 + 6 * Math.min(2, r.kins.length - 1));
    if (r.st === 'war') add('At war', -35); if (r.st === 'ally') add('Allies', 15); if (r.st === 'nap') add('Standing pact', 5);
    for (const k of shared(g, a, b).slice(0, 2)) add('Shared enemy: ' + g.sides[k].n, 12);
    if (S.border(g, a, b)) add('Border friction', g.sides[b].pers === 'expansionist' ? -10 : -6);
    if (!g._share) S.refresh(g); if (g._share[a] > 0.2 && g.sides[b].lord !== a) add('Fear of their power', -(g._share[a] - 0.2) * 130);
    add(g.sides[a].rep >= 60 ? 'Known to keep their word' : 'Known to break their word', (g.sides[a].rep - 60) * 0.45);
    if (g.sides[b].lord === a) add('Burden of ' + S.vassalTerm(g.sides[a].f).toLowerCase(), -g.sides[b].trib * 45);
    return { v: S.clamp(S.sum(why, (w) => w[1]), -100, 100), why };
  };
  /* ---- what a court can pay ----
     purse: gold in the treasury, the most that can change hands. rev: revenue of an ordinary fortnight. bled: paid under threats of
     late, fading over about two years. A court that has given more than two or three fortnights of revenue has nothing left to fear for. */
  S.means = (g, k) => { const X = g.sides[k], b = S.budget(g, k), rev = Math.max(20, (b.inc + b.trib + b.sub + b.home) / S.HARVEST[g.month]), purse = Math.max(0, Math.floor(X.gold)); return { purse, rev, bled: X.bled || 0, net: b.net, n: purse < 10 ? 'Empty' : X.unpaid ? 'Strained' : purse < b.up * 1.5 ? 'Nearly empty' : purse < rev * 3 ? 'Modest' : purse < rev * 7 ? 'Healthy' : 'Overflowing' }; };
  S.STATUS = { war: 'War', peace: 'Peace', nap: 'Non-aggression pact', ally: 'Alliance' };
  S.statusText = (g, a, b) => { if (g.sides[a].lord === b) return 'Your overlord'; if (g.sides[b].lord === a) return 'Your vassal'; const r = S.rel(g, a, b); return S.STATUS[r.st] + ((r.st === 'nap' || r.st === 'ally') && r.until ? ' (' + Math.max(0, r.until - g.turn) + ' turns)' : ''); };
  /* war score as seen by a: positive when a is winning */
  S.warScore = (g, a, b) => { const r = S.rel(g, a, b); return r ? (a < b ? r.ws : -r.ws) : 0; };

  /* Would 'to' accept? Returns {v, why}. Accepts when v > 0. */
  S.dipEval = (g, from, to, act, o) => {
    o = o || {}; const F = g.sides[from], X = g.sides[to], r = S.rel(g, from, to), P = S.PERS[X.pers], op = S.opinion(g, to, from).v, sf = S.strength(g, from) + 0.1, st = S.strength(g, to) + 0.1, ratio = sf / st, why = [];
    const add = (x, v) => { v = Math.round(v); if (v) why.push([x, v]); }, cs = (ids) => S.sum(ids || [], (id) => S.city(g, id).size), wars = S.warsOf(g, to).filter((k) => k !== from).length;
    switch (act) {
      case 'peace': { const ws = S.warScore(g, to, from); add(ws >= 0 ? 'They are winning' : 'They are losing', -ws * 0.85); add('War weariness', X.wear * 0.75); add('Other wars', wars * 9); add('Balance of strength', S.clamp((ratio - 1) * 16, -28, 34)); add('Temper of the ruler', -10 * P.war);
        if (g.turn - r.since < 5) add('The war has just begun', -28); add('Opinion of you', op * 0.12); if ((r.kins || []).length) add('Joined by marriage', 8); if (o.gold) add(o.gold > 0 ? 'Gold offered' : 'Gold demanded', o.gold > 0 ? o.gold / 11 : o.gold / 7); if (o.gold < 0 && -o.gold > S.means(g, to).purse) add('More than their treasury holds', -100); if (o.give) add('Land offered', cs(o.give) * 13); if (o.take) add('Land demanded', -cs(o.take) * 17); if (o.vassal) add('Loss of independence', -55 - S.citiesOf(g, to).length * 2.5 + Math.max(0, (ratio - 2) * 12)); break; }
      case 'nap': add('Opinion of you', op * 0.55); if ((r.kins || []).length) add('Joined by marriage', 8); add('Wants quiet borders', 6 + wars * 9); if (X.pers === 'expansionist' && ratio < 0.8 && S.border(g, from, to)) add('Covets your land', -20); add('Your strength', S.clamp((ratio - 1) * 10, -8, 16)); break;
      case 'ally': add('Opinion of you', op * 0.65); if ((r.kins || []).length) add('Joined by marriage', 14); add('Reluctance to be bound', -16 * (2 - P.trust)); add('Shared enemies', shared(g, from, to).length * 15); add('Existing allies', -7 * S.others(g, to).filter((k) => S.rel(g, k, to).st === 'ally').length); if (wars) add('Needs help', 7); if (ratio < 0.35) add('You are too weak to help', -14); if (S.others(g, to).some((k) => k !== from && S.rel(g, k, to).st === 'ally' && S.hostile(g, k, from))) add('You are fighting their ally', -60); break;
      case 'access': add('Opinion of you', op * 0.5); add('Foreign soldiers on their roads', -9); add('Shared enemies', shared(g, from, to).length * 14); if (o.gold) add('Gold offered', o.gold / 7); break;
      case 'join': { const x = o.x, rx = S.rel(g, to, x); if (rx.st === 'ally' || g.sides[x].lord === to || X.lord === x) { add('Bound to ' + g.sides[x].n, -90); break; } add('Opinion of you', op * 0.45); add('Cost of war', -20 / P.war); if (r.st === 'ally') add('Alliance', 16); add('Opinion of ' + g.sides[x].n, -S.opinion(g, to, x).v * 0.3); add('Chance of success', S.clamp(((sf + st) / (S.strength(g, x) + 0.1) - 1.2) * 12, -30, 24)); if (!S.border(g, to, x)) add('Too far away', -14); if (rx.st === 'nap') add('Pact with ' + g.sides[x].n, -22); add('Other wars', -wars * 10); if (o.gold) add('Gold offered', o.gold / 8); break; }
      case 'vassal': add('Balance of strength', S.clamp((ratio - 2.4) * 15, -60, 55)); add('Pride', X.pers === 'honourable' ? -42 : -30); add('Opinion of you', op * 0.2); if (S.hostile(g, from, to)) add('Fortunes of war', -S.warScore(g, to, from) * 0.8 + X.wear * 0.5); add('Other wars', wars * 8); add('Size of the realm', -S.citiesOf(g, to).length * 1.8); if (X.lord !== null) add('Already serves another', -80); break;
      case 'tribute': { const m = S.means(g, to), v = o.gold || 0, ago = g.turn - (r.dun === undefined ? -99 : r.dun); add('Balance of strength', S.clamp((ratio - 1.8) * 16, -50, 45)); if (X.lord === from) add('Duty of a vassal', 24); else { add('Pride', X.pers === 'honourable' ? -16 : -10); if (!S.border(g, from, to)) add('Your army is far away', -28); }
        if (v > m.purse || m.purse < 10) { add(m.purse < 10 ? 'Their treasury is empty' : 'More than their treasury holds', -100); break; }
        add('Sum against their revenue', -Math.min(60, (v / m.rev) * 7)); add('It would empty their treasury', -Math.pow(v / m.purse, 3) * 12); add('Bled by earlier demands', -Math.min(90, (m.bled / m.rev) * 11)); if (ago < 10) add(ago ? 'They paid you only lately' : 'They have just paid you', -30 + ago * 3); add('Opinion of you', op * 0.25); break; }
      case 'submit': add('A new vassal', 22); add('Opinion of you', op * 0.1); add('Your enemies become theirs', -S.warsOf(g, from).filter((k) => k !== to).length * 9); if (S.hostile(g, from, to)) add('Fortunes of war', -S.warScore(g, to, from) * 0.4); break;
      /* the standing share of revenue a vassal pays. Either side may ask to change it */
      case 'rate': { const up = X.lord === from, V = up ? X : F, d = (o.rate === undefined ? V.trib : o.rate) - V.trib; if (up) { add('Duty of a vassal', 12); add('Opinion of you', op * 0.3); add('Your strength', S.clamp((ratio - 1.2) * 12, -25, 30)); if (d > 0) { add('A heavier share', -d * 260); if (V.rated !== undefined && g.turn - V.rated < 12) add('Raised only lately', -25); } else add('A lighter share', 60); } else { add('Opinion of you', op * 0.5); add(d >= 0 ? 'A larger share' : 'Income they would lose', d >= 0 ? 30 : d * 260); add('Your strength', S.clamp((ratio - 0.6) * 25, -20, 25)); } break; }
      case 'marry': { if (!S.canMarry(g, from, to)) { add('No match can be made', -200); break; } add('Opinion of you', op * 0.5); add('Honour of the match', S.clamp((ratio - 0.8) * 12, -16, 18)); add('Care for the family’s name', X.pers === 'honourable' ? -10 : -6); if (S.FAC[F.f].cul !== S.FAC[X.f].cul) add('Customs far apart', -7); if ([F.f, X.f].includes('mewar') && [F.f, X.f].some((f) => ['mughal', 'delhi', 'gujarat', 'malwa', 'sur'].includes(f))) add('Oath of the house of Mewar', -60); add('Shared enemies', shared(g, from, to).length * 8); if ((r.kins || []).length) add('Joined by marriage', 4); if (o.gold) add(o.gold > 0 ? 'Gold offered' : 'Gold demanded', o.gold > 0 ? o.gold / 9 : o.gold / 6); if (o.gold < 0 && -o.gold > S.means(g, to).purse) add('More than their treasury holds', -100); break; }
      /* the whole realm, in exchange for life */
      case 'annex': { const n = S.citiesOf(g, to).length, mine = X.lord === from; add('Everything would be lost', mine ? -60 : -70); add('Towns they still hold', -(n - 1) * 9); add('Balance of strength', S.clamp((ratio - 3) * 11, -45, mine ? 25 : 55)); if (r.st === 'war') { add('Fortunes of war', -S.warScore(g, to, from) * 0.55 + X.wear * 0.35); if (S.citiesOf(g, to).some((c) => c.sg)) add('Besieged at home', 18); } else if (!mine) add('They are not beaten', -80); add('Trust that you would spare them', (F.rep - 55) * 0.5); add('Pride', X.pers === 'honourable' ? -18 : -8); add('Opinion of you', op * (mine ? 0.4 : 0.15)); if (mine && g.turn - (X.sworn === undefined ? -99 : X.sworn) < 24) add('Sworn only lately', -40); if ((r.kins || []).length) add('Joined by marriage', 8); if (o.gold > 0) add('A pension', Math.min(30, o.gold / 10)); break; }
      case 'yield': add('A whole realm without a fight', 60); add('Opinion of you', op * 0.3); break;
      case 'ransom': add('Gold offered', (o.gold || 0) / 6 - 14); break;
      case 'gift': add('Gold', 99); break;
    }
    return { v: S.sum(why, (w) => w[1]), why };
  };

  const say = (g, x, s, k) => { S.log(g, x, s, k || 'dip'); };
  S.makePeace = (g, a, b, o) => {
    o = o || {}; const pair = (p, q) => { const r = S.rel(g, p, q); if (r && r.st === 'war') { r.st = 'nap'; r.until = g.turn + 20; r.ws = 0; r.acc = []; } };
    const grp = (x) => [x].concat(g.sides.map((s, k) => k).filter((k) => g.sides[k].alive && g.sides[k].lord === x)); for (const p of grp(a)) for (const q of grp(b)) if (p !== q) pair(p, q);
    if (o.gold) { const p = o.gold > 0 ? a : b, q = o.gold > 0 ? b : a, v = Math.min(Math.abs(o.gold), Math.max(0, g.sides[p].gold)); g.sides[p].gold -= v; g.sides[q].gold += v; S.book(g, p, 'Peace with ' + g.sides[q].n, -v); S.book(g, q, 'Peace with ' + g.sides[p].n, v); }
    for (const id of o.give || []) cede(g, S.city(g, id), b); for (const id of o.take || []) cede(g, S.city(g, id), a);
    if (o.vassal) S.setVassal(g, b, a);
    for (const id in g.gens) { const q = g.gens[id]; if (q.st === 'captive' && (q.s === a || q.s === b)) { q.st = 'free'; } }
    S.pushOut(g); say(g, g.sides[a].n + ' and ' + g.sides[b].n + ' have made peace.', a); [a, b].forEach((s) => (g.sides[s].wear *= 0.5)); S.refresh(g);
  };
  const cede = (g, c, to) => { const old = c.own; if (old === to) return; c.own = to; c.unrest = c.orig === to ? 0 : 30; c.gar = c.garm * 0.5; c.sg = false; const u = g._at[c.i]; if (u && !S.friendly(g, to, u.s)) { const j = S.freeNear(g, c.i, u.t, 5); if (j >= 0) { g._at[u.i] = null; u.i = j; g._at[j] = u; } } say(g, c.n + ' has been handed to ' + g.sides[to].n + '.', to); if (c.id === g.sides[old].cap) { const n = S.best(S.citiesOf(g, old), (q) => q.size); if (n) g.sides[old].cap = n.id; } S.afterLoss(g, old, to); };
  /* after a treaty, armies left on foreign soil go home */
  S.pushOut = (g) => { for (const u of g.units.slice()) { if (U[u.t].c === 'nav' || S.mayEnter(g, u.s, u.i)) continue; const c = S.best(S.citiesOf(g, u.s), (q) => -S.dist(g._M, q.i, u.i)); if (!c) continue; const j = S.freeNear(g, c.i, u.t, 5); if (j >= 0) { g._at[u.i] = null; u.i = j; g._at[j] = u; } } };
  S.setVassal = (g, v, lord) => { const V = g.sides[v]; g.sides.forEach((x, k) => { if (x.lord === v) { x.lord = lord; } }); V.lord = lord; V.trib = 0.25; V.sworn = g.turn; V.rated = undefined; const r = S.rel(g, v, lord); r.st = 'ally'; r.until = 0; r.ws = 0; S.addWhy(g, v, lord, 'Forced submission', -12); for (const k of S.others(g, v)) if (k !== lord) { const a = S.rel(g, v, k), b = S.rel(g, lord, k); if (b.st === 'war' && a.st !== 'war') { a.st = 'war'; a.since = g.turn; a.ws = 0; } else if (a.st === 'war' && b.st !== 'war') { a.st = 'nap'; a.until = g.turn + 12; } } say(g, g.sides[v].n + ' accepts ' + S.vassalTerm(g.sides[lord].f).toLowerCase() + ' under ' + g.sides[lord].n + '.', lord, 'event'); };
  S.freeVassal = (g, v, war) => { const V = g.sides[v], L = V.lord; if (L === null) return; V.lord = null; V.trib = 0; const r = S.rel(g, v, L); r.st = 'peace'; if (war) { say(g, g.sides[v].n + ' has thrown off the overlordship of ' + g.sides[L].n + '!', v, 'event'); S.addWhy(g, v, L, 'Rebellion', -30); S.declareWar(g, L, v, true); } else { S.addWhy(g, v, L, 'Freedom granted', 30); say(g, g.sides[L].n + ' has released ' + V.n + ' from its service.', L); } };

  S.declareWar = (g, a, b, quiet) => {
    const r = S.rel(g, a, b); if (!r || r.st === 'war') return; const A = g.sides[a], B = g.sides[b];
    if (A.lord === b) { S.freeVassal(g, a, true); return; } if (B.lord === a) { B.lord = null; B.trib = 0; }
    if (!quiet) { if (r.st === 'ally') A.rep -= 30; else if (r.st === 'nap') A.rep -= 24; else A.rep -= 5; A.rep = Math.max(0, A.rep); if (r.st !== 'peace') { for (const k of S.others(g, a)) S.addWhy(g, a, k, 'Broke a treaty with ' + B.n, -12); } }
    if (!quiet && (r.kins || []).length) { A.rep = Math.max(0, A.rep - 10); S.addWhy(g, a, b, 'Made war on their own family', -18); }
    r.st = 'war'; r.since = g.turn; r.ws = 0; r.acc = []; r.until = 0; S.addWhy(g, a, b, A.n + ' declared war', -22); say(g, A.n + ' has declared war on ' + B.n + '.', a, 'war'); if (B.human) g.news.push(A.n + ' has declared war on you!');
    const drag = (k, foe, x) => { const q = S.rel(g, k, foe); if (q && q.st !== 'war' && k !== foe) { if (g.sides[foe].lord === k || g.sides[k].lord === foe) return; q.st = 'war'; q.since = g.turn; q.ws = 0; q.acc = []; say(g, g.sides[k].n + ' joins the war ' + x + ' ' + g.sides[foe].n + '.', k, 'war'); } };
    /* overlords, vassals, then allies of the attacked */
    if (B.lord !== null && B.lord !== a) drag(B.lord, a, 'against'); if (A.lord !== null && A.lord !== b) drag(A.lord, b, 'against');
    g.sides.forEach((x, k) => { if (!x.alive) return; if (x.lord === b && k !== a) drag(k, a, 'against'); if (x.lord === a && k !== b) drag(k, b, 'against'); });
    for (const k of S.others(g, b)) { if (k === a || g.sides[k].lord !== null || S.rel(g, k, b).st !== 'ally' || S.hostile(g, k, a) || g.sides[b].lord === k) continue; if (S.rel(g, k, a).st === 'ally') { S.rel(g, k, a).st = 'peace'; continue; } if (g.sides[k].human) { g.offers.push({ from: b, act: 'join', o: { x: a }, until: g.turn + 1 }); continue; } const w = 0.35 * S.PERS[g.sides[k].pers].trust + S.opinion(g, k, b).v / 130 + (S.border(g, k, a) ? 0.15 : 0); if (S.chance(g, w)) drag(k, a, 'against'); else { S.rel(g, k, b).st = 'peace'; g.sides[k].rep -= 8; S.addWhy(g, k, b, 'Did not come to help', -18); say(g, g.sides[k].n + ' did not honour its alliance with ' + B.n + '.', k); } }
    S.refresh(g);
  };
  S.canDeclare = (g, a, b) => { const r = S.rel(g, a, b); if (r.st === 'war') return 'Already at war'; if (g.sides[a].lord !== null && g.sides[a].lord !== b) return 'Your overlord decides who you fight'; if (g.sides[b].lord === a) return 'They serve you'; return ''; };

  /* Carry out an accepted proposal */
  S.dipDo = (g, from, to, act, o) => {
    o = o || {}; const r = S.rel(g, from, to), A = g.sides[from], B = g.sides[to]; const pay = (p, q, v) => { v = Math.min(v, Math.max(0, p.gold)); p.gold -= v; q.gold += v; const x = { gift: 'Gift', tribute: 'Money on demand', access: 'Right of passage', join: 'Help in war', marry: 'Dowry', ransom: 'Ransom' }[act] || 'Treaty'; S.book(g, p === A ? from : to, x + ', to ' + q.n, -v); S.book(g, q === A ? from : to, x + ', from ' + p.n, v); return v; };
    switch (act) {
      case 'peace': S.makePeace(g, from, to, o); break;
      case 'nap': r.st = 'nap'; r.until = g.turn + 30; S.addWhy(g, from, to, 'Signed a pact', 8); say(g, A.n + ' and ' + B.n + ' have signed a non-aggression pact.', from); break;
      case 'ally': r.st = 'ally'; r.until = g.turn + 48; S.addWhy(g, from, to, 'Sworn friendship', 12); say(g, A.n + ' and ' + B.n + ' are now allies.', from, 'event'); break;
      case 'access': if (!r.acc.includes(from)) r.acc.push(from); if (o.gold) pay(A, B, o.gold); say(g, B.n + ' lets the armies of ' + A.n + ' pass.', from); break;
      case 'join': if (o.gold) pay(A, B, o.gold); S.declareWar(g, to, o.x); S.addWhy(g, from, to, 'Fought beside us', 14); break;
      case 'vassal': if (S.hostile(g, from, to)) S.makePeace(g, from, to, { vassal: true }); else S.setVassal(g, to, from); break;
      case 'submit': if (S.hostile(g, from, to)) S.makePeace(g, to, from, { vassal: true }); else S.setVassal(g, from, to); break;
      case 'tribute': { const m = S.means(g, to), v = pay(B, A, o.gold); B.bled = (B.bled || 0) + v; r.dun = g.turn; if (B.lord === from) S.addWhy(g, from, to, 'Extra demands on a vassal', -Math.round(S.clamp(3 + (v / m.rev) * 6, 4, 20))); else S.addWhy(g, from, to, 'Extorted money', -Math.round(S.clamp(12 + (v / m.rev) * 8, 14, 34)));
        if (B.lord !== from) for (const k of S.others(g, to)) if (k !== from && S.border(g, k, to)) S.addWhy(g, from, k, 'Bullies weaker courts', -4);
        if (B.gold < 10) say(g, 'The treasury of ' + B.n + ' is empty. Its soldiers may soon go unpaid.', to, 'bad'); say(g, B.n + ' has paid ' + Math.round(v) + ' gold to ' + A.n + '.', from); break; }
      case 'gift': { const v = pay(A, B, o.gold); S.addWhy(g, from, to, 'Gifts', Math.min(26, 3 + v / 9)); say(g, A.n + ' has sent gifts to ' + B.n + '.', from); break; }
      case 'rate': { const V = B.lord === from ? B : A, d = o.rate - V.trib; V.trib = S.clamp(o.rate, 0, 0.5); V.rated = g.turn; if (V === B) S.addWhy(g, from, to, d > 0 ? 'Heavier tribute' : 'Lighter tribute', -Math.round(d * 120)); say(g, V.n + ' now pays ' + Math.round(V.trib * 100) + '% of its revenue to ' + g.sides[V.lord].n + '.', V === B ? from : to); break; }
      case 'marry': { if (o.gold > 0) pay(A, B, o.gold); else if (o.gold < 0) pay(B, A, -o.gold); const m = S.wed(g, from, to, o.from === undefined ? S.brideFrom(g, from, to) : o.from); S.addWhy(g, from, to, 'A wedding between the houses', 10); S.log(g, 'A wedding joins ' + A.n + ' and ' + B.n + ': ' + m.bride + ' and ' + m.groom + '.', from, 'event'); break; }
      case 'annex': S.capitulate(g, to, from, o.gold); break; case 'yield': S.capitulate(g, from, to, 0); break;
      case 'ransom': { pay(A, B, o.gold); const q = g.gens[o.id]; if (q && q.st === 'captive') q.st = 'free'; say(g, S.GEN[o.id].n + ' has been ransomed.', from, 'good'); break; }
    }
    if (act !== 'gift' && act !== 'tribute') S.refresh(g);
  };
  S.breakTreaty = (g, a, b) => { const r = S.rel(g, a, b); if (r.st === 'nap' || r.st === 'ally') { g.sides[a].rep = Math.max(0, g.sides[a].rep - (r.st === 'ally' ? 12 : 14)); S.addWhy(g, a, b, 'Walked out of a treaty', -20); r.st = 'peace'; r.until = 0; say(g, g.sides[a].n + ' has ended its treaty with ' + g.sides[b].n + '.', a); } };
  S.propose = (g, from, to, act, o) => {
    if (g.sides[to].human) { if (!g.offers.some((q) => q.from === from && q.act === act)) g.offers.push({ from, act, o: o || {}, until: g.turn + 2 }); return null; }
    const e = S.dipEval(g, from, to, act, o); const ok = e.v > 0; if (ok) S.dipDo(g, from, to, act, o); else if (act === 'vassal' || act === 'tribute') S.addWhy(g, from, to, 'Insulting demands', -7); e.ok = ok; return e;
  };

  /* ---- intrigue: one plot a turn ---- */
  S.plotOdds = (g, s, kind, id) => {
    const why = [], add = (x, v) => { v = Math.round(v); if (v) why.push([x, v]); }; let cost = 0; const env = S.gensForSide(g, s).some((q) => S.has(S.GEN[q], 'envoy') && S.genState(g, q) !== 'dead') ? 8 : 0;
    if (kind === 'gate') { const c = S.city(g, id), v = g._at[c.i], G = S.gen(v); cost = 50 + c.size * 45 + c.wm * 0.5; add('Base chance', 34); add('Unrest in the town', c.unrest * 0.3); add('Strength of the fort', -c.wm / 12); if (v) add('Soldiers inside', -10); if (G) add(G.n + '’s loyalty', S.has(G, 'fickle') ? 25 : -G.loy * 0.25); if (c.id === g.sides[c.own].cap) add('Capital', -14); if (g.sides[c.own].unpaid) add('Unpaid garrison', 20); }
    else if (kind === 'defect') { const G = S.GEN[id], own = g.gens[id] && g.gens[id].s !== undefined ? g.gens[id].s : g.sides.findIndex((x) => x.alive && G.f.includes(x.f)); cost = 110 + G.r.lead * 45; add('Loyalty of ' + G.n, 62 - G.loy); if (S.has(G, 'fickle')) add('Uncertain Loyalty', 18); if (own >= 0) { add('His master’s war', S.clamp(-S.warScore(g, own, s) * 0.4, -10, 22)); if (g.sides[own].unpaid) add('Unpaid army', 18); if (g.sides[own].human) add('Watchful court', -6); } }
    else { const c = S.city(g, id); cost = 30 + c.size * 25; add('Base chance', 58); add('Already restless', c.unrest * 0.2); add('Loyal to its old rulers', c.orig === c.own ? -14 : 14); }
    if (env) add('Your envoys', env); return { p: S.clamp(S.sum(why, (w) => w[1]), 2, 85), cost: Math.round(cost), why };
  };
  S.doPlot = (g, s, kind, id) => {
    const o = S.plotOdds(g, s, kind, id), sd = g.sides[s]; if (sd.plot === g.turn || sd.gold < o.cost) return null; sd.plot = g.turn; sd.gold -= o.cost; S.book(g, s, 'A plot', -o.cost); const ok = S.chance(g, o.p / 100); let x = '', vic;
    if (kind === 'gate') { const c = S.city(g, id); vic = c.own; if (ok) { c.gar = 0; c.w *= 0.25; const v = g._at[c.i]; if (v) v.mor = Math.max(10, v.mor - 30); c.unrest += 15; x = 'Your gold has opened the gates of ' + c.n + '. March in before they are shut again.'; } else x = 'The commander at ' + c.n + ' kept your gold and stayed loyal.'; }
    else if (kind === 'defect') { const G = S.GEN[id], st = g.gens[id]; vic = st && st.s !== undefined ? st.s : g.sides.findIndex((q) => q.alive && G.f.includes(q.f)); if (ok) { const u = st && st.u ? g._byId[st.u] : null; if (u) { u.gen = null; if (S.has(G, 'fickle') && !g._ca[u.i]) { u.s = s; u.gen = id; u.mor = 55; u.act = true; u.mp = 0; g.gens[id] = { st: 'unit', u: u.id, s }; x = G.n + ' has come over to you with his troops!'; } else { u.mor = Math.max(5, u.mor - 30); } } if (!x) { g.gens[id] = { st: 'free', s }; x = G.n + ' has left his master and joined your commanders.'; } if (g.sides[vic] && g.sides[vic].cic === id) g.sides[vic].cic = null; } else x = G.n + ' refused your offer.'; }
    else { const c = S.city(g, id); vic = c.own; if (ok) { c.unrest = Math.min(100, c.unrest + 32); x = 'Your agents have stirred up ' + c.n + '.'; } else x = 'Your agents in ' + c.n + ' achieved nothing.'; }
    const caught = !ok && S.chance(g, 0.5); if (caught && vic >= 0 && S.rel(g, s, vic)) { S.addWhy(g, s, vic, 'Caught plotting', -16); sd.rep = Math.max(0, sd.rep - 5); x += ' The plot was exposed.'; } S.log(g, x, s, ok ? 'good' : 'dip');
    if (g.sides[vic] && g.sides[vic].human && (ok || caught)) g.news.push(ok ? (kind === 'gate' ? 'Traitors have opened the gates of ' + S.city(g, id).n + '!' : kind === 'defect' ? S.GEN[id].n + ' has betrayed you and joined ' + sd.n + '!' : 'Agents of ' + sd.n + ' have stirred up ' + S.city(g, id).n + '.') : 'A plot by ' + sd.n + ' has been uncovered.');
    return { ok, x, caught };
  };
})();
