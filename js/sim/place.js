/* What the land allows. An empire may know how to use elephants, but it cannot raise them in Kabul.
   S.placeOf(c, t, year) -> { no: reason } when a troop cannot be raised in this town, else { k: price factor, why }.
   Troops raised elsewhere can still march there. Regions come from the longitude and latitude of the town. */
(function () {
  'use strict';
  const S = window.SAM, U = S.UNITS, C = S.INDIA.CITIES, set = (t) => new Set(t.split(' '));
  /* elephant forests beyond the towns marked as elephant country, and one that was cleared early: Porus and Taxila still had theirs */
  const HERDS = Object.keys(C).filter((id) => C[id][5].includes('e')).concat('ava prome pegu mrauku rewa'.split(' ')), OLD = ['rohtas'], OLD_TILL = 300;
  const COLD = set('kabul ghazni kandahar kalat bannu leh srinagar punakha'), INDUS = set('peshawar attock'), SAND = set('jaisalmer bikaner');
  const PEAKS = set('leh punakha gorkha kathmandu almora garhwal'), HILLS = set('leh punakha gorkha kathmandu almora garhwal srinagar kangra jammu kohima imphal maibang');
  const LANKA = set('jaffna polonnaruwa kandy colombo galle trinco'), COAST = set('vasai bombay janjira raigad dabhol goa mangalore cannanore calicut cochin quilon');
  /* where a kind of soldier was traditionally hired: a little cheaper there */
  const HOME = [
    [set('patna rohtasgarh varanasi jaunpur ayodhya lucknow'), ['match', 'sepoy', 'rifle'], 'The villages of Bhojpur and Awadh have sent men to every army'],
    [set('gorkha kathmandu garhwal almora kangra'), ['irreg', 'sepoy', 'rifle', 'sword'], 'Hill men are hired here'],
    [set('calicut cannanore cochin quilon'), ['sword'], 'The Nairs train with the sword from childhood'],
    [set('peshawar bannu kabul'), ['irreg'], 'Every man in these hills carries a gun'],
    [set('dhaka sonargaon egarasindur bakla bhulua jessore sylhet satgaon ghoraghat gauhati garhgaon'), ['rboat'], 'Boat builders live on these rivers'],
    [set('pune ahmadnagar salher solapur kolhapur devagiri'), ['lcav'], 'The Deccan breeds small hardy ponies']
  ];
  const lonlat = (c) => [C[c.id][1], C[c.id][2]];
  const far = (c, ids) => { const [x, y] = lonlat(c), q = Math.cos((y * Math.PI) / 180); return Math.min(...ids.map((id) => Math.hypot((C[id][1] - x) * q, C[id][2] - y))); };
  /* how dear a war horse is: bred or brought overland in the north-west, shipped to the south, and soon dead in the wet east */
  const horse = (c) => {
    const [x, y] = lonlat(c); if (c.horse) return c.port ? 1.05 : x > 90 ? 1.1 : 0.9; if (LANKA.has(c.id)) return 1.5; if (x > 91.4) return 1.5; if (x >= 86 && y >= 20) return 1.4; if (x >= 81 && y < 24) return 1.35; if (y < 15) return 1.3; if (y < 23.5) return 1.1; return x < 80 ? 1 : 1.1;
  };

  const sea = ['galley', 'wship', 'india', 'cruiser'];
  S.placeOf = (c, t, year) => {
    const k = U[t], [x, y] = lonlat(c), id = c.id, no = (r) => ({ no: r, k: 1 }); let f = 1, why = '';
    if (k.c === 'ele') {
      if (COLD.has(id)) return no('Too cold and dry to keep a herd'); if (SAND.has(id)) return no('No water or fodder for elephants'); if (INDUS.has(id) && year >= OLD_TILL) return no('No elephants live so far west');
      const d = far(c, year < OLD_TILL ? HERDS.concat(OLD) : HERDS); f = d <= 2.5 ? 0.85 : 1 + Math.min(0.6, (d - 2.5) * 0.055); why = d <= 2.5 ? 'Caught in the forests nearby' : f > 1.08 ? 'Brought from distant forests' : '';
    } else if (t === 'camel') {
      if (HILLS.has(id)) return no('No camels in the mountains'); if (x > 82 || y < 15.5 || COAST.has(id)) return no('Camels sicken in this wet country'); if (x < 75.8 && y > 24) { f = 0.85; why = 'Camel country'; }
    } else if (k.c === 'cav' && k.h) {
      if (id === 'leh') return no('Only small ponies here'); if (t === 'rath' && (HILLS.has(id) || x > 91.4)) return no('No open plain for chariots'); if (t === 'harch' && (y < 14 || x > 90.4)) return no('No mounted bowmen live here');
      f = horse(c); if (t === 'lcav' && f > 1) f = 1 + (f - 1) * 0.5; why = f < 1 ? 'Good horses are at hand' : f > 1.15 ? 'Horses must be brought from far away' : '';
    } else if (sea.includes(t) && !c.port && !(S.buildIndia().delta[c.i] && (t === 'galley' || t === 'wship'))) return no('Needs a seaport');
    else if (PEAKS.has(id) && ['bomb', 'howz', 'tank', 'acar'].includes(t)) return no('No road for ' + (k.mot ? 'motors' : 'heavy guns') + ' in these mountains');
    for (const [towns, L, x0] of HOME) if (towns.has(id) && L.includes(t) && f > 0.87) { f = Math.min(f * 0.87, 1); why = x0; }
    return { k: f, why };
  };
  /* price factor of troop t here. Horses and elephants are priced by the place, not by who pays; other troops keep the price of their power */
  S.placePrice = (c, t, year, rk) => { const k = U[t]; if (!c) return rk; const p = S.placeOf(c, t, year); return ((k.c === 'cav' && k.h) || k.c === 'ele' ? Math.min(1, t === 'lcav' ? rk : 1) : rk) * p.k; };
})();
