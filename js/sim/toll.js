/* What the player's reign does to ordinary people. Counts only what happens in the game and never guesses at numbers of dead.
   Kept in g.toll, so it is saved with the game. Uses no random numbers, so games run exactly as they did without it. */
(function () {
  'use strict';
  const S = window.SAM, GAP = 4;
  const me = (g) => (g.mode === 'conquest' ? g.sides.findIndex((x) => x.human) : -1);
  const box = (g) => g.toll || (g.toll = { from: g.turn, storm: [], open: 0, lost: 0, ring: 0, ringed: 0, hunger: 0, rise: 0, raised: 0, fell: 0, slain: 0, tax: 0, war: 0, last: 0, q: [], at: {}, lev: {} });
  const wrap = (name, f) => { const was = S[name]; S[name] = function (...a) { return f(was, ...a); }; };

  /* word from below: plain reports, no invented speech. The heaviest waiting one is told, and not too often */
  const WORD = {
    storm: [3, ['#, taken by storm: doors are broken and shops stripped. Those who fled sleep in the fields and wait to see who will collect the tax.', 'After the storming of #, families look for each other. The harvest of the villages nearby has gone to feed the army.', 'In # the wells are crowded and the market is empty. Potters and weavers have lost their stock, and nobody will lend to them.']],
    lost: [3, ['# has been stormed by the enemy. Its people waited for your army, and now they hide their grain from a new one.', 'From # come families with bundles on their heads. They say the new masters asked for the year’s tax on the first day.']],
    ring: [2, ['Your army lies before #. Inside, the price of grain climbs each day. Outside, soldiers cut the standing crop for their horses.', 'Your camp before # does not move. Farmers outside the walls have lost their oxen to the baggage train and cannot plough.']],
    ringed: [2, ['The enemy stands before #. People share out grain by the handful, and the villages outside stand empty.', 'Nobody goes in or out of # by choice. Inside the walls, the old and the very young fall sick first.']],
    rise: [3, ['The rising at # did not begin with lords. Tax was asked twice from the same field, and then people stopped paying.', 'People at # have turned out your officers. They say that no ruler helped them, and that two rulers taxed them.']],
    levy: [1, ['Around # so many men have gone to the army that women, children and the old bring in the crop.', 'Another call for men at #. In some houses there is now nobody to hold the plough.']],
    hunger: [3, ['Hunger near #. First people sell their pots, then the ox, then the land. After that they take to the road.', 'Around # the grain dealers have shut their doors. Farmers eat the seed that was meant for the next sowing.']]
  };
  const word = (g, k, town) => { const T = box(g); if (!T.q.some((q) => q[0] === k && q[1] === town)) T.q.push([k, town, g.turn]); if (T.q.length > 12) T.q.shift(); };
  const tell = (g) => {
    const T = box(g); T.q = T.q.filter((q) => g.turn - q[2] <= 3); if (!T.q.length || (T.last && g.turn - T.last < GAP)) return; const q = T.q.reduce((a, b) => (WORD[b[0]][0] > WORD[a[0]][0] ? b : a)), L = WORD[q[0]][1], n = T.at[q[0]] || 0;
    T.at[q[0]] = n + 1; T.last = g.turn; T.q = []; const x = L[n % L.length].replace('#', q[1]); g.news.push('Word from below. ' + x); S.log(g, 'Word from below. ' + x, me(g), 'below'); (T.told = T.told || []).push([S.dateText(g), x]); if (T.told.length > 30) T.told.shift();
  };

  wrap('onCapture', (was, g, c, old, s, u, peaceful) => { was(g, c, old, s, u, peaceful); const k = me(g); if (k < 0) return; if (s === k) { const T = box(g); if (peaceful) T.open++; else { T.storm.push(c.n); word(g, 'storm', c.n); } } else if (old === k) { box(g).lost++; if (!peaceful) word(g, 'lost', c.n); } });
  wrap('onKill', (was, g, a, d) => { was(g, a, d); const k = me(g); if (k < 0) return; if (d.s === k) box(g).fell++; else if (a.s === k) box(g).slain++; });
  wrap('revolt', (was, g, c) => { const k = me(g), mine = k >= 0 && c.own === k; was(g, c); if (mine) { box(g).rise++; word(g, 'rise', c.n); } });
  wrap('recruit', (was, g, s, c, t) => { const gold = g.sides[s].gold, u = was(g, s, c, t); if (u && s === me(g)) { const T = box(g); T.raised++; T.war += gold - g.sides[s].gold; T.lev[c.id] = (T.lev[c.id] || 0) + 1; if (T.lev[c.id] % 3 === 0) word(g, 'levy', c.n); } return u; });
  wrap('startConquestSide', (was, g, s) => { was(g, s); if (s !== me(g)) return; const b = g.sides[s].last, T = box(g); if (b) { T.tax += b.inc; T.war += b.up; } });
  /* called by the calendar when rains fail or fever comes to one of the player's towns */
  S.hardship = (g, c) => { const k = me(g); if (k >= 0 && c.own === k) { box(g).hunger++; word(g, 'hunger', c.n); } };
  wrap('conquestRound', (was, g) => {
    const k = me(g); if (k >= 0 && g.sides[k].alive) { const T = box(g); /* an army at the gates is enough: it lives off the villages whether or not every road is closed */ for (const c of g.cities) { const by = (f) => S.neighbors(g._M, c.i).some((i) => g._at[i] && !g._at[i].rout && f(g._at[i].s)); if (c.own === k) { if (c.sg || by((s) => S.hostile(g, k, s))) { T.ringed++; word(g, 'ringed', c.n); } } else if (S.hostile(g, k, c.own) && by((s) => s === k)) { T.ring++; word(g, 'ring', c.n); } } }
    was(g); if (k >= 0 && !g.over) tell(g);
  });

  /* one line for a picture: the heaviest things first */
  S.tollLine = (g) => {
    const T = g.toll; if (!T) return ''; const n = (k, one, many) => (k ? (k === 1 ? '1 ' + one : k + ' ' + many) : ''), L = [n(T.storm.length, 'town stormed', 'towns stormed'), n(T.ring + T.ringed, 'fortnight with an army at the gates', 'fortnights with an army at the gates'), n(T.hunger, 'hunger or fever', 'hungers and fevers'), n(T.rise, 'rising', 'risings'), n(T.fell + T.slain, 'unit destroyed', 'units destroyed')].filter(Boolean).slice(0, 4); return L.length ? 'What it cost: ' + L.join(', ') + '.' : '';
  };
  /* the account, as rows of [what, how much, in plain words]. Only what did happen is listed */
  S.tollRows = (g) => {
    const T = g.toll; if (!T) return []; const R = [], add = (x, n, t) => { if (n) R.push([x, n, t]); }, uniq = T.storm.filter((n, i, L) => L.indexOf(n) === i), names = uniq.slice(0, 5).join(', ') + (uniq.length > 5 ? ' and ' + (uniq.length - 5) + ' more' : ''), fort = (n) => (n === 1 ? '1 fortnight' : n + ' fortnights');
    add('Towns you took by storm', T.storm.length, names + (T.storm.length === 1 ? '. It was plundered.' : '. Each was plundered.')); add('Towns that opened their gates to you', T.open, 'They were spared a storm, and paid all the same.'); add('Your armies at the gates', T.ring && fort(T.ring), 'Added up over all towns. Fields near the walls fed your men.'); add('The enemy at your gates', T.ringed && fort(T.ringed), 'Added up over all towns. Their people ate what was stored.'); add('Towns of yours that were taken', T.lost, 'The people there changed masters and were taxed by the new one.');
    add('Hunger and fever in your towns', T.hunger, 'Times that the rains failed or sickness came.'); add('Risings against you', T.rise, 'People who would not pay or obey any longer.'); add('Units called to arms', T.raised, 'Men taken from the plough and the loom.'); add('Your units destroyed in battle', T.fell, 'Most of their men did not come home.'); add('Enemy units you destroyed', T.slain, 'They had families too.');
    const r = T.tax > 0 ? Math.round((100 * T.war) / T.tax) : 0; add('Spent on war', r && r + ' gold', 'for every 100 gold your towns paid you.'); return R;
  };
})();
