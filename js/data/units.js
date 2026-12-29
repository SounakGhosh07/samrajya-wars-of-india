/* Terrain, troop types, weather, general traits. No troop type ever gains levels: quality is fixed by culture and era. */
(function () {
  'use strict';
  const S = window.SAM;

  /* cost: movement cost by class. 99 = cannot enter. def = defender multiplier */
  S.TERRAIN = [
    { id: 'sea', n: 'Sea', def: 1, cost: { inf: 99, cav: 99, ele: 99, art: 99, sup: 99, nav: 1 }, forage: 0 },
    { id: 'plain', n: 'Plain', def: 1, cost: { inf: 1, cav: 1, ele: 1, art: 1, sup: 1, nav: 99 }, forage: 0.6 },
    { id: 'farm', n: 'Farmland', def: 1.02, cost: { inf: 1, cav: 1, ele: 1, art: 1, sup: 1, nav: 99 }, forage: 1 },
    { id: 'forest', n: 'Forest', def: 1.3, cost: { inf: 2, cav: 3, ele: 2, art: 3, sup: 3, nav: 99 }, forage: 0.5 },
    { id: 'hills', n: 'Hills', def: 1.36, cost: { inf: 2, cav: 3, ele: 2, art: 3, sup: 3, nav: 99 }, forage: 0.4 },
    { id: 'mount', n: 'Mountains', def: 1.6, cost: { inf: 3, cav: 5, ele: 99, art: 99, sup: 5, nav: 99 }, forage: 0.1 },
    { id: 'desert', n: 'Desert', def: 0.96, cost: { inf: 2, cav: 2, ele: 3, art: 3, sup: 2, nav: 99 }, forage: 0 },
    { id: 'marsh', n: 'Marsh', def: 1.08, cost: { inf: 2, cav: 3, ele: 2, art: 4, sup: 4, nav: 99 }, forage: 0.3 },
    { id: 'peak', n: 'High peaks', def: 1.6, cost: { inf: 99, cav: 99, ele: 99, art: 99, sup: 99, nav: 99 }, forage: 0 }
  ];
  S.T = {}; S.TERRAIN.forEach((t, i) => (S.T[t.id] = i));

  S.QUALITY = [
    { n: 'Raw', x: 0.84 }, { n: 'Trained', x: 1 }, { n: 'Veteran', x: 1.13 }, { n: 'Elite', x: 1.26 }
  ];

  /* m melee, r ranged, rg range, d defence, mv move, hp strength, sg wall damage, gun uses gunpowder
     g gold, men manpower, h horses, e elephants, p powder, up upkeep per turn */
  const U = {
    levy:   { n: 'Levy Foot', c: 'inf', m: 16, r: 0, rg: 1, d: 15, mv: 3, hp: 100, sg: 2, g: 30, men: 10, up: 1, t: 'Village militia called up with their own arms. Cheap, quick to raise, quick to run.' },
    spear:  { n: 'Spearmen', c: 'inf', m: 23, r: 0, rg: 1, d: 25, mv: 3, hp: 100, sg: 3, g: 55, men: 10, up: 2, t: 'A dense hedge of spears. Stops horsemen better than anything else on foot.' },
    archer: { n: 'Foot Archers', c: 'inf', m: 12, r: 21, rg: 2, d: 14, mv: 3, hp: 90, sg: 1, g: 55, men: 9, up: 2, t: 'Bowmen who shoot from two hexes. Helpless if horse gets among them.' },
    sword:  { n: 'Swordsmen', c: 'inf', m: 31, r: 0, rg: 1, d: 22, mv: 3, hp: 100, sg: 6, g: 75, men: 10, up: 3, t: 'Sword and shield assault foot. The best troops for storming walls.' },
    match:  { n: 'Matchlockmen', c: 'inf', m: 16, r: 30, rg: 1, d: 21, mv: 3, hp: 100, sg: 4, g: 80, men: 10, p: 1, up: 3, gun: 1, t: 'Musketeers with matchlocks. Deadly to elephants, nearly useless in heavy rain.' },
    sepoy:  { n: 'Sepoy Infantry', c: 'inf', m: 26, r: 37, rg: 1, d: 29, mv: 3, hp: 100, sg: 6, g: 125, men: 10, p: 1, up: 4, gun: 1, t: 'Drilled flintlock infantry with bayonets. Forms square against horse.' },
    euro:   { n: 'European Infantry', c: 'inf', m: 33, r: 43, rg: 1, d: 34, mv: 3, hp: 100, sg: 8, g: 210, men: 10, p: 1, up: 7, gun: 1, t: 'Line infantry from overseas. Few, costly and very steady.' },
    rifle:  { n: 'Riflemen', c: 'inf', m: 28, r: 44, rg: 2, d: 34, mv: 3, hp: 100, sg: 7, g: 180, men: 10, p: 1, up: 5, gun: 1, dry: 1, t: 'Regular infantry with breech-loading rifles and metal cartridges. They kill from two hexes and rain hardly matters.' },
    irreg:  { n: 'Irregular Riflemen', c: 'inf', m: 22, r: 34, rg: 2, d: 24, mv: 4, hp: 90, sg: 2, g: 90, men: 9, up: 2, gun: 1, dry: 1, t: 'Tribesmen, rebels and guerrillas with captured or home-made rifles. Quick over bad ground, weak in the open.' },
    harch:  { n: 'Horse Archers', c: 'cav', m: 21, r: 23, rg: 2, d: 19, mv: 5, hp: 80, sg: 0, g: 115, men: 7, h: 1, up: 4, t: 'Mounted bowmen from Turkic and Mongol tradition. Shoot, then stay out of reach.' },
    hcav:   { n: 'Heavy Horse', c: 'cav', m: 40, r: 0, rg: 1, d: 28, mv: 4, hp: 90, sg: 0, g: 150, men: 7, h: 2, up: 5, t: 'Armoured lancers on big war horses. Their charge on open ground decides battles.' },
    lcav:   { n: 'Light Horse', c: 'cav', m: 27, r: 0, rg: 1, d: 18, mv: 6, hp: 80, sg: 0, g: 85, men: 7, h: 1, up: 3, t: 'Fast raiders on hardy ponies. They slip past enemy lines and cut supply.' },
    rath:   { n: 'War Chariots', c: 'cav', m: 29, r: 23, rg: 2, d: 22, mv: 4, hp: 90, sg: 0, g: 110, men: 7, h: 2, up: 4, t: 'Horse-drawn cars with a driver and archers. They shoot, then crash into loose foot. Mud, trees and hills stop their wheels.' },
    camel:  { n: 'Camel Guns', c: 'cav', m: 15, r: 28, rg: 2, d: 17, mv: 5, hp: 80, sg: 0, g: 130, men: 6, h: 1, p: 1, up: 4, gun: 1, t: 'Zamburaks: swivel guns fired from kneeling camels. Mobile fire, good in desert.' },
    wele:   { n: 'War Elephants', c: 'ele', m: 48, r: 0, rg: 1, d: 32, mv: 3, hp: 120, sg: 10, g: 210, men: 5, e: 1, up: 7, t: 'Breaks infantry lines and scares horses. Gunfire may send it back through your own men.' },
    gele:   { n: 'Gun Elephants', c: 'ele', m: 37, r: 27, rg: 2, d: 30, mv: 3, hp: 120, sg: 6, g: 260, men: 5, e: 1, p: 1, up: 8, gun: 1, t: 'Elephants carrying swivel guns and archers in the howdah.' },
    mang:   { n: 'Mangonels', c: 'art', m: 4, r: 25, rg: 2, d: 8, mv: 2, hp: 70, sg: 22, g: 110, men: 6, up: 3, t: 'Stone-throwing engines for breaking walls before gunpowder.' },
    bomb:   { n: 'Bombards', c: 'art', m: 4, r: 38, rg: 3, d: 8, mv: 2, hp: 70, sg: 38, g: 240, men: 6, p: 2, up: 6, gun: 1, t: 'Huge siege guns dragged by hundreds of oxen. Slow, but no wall lasts.' },
    fgun:   { n: 'Field Guns', c: 'art', m: 6, r: 40, rg: 2, d: 12, mv: 2, hp: 70, sg: 16, g: 190, men: 6, p: 2, up: 5, gun: 1, t: 'Bronze field cannon. Terrible against packed troops, lost if cavalry reaches them.' },
    harty:  { n: 'Horse Artillery', c: 'art', m: 8, r: 36, rg: 2, d: 14, mv: 4, hp: 70, sg: 8, g: 240, men: 6, h: 1, p: 2, up: 6, gun: 1, t: 'Light guns with horse teams that keep pace with the army.' },
    rocket: { n: 'Mysore Rockets', c: 'art', m: 12, r: 28, rg: 3, d: 14, mv: 3, hp: 80, sg: 4, g: 150, men: 7, p: 2, up: 4, gun: 1, t: 'Iron-cased rockets with sword blades. Inaccurate, but they wreck morale.' },
    mgun:   { n: 'Machine Guns', c: 'art', m: 10, r: 52, rg: 2, d: 22, mv: 3, hp: 75, sg: 2, g: 250, men: 5, p: 2, up: 5, gun: 1, dry: 1, t: 'Gatlings, then Maxims, then Brens and Vickers. Murder to anything that charges across open ground.' },
    qgun:   { n: 'Rifled Field Guns', c: 'art', m: 6, r: 52, rg: 3, d: 14, mv: 3, hp: 70, sg: 22, g: 280, men: 6, h: 1, p: 2, up: 6, gun: 1, dry: 1, t: 'Breech-loading field and mountain guns that hit from three hexes away.' },
    howz:   { n: 'Heavy Howitzers', c: 'art', m: 4, r: 54, rg: 4, d: 8, mv: 2, hp: 70, sg: 46, g: 350, men: 6, p: 3, up: 8, gun: 1, dry: 1, t: 'Siege batteries drawn by elephants, bullocks and later lorries. Forts and bunkers do not survive them.' },
    acar:   { n: 'Armoured Cars', c: 'cav', m: 28, r: 34, rg: 1, d: 34, mv: 6, hp: 80, sg: 1, g: 280, men: 4, p: 1, up: 6, gun: 1, dry: 1, mot: 1, t: 'Machine guns behind steel plate on wheels. Fast on roads, helpless in jungle.' },
    tank:   { n: 'Tanks', c: 'cav', m: 48, r: 44, rg: 1, d: 48, mv: 4, hp: 110, sg: 14, g: 460, men: 5, p: 2, up: 9, gun: 1, dry: 1, mot: 1, t: 'Stuarts, Lees and Chi-Has. Foot soldiers without guns can do almost nothing to them.' },
    rboat:  { n: 'River Boats', c: 'nav', m: 24, r: 18, rg: 1, d: 20, mv: 5, hp: 90, sg: 2, g: 80, men: 8, up: 2, t: 'War boats packed with archers and gunners. They rule rivers and help armies cross.' },
    galley: { n: 'Sea Galleys', c: 'nav', m: 31, r: 23, rg: 1, d: 26, mv: 6, hp: 100, sg: 6, g: 130, men: 9, up: 4, t: 'Big sewn-plank ships of the monsoon trade, crowded with archers and boarders. They cross open sea.' },
    wship:  { n: 'Coastal Warships', c: 'nav', m: 25, r: 34, rg: 2, d: 27, mv: 6, hp: 100, sg: 10, g: 190, men: 9, p: 1, up: 5, gun: 1, t: 'Ghurabs and gallivats: fast coastal gunships.' },
    india:  { n: 'Ocean Warship', c: 'nav', m: 28, r: 50, rg: 2, d: 38, mv: 6, hp: 120, sg: 18, g: 380, men: 10, p: 2, up: 9, gun: 1, t: 'Deep-hulled European ship with heavy broadsides.' },
    steamer: { n: 'Steam Gunboats', c: 'nav', m: 20, r: 40, rg: 2, d: 30, mv: 7, hp: 100, sg: 10, g: 250, men: 8, p: 1, up: 6, gun: 1, t: 'Flat iron steamers with swivel guns. They fight their way up rivers against wind and current.' },
    cruiser: { n: 'Cruisers', c: 'nav', m: 24, r: 62, rg: 3, d: 54, mv: 8, hp: 130, sg: 26, g: 560, men: 10, p: 3, up: 10, gun: 1, dry: 1, t: 'Steel warships with long guns. Nothing built of wood can stay in the same sea.' },
    train:  { n: 'Supply Train', c: 'sup', m: 3, r: 0, rg: 1, d: 8, mv: 3, hp: 60, sg: 0, g: 60, men: 5, up: 1, t: 'Banjara bullocks carrying grain. A moving supply base for the army around it.' },
    garrison: { n: 'Garrison', c: 'inf', m: 17, r: 12, rg: 1, d: 20, mv: 0, hp: 100, sg: 0, g: 0, men: 0, up: 0, t: 'Town guards and fort crew.' }
  };
  for (const k in U) U[k].id = k;
  S.UNITS = U;
  S.UNIT_ORDER = ['levy', 'spear', 'archer', 'sword', 'match', 'sepoy', 'euro', 'rifle', 'irreg', 'harch', 'hcav', 'lcav', 'rath', 'camel', 'wele', 'gele', 'mang', 'bomb', 'fgun', 'harty', 'rocket', 'mgun', 'qgun', 'howz', 'acar', 'tank', 'rboat', 'galley', 'wship', 'india', 'steamer', 'cruiser', 'train'];
  S.CLASS_NAME = { inf: 'Infantry', cav: 'Cavalry', ele: 'Elephants', art: 'Artillery', nav: 'Ships', sup: 'Supply' };

  /* Matchups: attacker -> defender multipliers, with the reason shown in the forecast */
  S.matchup = (a, d) => {
    const A = U[a], D = U[d];
    /* the industrial age */
    if (D.mot) { if (A.mot) return null; if (A.c === 'art') return a === 'mgun' ? [0.6, 'Bullets on steel plate'] : [1.25, 'Guns against armour']; if (A.c === 'nav') return null; return a === 'rifle' ? [0.7, 'Rifles against armour'] : [0.4, 'No answer to armour']; }
    if (A.mot) { if (D.c === 'inf') return d === 'rifle' ? [1.1, 'Armour against foot'] : [1.35, 'Armour against foot']; if (D.c === 'art') return [1.3, 'Armour among the guns']; if (D.c === 'cav' || D.c === 'sup') return [1.4, 'Armour against horse']; return null; }
    if (a === 'mgun' && (D.c === 'cav' || D.c === 'ele')) return [1.4, 'Machine guns against a charge'];
    if (a === 'mgun' && D.c === 'inf') return [1.12, 'Machine guns against foot'];
    if (d === 'mgun' && A.rg === 1 && A.r <= A.m) return [0.6, 'Charging machine guns'];
    if (A.c === 'cav' && A.rg === 1 && (d === 'rifle' || d === 'irreg')) return [d === 'rifle' ? 0.66 : 0.95, 'Horse against rifles'];
    if (a === 'spear' && D.c === 'cav') return [1.45, 'Spears against horse'];
    if (a === 'spear' && D.c === 'ele') return [1.2, 'Spears against elephants'];
    if (A.c === 'cav' && A.rg === 1 && d === 'spear') return [0.66, 'Horse against spears'];
    if (A.c === 'cav' && A.rg === 1 && (d === 'sepoy' || d === 'euro')) return [0.8, 'Horse against squares'];
    if (A.c === 'cav' && A.rg === 1 && (d === 'archer' || d === 'match' || d === 'levy')) return [1.25, 'Horse among loose foot'];
    if (A.c === 'cav' && A.rg === 1 && D.c === 'art') return [1.55, 'Horse among the guns'];
    if (A.c === 'cav' && A.rg === 1 && D.c === 'ele') return [0.72, 'Horses fear elephants'];
    if (A.c === 'cav' && D.c === 'sup') return [1.5, 'Raiding the baggage'];
    if (A.c === 'ele' && D.c === 'cav') return [1.22, 'Horses fear elephants'];
    if (A.c === 'ele' && D.c === 'inf' && !D.gun) return [1.18, 'Elephants against foot'];
    if (A.gun && D.c === 'ele') return [1.28, 'Gunfire against elephants'];
    if (a === 'archer' && D.c === 'ele') return [0.85, 'Arrows against elephants'];
    if (A.c === 'art' && D.c === 'nav') return [1.1, 'Guns against boats'];
    if (A.c === 'inf' && D.c === 'art') return [1.3, 'Foot among the guns'];
    return null;
  };

  S.WEATHER = {
    clear: { n: 'Clear', i: '☀', t: 'No effect.' },
    heat: { n: 'Great heat', i: '🔥', t: 'Units tire faster.', fat: 5 },
    rain: { n: 'Rain', i: '🌧', gun: 0.55, bow: 0.8, mv: -1, t: 'Powder is damp and bowstrings slack. Movement -1. No cavalry charges.' },
    storm: { n: 'Storm', i: '⛈', gun: 0.35, bow: 0.6, mv: -1, vis: -1, t: 'Firearms mostly fail. Movement -1. No cavalry charges.' },
    fog: { n: 'Mist', i: '🌫', vis: -2, rg: 1, t: 'Sight is short and nothing can shoot beyond one hex.' },
    dust: { n: 'Dust wind', i: '🌪', vis: -1, bow: 0.75, t: 'Archery suffers and sight is short.' }
  };

  S.TRAITS = {
    shock: { n: 'Shock Leader', t: 'Cavalry and elephant attacks +15%.' },
    siege: { n: 'Siegemaster', t: 'Damage to walls +40%, storming +10%.' },
    wall: { n: 'Stubborn Defender', t: 'Defence +14%.' },
    ganimi: { n: 'Mountain Fighter', t: 'Attack and defence +20% in hills, forest and mountains. Rough ground costs less.' },
    inspire: { n: 'Inspiring', t: 'Friends within 2 hexes recover morale every turn.' },
    river: { n: 'River Commander', t: 'Attack and defence +20% on or beside rivers and coasts.' },
    supply: { n: 'Quartermaster', t: 'The unit never starves and tires slowly.' },
    gunner: { n: 'Master Gunner', t: 'Gunpowder attacks +15%.' },
    cunning: { n: 'Ambusher', t: 'Flank and rear attacks do an extra 15%.' },
    steady: { n: 'Unshaken', t: 'Morale losses 40% smaller.' },
    swift: { n: 'Swift Marcher', t: 'Movement +1.' },
    terror: { n: 'Feared', t: 'Enemy morale losses 30% larger.' },
    fickle: { n: 'Uncertain Loyalty', t: 'Can be bribed or may stand aside at a bad moment.' },
    envoy: { n: 'Negotiator', t: 'Better odds when asking forts to surrender and in treaties.' }
  };
  S.RATINGS = ['inf', 'cav', 'gun', 'siege', 'log', 'lead'];
  S.RATING_NAME = { inf: 'Infantry', cav: 'Horse & elephants', gun: 'Guns & ships', siege: 'Siege', log: 'Logistics', lead: 'Leadership' };
})();
