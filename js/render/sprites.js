/* Troop and town pictures. Units face right and are mirrored for the left. Feet stand on 0,0. */
(function () {
  'use strict';
  const S = window.SAM, { sh, ln, ci, INK } = S, SK = ['#7a4a30', '#8d5a3a', '#a06a44'], WOOD = '#7a5230', STEEL = '#cfd4d2', BRONZE = '#b8863b', CREAM = '#efe6cf';

  const STYLE = { euro: 'tric', rajput: 'turban', turk: 'helm', mongol: 'helm', mughal: 'mug', afghan: 'loose', deccan: 'mug', south: 'knot', southsea: 'knot', vijaya: 'cone', malabar: 'knot', bengal: 'band', odisha: 'band', assam: 'japi', arakan: 'band', burma: 'band', lanka: 'knot', hill: 'cap', forest: 'band', gujarat: 'turban', sindh: 'turban', maratha: 'pagdi', scindia: 'pagdi', nizam: 'mug', awadh: 'mug', jat: 'turban', sikh: 'sikh', mysore: 'stripe', siddi: 'turban', magadha: 'knot', gupta: 'band', punjab: 'turban', gana: 'turban', yavana: 'crest', saka: 'point', kushan: 'point', huna: 'helm', dakkhin: 'knot', arab: 'turban', ghazna: 'helm', raj: 'turban', state: 'pagdi', rebel: 'turban', gurkha: 'pill', kabuli: 'loose', ava: 'band', japan: 'peak', ina: 'fore', xforce: 'tin', guerrilla: 'turban', tribal: 'loose', naga: 'knot', baloch: 'loose', persia: 'mug', angre: 'pagdi', manipur: 'turban' };
  const BARE = { south: 1, southsea: 1, malabar: 1, lanka: 1, bengal: 0, forest: 1, odisha: 1, vijaya: 1, magadha: 1, dakkhin: 1, punjab: 1 };

  const hat = (c, k, P) => {
    const cl = P.cloth;
    if (k === 'turban' || k === 'loose') { sh(c, 'M-3.9 -25 Q-4.8 -30 0.6 -30.2 Q6 -30 5 -24.8 Q0.6 -27.4 -3.9 -25Z', k === 'loose' ? '#e2d9c3' : cl, 0.8); if (k === 'loose') sh(c, 'M-3.6 -25.4 L-6.4 -19 L-3.6 -20Z', '#e2d9c3', 0.7); else ln(c, 'M-3.6 -27 Q1 -30 4.8 -27', S.shade(cl, -0.35), 0.6); }
    else if (k === 'mug') { sh(c, 'M-3.6 -25 Q-4 -29 0.6 -29 Q5.2 -29 4.8 -25 Q0.6 -27.2 -3.6 -25Z', cl, 0.8); sh(c, 'M-1.8 -28.6 Q0 -32 3 -28.6Z', S.shade(cl, 0.2), 0.7); }
    else if (k === 'pagdi') { sh(c, 'M-4.2 -25.4 Q-4.6 -28.6 1 -29 Q6.6 -28.4 5.6 -25 Q1 -27 -4.2 -25.4Z', cl, 0.8); sh(c, 'M2.6 -28.6 Q5.4 -31.6 7 -28Z', S.shade(cl, 0.2), 0.7); }
    else if (k === 'sikh') { sh(c, 'M-4 -24.6 Q-5 -31.6 0.6 -31.8 Q6.2 -31.6 5.2 -24.6 Q0.6 -29 -4 -24.6Z', cl, 0.8); ci(c, 0.8, -29.3, 1.1, null, 0.6, '#f3f3ee'); }
    else if (k === 'helm') { sh(c, 'M-3.2 -24.8 Q-3 -28.6 0.6 -31.4 Q4.2 -28.6 4.4 -24.8 Q0.6 -26.6 -3.2 -24.8Z', '#aeb4b1', 0.8); ln(c, 'M0.6 -31 V-34', INK, 0.8); sh(c, 'M-3.4 -25 L-4 -20.6 L-1 -21.4 L-1.4 -25Z', '#8a918e', 0.6); }
    else if (k === 'cone') { sh(c, 'M-3 -25 Q-2.4 -31 1.6 -32.6 Q4 -30 4.2 -25 Q0.6 -26.8 -3 -25Z', cl, 0.8); }
    else if (k === 'japi') { sh(c, 'M-7 -25 Q-2 -27.6 0.6 -31.4 Q3.2 -27.6 8.2 -25 Q0.6 -27 -7 -25Z', '#dcb96a', 0.8); }
    else if (k === 'knot') { sh(c, 'M-2.9 -24.4 Q-3 -28 0.6 -28 Q4 -28 3.6 -25.6 Q0 -26.6 -2.9 -24.4Z', '#1d1410', 0.5); ci(c, -1.8, -28.4, 1.6, '#1d1410'); }
    else if (k === 'band') { sh(c, 'M-2.9 -24.6 Q-3 -28.2 0.6 -28.2 Q4 -28.2 3.8 -25Z', '#1d1410', 0.5); ln(c, 'M-3 -25.8 Q0.6 -27.2 4 -25.6', cl, 1.6); ln(c, 'M-3 -25.6 L-6 -23.4', cl, 1.2); }
    else if (k === 'cap') { sh(c, 'M-3 -25.2 Q-3 -28.8 0.6 -29 Q4.6 -28.8 4.2 -25.2 Q0.6 -26.8 -3 -25.2Z', '#33302c', 0.7); ln(c, 'M-3 -25.6 Q0.6 -27 4.2 -25.4', cl, 1.2); }
    else if (k === 'stripe') { sh(c, 'M-3.9 -25 Q-4.6 -30 0.6 -30.2 Q6 -30 5 -24.8 Q0.6 -27.4 -3.9 -25Z', cl, 0.8); ln(c, 'M-2.4 -26.4 L-1 -30 M1 -26.8 L1.8 -30 M3.8 -26 L4 -29.4', '#3a1a44', 0.9); }
    else if (k === 'tric') { sh(c, 'M-5.6 -25 Q-4 -29.6 0.8 -28.6 Q5.4 -29.8 7 -25.4 Q0.8 -27.2 -5.6 -25Z', '#23201e', 0.8); ln(c, 'M-5 -25.6 Q0.8 -27.8 6.4 -25.8', '#e6cf86', 0.7); }
    else if (k === 'crest') { sh(c, 'M-3 -24.6 Q-3.4 -29.4 0.8 -29.6 Q4.8 -29.2 4.4 -25 L4 -21.6 L2.2 -22.8 L2 -25.4Z', '#c0903f', 0.8); sh(c, 'M4.4 -29.4 Q2 -34.6 -3.4 -32.6 Q-7 -30 -6 -23 Q-4 -28.4 0 -29.8Z', cl, 0.8); }
    else if (k === 'point') { sh(c, 'M-3.4 -24.6 Q-3.6 -28.8 -1 -31 Q-2.6 -34.6 -5.4 -35 Q0.6 -37 3.4 -31 Q5 -28 4.6 -25 Q0.6 -26.6 -3.4 -24.6Z', cl, 0.8); sh(c, 'M-3.2 -25 L-4.4 -19.6 L-1.8 -20.8 L-1 -25Z', S.shade(cl, -0.2), 0.6); ln(c, 'M-3.4 -25.2 Q0.6 -27 4.6 -25.4', P.trim, 1.1); }
    else if (k === 'shako') { sh(c, 'M-2.8 -25 L-3.2 -31 L4.6 -31 L4.2 -25Z', '#23201e', 0.8); ln(c, 'M-2.8 -25.4 H4.4', '#e6cf86', 0.9); ci(c, 0.8, -28.6, 1, '#e6cf86'); ln(c, 'M0.8 -31 V-34', '#fff', 1.4); }
  };

  /* one foot soldier. P: palette, w: weapon */
  const man = (c, x, y, P, w, seat) => {
    c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
    const bare = P.bare && w !== 'musket' && !P.uni, sk = P.skin;
    if (!seat) {
      ln(c, 'M-1 -9 L-3.2 -1.2 L-1 0', INK, 3.8); ln(c, 'M1 -9 L3.4 -1.4 L5.8 -0.4', INK, 3.8); const lg = P.uni ? P.legs : sk; ln(c, 'M-1 -9 L-3.2 -1.2 L-1 0', lg, 2.4); ln(c, 'M1 -9 L3.4 -1.4 L5.8 -0.4', lg, 2.4);
      if (P.uni) { ln(c, 'M-3 -2 L-1 0', '#1d1410', 2.4); ln(c, 'M3.2 -2 L5.8 -0.4', '#1d1410', 2.4); } else sh(c, P.robe ? 'M-4.4 -13 L4.4 -13 L6 -4.4 Q0 -2.6 -5.8 -4.4Z' : 'M-4.3 -13 L4.4 -13 L5 -6.6 L1.4 -4.6 L-0.8 -6.8 L-4.8 -5Z', P.robe ? P.coat : CREAM, 0.8);
    }
    if (w === 'spear' || w === 'lance') { ln(c, w === 'lance' ? 'M-8 -13 L25 -23' : 'M6.4 1 L6.4 -40', INK, 2); ln(c, w === 'lance' ? 'M-8 -13 L25 -23' : 'M6.4 1 L6.4 -40', WOOD, 1.1); }
    if (w === 'bow') { sh(c, 'M-6.4 -21 L-3.6 -22 L-2 -12 L-4.6 -11.4Z', '#8a3a22', 0.7); ln(c, 'M-6 -21 L-7 -25 M-4.6 -21.6 L-5 -25.6', CREAM, 0.8); }
    if (w === 'guard') sh(c, 'M-3 -23 Q-9 -21 -8.4 -13 Q-6 -9.4 -3 -11Z', '#6b4527', 0.8);
    /* body */
    sh(c, 'M-4.3 -20.6 Q0 -22.4 4.3 -20.6 L4.8 -12 Q0 -10.6 -4.8 -12Z', bare ? sk : P.coat, 0.9);
    if (bare) ln(c, 'M-3.8 -20 Q0 -14 4.4 -13', P.coat, 1.9);
    if (P.mail) { sh(c, 'M-4 -20.2 Q0 -21.8 4 -20.2 L4.2 -14 H-4.2Z', '#9aa09c', 0.6); ln(c, 'M-3.6 -18 H3.8 M-3.8 -16 H4', 'rgba(40,40,40,.5)', 0.5); }
    if (P.uni) { ln(c, 'M-4 -20 L4.4 -13 M4 -20 L-4.4 -13', '#f8f3e6', 1.3); } else sh(c, 'M-4.8 -13.6 H4.8 V-11.4 H-4.8Z', P.trim, 0.6);
    /* head */
    ci(c, 0.6, -24, 3.1, sk, 0.8); if (P.beard) sh(c, 'M-1.6 -23 Q0.6 -18.6 3.6 -22.6 Q1.6 -22 -1.6 -23Z', P.beard); ci(c, 2.2, -24.2, 0.5, '#1d1410'); hat(c, P.hat, P);
    /* arms and weapon */
    const sl = bare ? sk : P.coat, arm = (d) => { ln(c, d, INK, 3.4); ln(c, d, sl, 2.1); };
    if (w === 'spear') { arm('M2.6 -19 L6 -15 L6.4 -18'); sh(c, 'M6.4 -47 L8.6 -40.6 L6.4 -38.6 L4.2 -40.6Z', STEEL, 0.7); sh(c, 'M6.4 -38 L0.6 -36 L6.4 -33.4Z', P.flag, 0.6); sh(c, 'M-7 -19 Q-1 -20.6 0.4 -14 Q-1 -8 -4.6 -7 Q-8.6 -11 -7 -19Z', P.shield, 0.9); ci(c, -3.6, -13.8, 1.2, BRONZE, 0.5); }
    else if (w === 'lance') { arm('M2 -19 L6 -15.4 L9 -18'); sh(c, 'M31 -25 L25 -24.8 L25.4 -21.6Z', STEEL, 0.7); sh(c, 'M22 -22.4 L15 -25.6 L16.6 -20.4Z', P.flag, 0.6); }
    else if (w === 'sword') { sh(c, 'M8 -21.6 Q16 -25 15 -34 Q17.8 -25.4 8.8 -19.4Z', STEEL, 0.7); arm('M2.8 -19.4 L7 -22 L8.4 -20.6'); ln(c, 'M6.8 -22.4 L9.8 -18.8', BRONZE, 1.3); ci(c, -2.6, -14.4, 5, P.shield, 0.9); ci(c, -2.6, -14.4, 3.2, null, 0.6, P.trim); ci(c, -2.6, -14.4, 1.2, BRONZE, 0.4); }
    else if (w === 'bow') { arm('M2.6 -19 L9.4 -18.6'); ln(c, 'M8.4 -29.6 Q14.6 -25 11.6 -18.6 Q14.6 -12 8.4 -8', INK, 2.4); ln(c, 'M8.4 -29.6 Q14.6 -25 11.6 -18.6 Q14.6 -12 8.4 -8', '#a5632b', 1.3); ln(c, 'M8.4 -29.6 L3 -18.6 L8.4 -8', '#f3ead4', 0.5); ln(c, 'M3 -18.7 L16 -18.7', '#e8dcc0', 0.9); }
    else if (w === 'musket') { ln(c, 'M-4.6 -15.6 L17 -21.6', INK, 3); ln(c, 'M-4.6 -15.6 L6 -18.6', WOOD, 2); ln(c, 'M5 -18.4 L17 -21.6', '#9aa09c', 1.2); if (P.bayo) ln(c, 'M17 -21.6 L23 -23.2', '#e6ebe8', 1); arm('M2 -19 L7 -17.6 L9 -19'); }
    else if (w === 'levy') { ln(c, 'M7 0 L7.6 -34', INK, 1.9); ln(c, 'M7 0 L7.6 -34', WOOD, 1.1); sh(c, 'M7.6 -34 Q3 -36 1.6 -31.6 Q5 -34 7.6 -31.4Z', STEEL, 0.6); arm('M2.6 -19 L6.4 -15.4 L7.2 -18'); }
    else if (w === 'ram') { ln(c, 'M2 -6 L13 -30', INK, 2.2); ln(c, 'M2 -6 L13 -30', WOOD, 1.2); arm('M2.6 -19 L7 -15.4 L8.4 -19.6'); }
    else if (w === 'whip') { arm('M2.6 -19 L7.4 -16'); ln(c, 'M7 -16 L12 -26', WOOD, 0.9); }
    else arm('M2.6 -19 L5.4 -13');
    c.restore();
  };

  const horse = (c, x, y, col, cloth, trim, armoured) => {
    c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; const d = S.shade(col, -0.3);
    const leg = (p, k) => { ln(c, p, INK, 3.9); ln(c, p, k, 2.5); }; leg('M-10 -14 L-15 -8 L-19 -4.4', d); leg('M7 -14 L13.4 -10.6 L18.6 -8.4', d);
    sh(c, 'M-13 -20 Q-20 -22 -22 -10.4 Q-17 -13 -12 -16Z', d, 0.8);
    sh(c, 'M-13.4 -17 Q-14 -23.4 -6 -23.4 L4.6 -23.4 Q8.8 -26 10.4 -31 L12.4 -35.6 L14.4 -33.6 Q19 -30 21 -26.8 L19.4 -24.4 L15 -26 Q14 -20 11.2 -15.4 Q4 -12 -6 -12.8 Q-12.6 -12.6 -13.4 -17Z', col, 1);
    leg('M-8.6 -13.4 L-8.4 -6.6 L-12.4 -0.8', col); leg('M5.6 -13.4 L9.6 -7 L15 -3.6', col);
    sh(c, 'M4.4 -23.6 Q8 -27 9.6 -32 L12.2 -35 Q10.4 -27 7.6 -22Z', '#2a1c14'); ci(c, 15.6, -30, 0.7, INK); ln(c, 'M19.4 -26 L12.4 -26.4 L6 -23', trim, 0.8);
    if (armoured) sh(c, 'M-13.6 -17 Q-14 -23.6 -6 -23.6 L4.6 -23.6 Q8.8 -26 10.4 -30 L14.6 -26.4 L11.4 -12.4 Q0 -8.6 -13 -11Z', cloth, 0.9); else sh(c, 'M-7 -23.8 L5 -23.8 L6 -14 Q0 -12.4 -7 -13.8Z', cloth, 0.8);
    ln(c, armoured ? 'M-13 -12 Q0 -9.8 11 -13.4' : 'M-6.6 -15 Q0 -13.8 5.6 -15.2', trim, 1.3); c.restore();
  };
  const rider = (c, x, y, P, w) => { c.save(); c.translate(x, y); ln(c, 'M0.6 -24 L4.6 -16.4 L3 -11.4', INK, 4); ln(c, 'M0.6 -24 L4.6 -16.4 L3 -11.4', P.uni ? P.legs : CREAM, 2.6); ln(c, 'M3 -11.4 L6 -11', '#4a2a18', 2.4); man(c, -0.6, -12, P, w, true); c.restore(); };
  const camel = (c, x, y, cloth, trim) => {
    c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; const k = '#c79a5e', d = '#a87c44', leg = (p, q) => { ln(c, p, INK, 3.6); ln(c, p, q, 2.3); };
    leg('M-9 -16 L-12 -8 L-10 0', d); leg('M9 -16 L12 -8 L10 0', d); sh(c, 'M-13 -18 Q-12 -25 -6 -25 Q-2 -34 4 -26 Q10 -26 12 -23 Q17 -25 17 -34 Q17 -38 21 -38 L26 -35 L25 -32.6 L21 -32.6 Q21 -20 12 -15 Q0 -11 -12 -14Z', k, 1); leg('M-7 -14 L-6 -7 L-7.6 0', k); leg('M6 -14 L7 -7 L5.4 0', k); sh(c, 'M-7 -26 L6 -27 L7 -14 Q0 -12 -7 -14Z', cloth, 0.8); ln(c, 'M-6.8 -15.4 Q0 -13.6 6.8 -15.4', trim, 1.3); ci(c, 21.6, -35.6, 0.6, INK); c.restore();
  };
  const elephant = (c, P, gun) => {
    const k = '#8b8580', d = '#6c6661', leg = (x, q) => sh(c, 'M' + x + ' -14 L' + (x - 0.4) + ' -1 Q' + (x + 3) + ' 1 ' + (x + 6.6) + ' -1 L' + (x + 6.4) + ' -14Z', q, 1); leg(-9, d); leg(3.6, d);
    ln(c, 'M-17.6 -26 Q-22 -20 -20 -12', INK, 2.2); ln(c, 'M-17.6 -26 Q-22 -20 -20 -12', d, 1.3); sh(c, 'M-17.4 -12 Q-21.6 -31 -6 -33 Q6 -34.6 11.4 -29 L13 -12 Q0 -7.6 -17.4 -12Z', k, 1.1); leg(-15.4, k); leg(7.4, k);
    sh(c, 'M8 -31 Q12 -38.6 19.4 -35.6 Q25.6 -32 24.6 -23.6 Q24 -15 26.6 -8.6 Q28.6 -3 24.4 -2.8 Q21.6 -4 21.4 -9.4 Q21 -15.4 18 -18.4 Q11 -18 8 -31Z', k, 1.1); ln(c, 'M22.6 -13 L25.4 -13.8 M22.8 -9.6 L26 -10.4', d, 0.8);
    sh(c, 'M16 -36.6 Q20 -37.6 23 -33 L20.6 -27.4 L15.6 -30Z', P.coat, 0.8); ln(c, 'M20 -28.4 L22.4 -33', P.trim, 1); ln(c, 'M19.6 -18.4 Q25 -14.6 30 -19.4', INK, 3); ln(c, 'M19.6 -18.4 Q25 -14.6 30 -19.4', '#f6efdc', 1.9); ci(c, 19.6, -25.4, 0.9, INK);
    sh(c, 'M9.4 -33 Q1.4 -33 3.4 -23 Q5.4 -16 11 -18.6 Q14.6 -22.6 13.4 -30.6Z', '#98908a', 1); sh(c, 'M-14 -32 Q-4 -35.6 5 -33 L6 -17 Q-4 -12.6 -14.6 -16.4Z', P.coat, 1); ln(c, 'M-14.2 -18.4 Q-4 -14.8 5.6 -19', P.trim, 1.7); for (let x = -11; x < 5; x += 5) ci(c, x, -25 - (x === -6 ? 1 : 0), 1.4, P.trim, 0.4);
    man(c, 8, -21.6, Object.assign({}, P, { mail: 0 }), 'none', true);
    if (gun) { man(c, -10, -28, P, 'bow', true); sh(c, 'M-13 -43 L3 -43 L4 -33 L-14 -33Z', '#a87432', 1); ln(c, 'M-13 -38 H3.4', '#e2bd62', 1); ln(c, 'M-4 -44 L15 -47', INK, 4.4); ln(c, 'M-4 -44 L15 -47', BRONZE, 3); ln(c, 'M-2 -40 V-45', INK, 1.4); } else { man(c, -9, -27.6, P, 'spear', true); man(c, -3.4, -27, P, 'bow', true); sh(c, 'M-14 -42 L2 -42 L3.4 -33 L-15.4 -33Z', '#a87432', 1); ln(c, 'M-14 -38.6 H2.4 M-14.6 -35.6 H3', '#e2bd62', 1); }
  };
  const wheel = (c, x, y, r) => { ci(c, x, y, r, '#8a5f36', 1.2); ci(c, x, y, r * 0.72, '#cdb68c', 0.6); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; ln(c, 'M' + x + ' ' + y + ' L' + (x + Math.cos(a) * r * 0.8) + ' ' + (y + Math.sin(a) * r * 0.8), '#5a3a1e', 1); } ci(c, x, y, r * 0.24, '#5a3a1e'); };
  const gun = (c, x, y, s, big) => { c.save(); c.translate(x, y); c.scale(s, s); ln(c, 'M-2 -7 L-17 -1', INK, 4); ln(c, 'M-2 -7 L-17 -1', WOOD, 2.6); wheel(c, 3, -6.6, 6.6); if (big) { sh(c, 'M-9 -14 L20 -20 Q23 -16 21.4 -11.4 L-8 -6 Q-12 -9 -9 -14Z', '#6f6a5c', 1.2); for (const q of [-4, 3, 10, 17]) ln(c, 'M' + q + ' ' + (-14.8 - q * 0.2) + ' L' + (q + 1.4) + ' ' + (-7 - q * 0.2), '#3f3b32', 1.5); ci(c, 21.6, -15.6, 2.6, '#1d1410'); } else { sh(c, 'M-6 -12.6 L18 -16.4 L18.6 -11.8 L-5 -7 Q-8.4 -9.4 -6 -12.6Z', BRONZE, 1.1); ln(c, 'M1 -13.6 L2 -8.4 M9 -15 L9.8 -10', '#7d5620', 1.2); sh(c, 'M17.4 -17.2 L19.8 -17.4 L20.4 -10.8 L18.2 -11Z', '#d09c4c', 0.8); } c.restore(); };
  const flagOn = (c, x, y, P, h) => { ln(c, 'M' + x + ' ' + y + ' V' + (y - h), INK, 1.5); sh(c, 'M' + x + ' ' + (y - h) + ' q6 -3 11 0 q4 2 7 0 l-3 5 l3 5 q-4 2 -8 0 q-5 -3 -10 0Z', P.flag, 0.7); };

  const DRAW = {
    foot: (n, w) => (c, P, k) => { const at = [[-12, -7], [9, -8], [-2, 3]].slice(3 - Math.max(1, Math.ceil((k / 3) * n))); at.forEach(([x, y], j) => man(c, x, y, Object.assign({}, P, { skin: SK[(j + P.sk) % 3] }), w)); },
    levy: (c, P, k) => DRAW.foot(3, 'levy')(c, Object.assign({}, P, { coat: S.mix(P.coat, '#d8cdb0', 0.55), hat: P.hat === 'tric' || P.hat === 'helm' ? 'band' : P.hat }), k),
    sepoy: (c, P, k) => DRAW.foot(3, 'musket')(c, Object.assign({}, P, { uni: 1, bayo: 1, legs: '#f3ecdb', hat: P.cul === 'euro' ? 'turban' : P.hat, cloth: P.cul === 'euro' ? '#2b3f6b' : P.cloth }), k),
    euro: (c, P, k) => DRAW.foot(3, 'musket')(c, Object.assign({}, P, { uni: 1, bayo: 1, legs: '#f3ecdb', skin: '#e0b496', sk: 0, hat: P.year > 1795 ? 'shako' : 'tric' }), k)
  };
  const cav = (w, arm) => (c, P, k) => { const cols = ['#7a4a26', '#d9cdb8', '#4a2f20', '#a5744a']; const two = k > 1; if (two) { horse(c, -9, -9, cols[P.sk % 4], P.coat, P.trim, arm); rider(c, -9, -9, P, w); } horse(c, two ? 5 : 0, 3, cols[(P.sk + 1) % 4], P.coat, P.trim, arm); rider(c, two ? 5 : 0, 3, P, w); };
  const PIC = {
    levy: DRAW.levy, spear: DRAW.foot(3, 'spear'), archer: DRAW.foot(3, 'bow'), sword: DRAW.foot(3, 'sword'), match: DRAW.foot(3, 'musket'), sepoy: DRAW.sepoy,
    euro: (c, P, k) => { const at = [[-12, -7], [9, -8], [-2, 3]].slice(3 - k); at.forEach(([x, y]) => man(c, x, y, Object.assign({}, P, { uni: 1, bayo: 1, bare: 0, legs: '#f3ecdb', skin: '#e0b496', beard: 0, hat: P.year > 1795 ? 'shako' : P.year < 1690 ? 'helm' : 'tric' }), 'musket')); },
    harch: cav('bow'), hcav: (c, P, k) => cav('lance', true)(c, Object.assign({}, P, { mail: P.year < 1720 ? 1 : 0, bare: 0 }), k), lcav: cav('sword'),
    rath: (c, P, k) => {
      const cols = ['#7a4a26', '#d9cdb8', '#4a2f20', '#a5744a'], one = (x, y) => { c.save(); c.translate(x, y); c.scale(0.86, 0.86); horse(c, 13, -4, cols[(P.sk + 2) % 4], P.coat, P.trim); horse(c, 15, 2, cols[P.sk % 4], P.coat, P.trim); ln(c, 'M-12 -8 L12 -15', INK, 3); ln(c, 'M-12 -8 L12 -15', WOOD, 1.8); wheel(c, -17, -5, 6); man(c, -12, -7, Object.assign({}, P, { mail: 0 }), 'whip', true); man(c, -20, -8, P, 'bow', true); ln(c, 'M-10 -24 L19 -25', '#4a2a18', 0.7); sh(c, 'M-27 -17 Q-18 -14.6 -9 -18.6 L-7.6 -6.6 H-25.4Z', P.coat, 1); ln(c, 'M-27 -17 Q-18 -14.6 -9 -18.6', P.trim, 1.6); wheel(c, -15, 1, 7); c.restore(); };
      if (k > 1) one(-3, -10); one(k > 1 ? 4 : 1, 3);
    },
    galley: (c, P) => { ln(c, 'M1 0 V-44', INK, 2.6); ln(c, 'M1 0 V-44', WOOD, 1.5); ln(c, 'M-15 -40 L17 -42', WOOD, 1.6); sh(c, 'M-15 -39.6 Q0 -38 17 -41.6 Q20 -26 15 -11 Q0 -6 -14 -11 Q-11 -26 -15 -39.6Z', '#f1e6cb', 1); S.emblem(c, P.em, 2, -25, 0.95, P.coat); for (const x of [-20, 19]) man(c, x, -4, P, 'bow', true); sh(c, 'M-30 -17 Q-24 -8 -16 -7 Q0 -4 18 -7 Q27 -9 31 -20 L33 -14 Q28 8 8 10 L-12 10 Q-27 5 -30 -17Z', '#7a4a26', 1.2); ln(c, 'M-26 -4 Q0 2 28 -5', P.trim, 1.7); for (let j = 0; j < 7; j++) ln(c, 'M' + (-17 + j * 6) + ' 2 l-5 10', '#d8c39a', 1.3); flagOn(c, -25, -13, P, 16); },
    rifle: (c, P, k) => PIC.sepoy(c, P, k), irreg: (c, P, k) => PIC.match(c, P, k),
    mgun: (c, P, k) => { if (k > 1) man(c, -14, -5, P, 'none'); man(c, -11, 3, P, 'none'); ln(c, 'M4 -8 L-3 3 M4 -8 L13 3 M4 -8 L1 2', INK, 2.6); ln(c, 'M-4 -10 L22 -13', INK, 6); ln(c, 'M-4 -10 L20 -12.8', '#5a625a', 4); sh(c, 'M-2 -4 h7 v6 h-7Z', '#6d7048', 0.9); },
    qgun: (c, P, k) => { if (k > 1) man(c, -6, -8, P, 'none'); man(c, -17, 0, P, 'none'); ln(c, 'M-2 -7 L-18 0', INK, 4); ln(c, 'M0 -13 L28 -18', INK, 4.6); ln(c, 'M0 -13 L27 -17.8', '#5d666a', 3); sh(c, 'M5 -24 L9 -24 L10 -3 L5 -3Z', '#77775a', 1); wheel(c, 5, -4, 7); }, howz: (c, P, k) => { if (k > 1) man(c, -8, -8, P, 'none'); man(c, -18, 0, P, 'none'); ln(c, 'M-2 -7 L-18 0', INK, 4); ln(c, 'M-4 -9 L15 -26', INK, 8.4); ln(c, 'M-4 -9 L14.500 -25.500', '#6f7058', 6.4); wheel(c, 4, -4, 7.4); },
    acar: (c, P) => { sh(c, 'M-20 -6 L-18 -15 L-6 -16 L-4 -20 L8 -20 L10 -15 L22 -13 L23 -5Z', '#8f8560', 1.1); sh(c, 'M-3 -20 Q-2 -28 3 -28 Q8 -28 8 -20Z', '#9d9370', 1); ln(c, 'M7 -24 L18 -25', INK, 2.6); ln(c, 'M-3 -22 H8', P.coat, 2); wheel(c, -12, -3, 5); wheel(c, 14, -3, 5); },
    tank: (c, P) => { sh(c, 'M-22 -4 Q-24 -13 -15 -13 L17 -13 Q24 -12 22 -4 Q20 2 14 2 L-15 2 Q-21 1 -22 -4Z', '#33322d', 1.1); for (const x of [-14, -5, 4, 13]) ci(c, x, -4, 4, '#6d7048', 0.8); sh(c, 'M-19 -13 L-15 -19 L14 -19 L20 -13Z', '#6d7048', 1.1); sh(c, 'M-8 -19 Q-7 -27 0 -27 Q8 -27 8 -19Z', '#7b7e54', 1.1); ln(c, 'M7 -23 L25 -25', INK, 3.4); ln(c, 'M7 -23 L24 -24.900', '#5a5e4a', 2); ln(c, 'M-7.500 -22 H7.500', P.coat, 1.800); },
    steamer: (c, P) => { ln(c, 'M4 -12 V-44', INK, 6); ln(c, 'M4 -12 V-43', '#2a2826', 4.400); ln(c, 'M2 -35 h4.400', P.coat, 4); sh(c, 'M-18 -8 V-17 H16 V-8Z', '#f1e9d6', 1); ln(c, 'M-21 -22 H17 M-19 -17 V-22 M-6 -17 V-22 M12 -17 V-22', '#d8cdb0', 1.600); sh(c, 'M-28 -9 H31 Q28 5 18 7 L-18 7 Q-27 4 -28 -9Z', '#2a2826', 1.200); ln(c, 'M-26 -7 H29', P.coat, 2); ci(c, -3, -3, 9, '#efe6d0', 1.1); ci(c, -3, -3, 4.500, P.coat, 0.800); flagOn(c, -26, -8, P, 16); },
    cruiser: (c, P) => { const y = P.year < 1914, k = y ? '#e9e3d3' : '#8b949a', q = y ? '#d9a94a' : '#8b949a'; for (const x of [-7, 2, 11]) { ln(c, 'M' + x + ' -12 V-31', INK, 5.400); ln(c, 'M' + x + ' -12 V-30', q, 3.800); ln(c, 'M' + (x - 1.900) + ' -25 h3.800', P.coat, 3); } ln(c, 'M-15 -10 V-42 M19 -10 V-44', INK, 1.800); sh(c, 'M-16 -8 V-14 H20 V-8Z', q, 1); sh(c, 'M-32 -9 H34 L31 3 Q18 8 0 8 Q-22 8 -30 2Z', k, 1.200); ln(c, 'M-29 4 Q0 9 31 3', '#6b2a22', 2.600); ln(c, 'M22 -11 L33 -13 M-20 -11 L-31 -13', INK, 2.400); flagOn(c, -30, -8, P, 14); },
    camel: (c, P, k) => { const one = (x, y) => { camel(c, x, y, P.coat, P.trim); man(c, x - 1, y - 15, Object.assign({}, P, { bare: 0 }), 'none', true); ln(c, 'M' + (x + 1) + ' ' + (y - 32) + ' L' + (x + 20) + ' ' + (y - 36), INK, 4); ln(c, 'M' + (x + 1) + ' ' + (y - 32) + ' L' + (x + 20) + ' ' + (y - 36), BRONZE, 2.6); }; if (k > 1) one(-8, -9); one(k > 1 ? 4 : 0, 3); },
    wele: (c, P) => { c.save(); c.translate(-2, 3); elephant(c, Object.assign({}, P, { bare: 0 }), false); c.restore(); }, gele: (c, P) => { c.save(); c.translate(-2, 3); elephant(c, Object.assign({}, P, { bare: 0 }), true); c.restore(); },
    mang: (c, P, k) => { man(c, -17, 0, P, 'ram'); ln(c, 'M-10 2 L2 -20 L14 2 M-8 -3 H12', INK, 4.2); ln(c, 'M-10 2 L2 -20 L14 2 M-8 -3 H12', WOOD, 2.8); ln(c, 'M-14 -10 L20 -34', INK, 4); ln(c, 'M-14 -10 L20 -34', '#a5743f', 2.6); sh(c, 'M-20 -12 L-10 -14 L-9 -5 L-18 -3Z', '#6f6a5c', 1); ln(c, 'M20 -34 Q28 -30 25 -22', '#3a2a18', 1.2); ci(c, 25, -20, 3, '#8f8a7c', 0.9); if (k > 1) man(c, 19, 4, P, 'none'); },
    bomb: (c, P, k) => { man(c, -18, -2, P, 'ram'); if (k > 1) man(c, -8, -9, P, 'none'); gun(c, 3, 3, 1.25, true); },
    fgun: (c, P, k) => { if (k > 1) man(c, -6, -8, P, 'none'); man(c, -17, 0, P, 'ram'); gun(c, 4, 3, 1.12); },
    harty: (c, P, k) => { horse(c, 8, -9, '#4a2f20', P.coat, P.trim); rider(c, 8, -9, P, 'whip'); gun(c, -5, 4, 0.98); if (k > 1) man(c, -21, 2, P, 'ram'); },
    rocket: (c, P, k) => { if (k > 1) man(c, -17, -5, P, 'none'); man(c, -8, 2, P, 'none'); ln(c, 'M2 3 L8 -16 L16 3', INK, 3); ln(c, 'M2 3 L8 -16 L16 3', WOOD, 1.8); for (const [a, b] of [[0, 0], [2, -5]]) { ln(c, 'M' + (-10 + a) + ' ' + (-6 + b) + ' L' + (12 + a) + ' ' + (-20 + b), '#e2d3ae', 1.4); ln(c, 'M' + (6 + a) + ' ' + (-16.4 + b) + ' L' + (17 + a) + ' ' + (-23.4 + b), INK, 5); ln(c, 'M' + (6 + a) + ' ' + (-16.4 + b) + ' L' + (17 + a) + ' ' + (-23.4 + b), '#8f969a', 3.4); sh(c, 'M' + (16.6 + a) + ' ' + (-25.6 + b) + ' L' + (23 + a) + ' ' + (-27.4 + b) + ' L' + (18.6 + a) + ' ' + (-21.6 + b) + 'Z', P.trim, 0.8); } },
    rboat: (c, P, k) => { for (let j = 0; j < Math.min(3, k + 1); j++) man(c, -12 + j * 10, -3, P, j === 1 ? 'spear' : 'bow', true); sh(c, 'M-27 -13 Q-22 3 0 4.6 Q20 3.6 30 -16 L31 -11 Q26 8 2 10 Q-22 9 -27 -13Z', '#7a4a26', 1.2); sh(c, 'M-27 -13 Q-22 3 0 4.6 Q20 3.6 30 -16 Q21 -3 1 -2 Q-18 -3 -27 -13Z', '#a5693a', 1); ln(c, 'M-23 -5 Q-10 5 3 6 Q18 5 27 -6', P.trim, 1.5); for (let j = 0; j < 5; j++) ln(c, 'M' + (-14 + j * 7) + ' 5 l-6 8', '#d8c39a', 1.4); ci(c, 29.6, -16, 2.2, P.coat, 0.8); flagOn(c, -22, -6, P, 20); },
    wship: (c, P) => { ln(c, 'M-6 0 V-44 M10 0 V-36', INK, 2.4); ln(c, 'M-6 0 V-44 M10 0 V-36', WOOD, 1.4); sh(c, 'M-24 -36 L4 -46 Q3 -24 -3 -10 Q-16 -14 -24 -36Z', '#f1e6cb', 1); sh(c, 'M0 -28 L22 -38 Q22 -20 17 -8 Q6 -12 0 -28Z', '#e6d8b8', 1); S.emblem(c, P.em, -7, -26, 0.6, P.coat); sh(c, 'M-27 -12 L-22 -10 Q0 -4 22 -8 L31 -14 Q27 8 6 9 L-14 9 Q-25 4 -27 -12Z', '#7a4a26', 1.2); ln(c, 'M-24 -4 Q0 2 26 -5', P.trim, 1.7); for (let j = -2; j < 3; j++) sh(c, 'M' + (j * 8) + ' 1 h3.4 v3 h-3.4Z', '#1d1410'); flagOn(c, -24, -11, P, 16); },
    india: (c, P) => { for (const [x, h] of [[-14, 42], [1, 50], [15, 40]]) { ln(c, 'M' + x + ' 0 V' + -h, INK, 2.4); ln(c, 'M' + x + ' 0 V' + -h, WOOD, 1.4); for (const [a, b] of [[0.32, 0.6], [0.66, 0.94]]) sh(c, 'M' + (x - 6.4) + ' ' + -h * b + ' Q' + (x + 2) + ' ' + (-h * b - 1) + ' ' + (x + 7) + ' ' + -h * b + ' Q' + (x + 10) + ' ' + (-h * (a + b)) / 2 + ' ' + (x + 7.6) + ' ' + -h * a + ' Q' + x + ' ' + (-h * a + 2) + ' ' + (x - 7) + ' ' + -h * a + 'Z', '#f6eedb', 0.9); } ln(c, 'M22 -8 L34 -18', WOOD, 1.8); sh(c, 'M-28 -19 L-19 -18 L-18 -10 Q0 -6 22 -9 L29 -12 Q27 8 10 10 L-14 10 Q-27 5 -28 -19Z', '#5a3a22', 1.2); sh(c, 'M-27 -7 Q0 0 27 -7 L26 -3 Q0 4 -26 -3Z', '#e2c27a', 0.7); for (let j = -3; j < 4; j++) { sh(c, 'M' + (j * 6.4 - 1) + ' ' + (-3.4 + Math.abs(j) * -0.5) + ' h2.6 v2.6 h-2.6Z', '#1d1410'); sh(c, 'M' + (j * 6 - 1) + ' 3 h2.6 v2.6 h-2.6Z', '#1d1410'); } flagOn(c, -26, -18, P, 16); },
    train: (c, P) => { const ox = (x, y, k) => { c.save(); c.translate(x, y); for (const q of [-7, -3.6, 4, 7.4]) { ln(c, 'M' + q + ' -8 V0', INK, 3); ln(c, 'M' + q + ' -8 V0', k, 1.9); } sh(c, 'M-10 -9 Q-10.4 -16 -4 -16 L1 -16 Q4 -20 7 -16 L10 -16.6 Q14.6 -16 15.4 -11 L12.4 -9 Q8 -7 0 -7 Q-9 -6 -10 -9Z', k, 0.9); ln(c, 'M12 -16.4 Q12 -21 16 -21.6', CREAM, 1.5); sh(c, 'M-8 -20 Q-3 -23.4 2 -20 L3 -9.4 H-8Z', '#c9a76a', 0.9); ln(c, 'M-8 -15 H2.6', P.coat, 1.8); c.restore(); }; ox(-12, -7, '#d8cbb4'); ox(8, 0, '#8a6a4c'); man(c, -15, 5, P, 'whip'); }
  };

  /* sprite canvas: 96 x 84 world units at 3x. anchor is the hex centre, 14 units above the feet */
  const cache = {}, SC = 3; S.SPR = { w: 96, h: 84, ax: 48, ay: 62 };
  S.sprite = (type, fid, year, strength, flip) => {
    const cul = S.cul(fid, year), era = year < 1690 ? 0 : year < 1720 ? 1 : year < 1796 ? 2 : year < 1850 ? 3 : year < 1914 ? 4 : 5, k = [type, fid, era, strength, flip ? 1 : 0].join(); if (cache[k]) return cache[k];
    const F = S.FAC[fid], cv = S.canvas(S.SPR.w * SC, S.SPR.h * SC), c = cv.getContext('2d'), l1 = S.lum(F.c1), seed = Math.abs(S.strSeed(fid));
    const P = { coat: F.c1, trim: F.c2, cloth: l1 > 0.62 ? S.shade(F.c1, -0.12) : S.lum(F.c2) > 0.5 ? F.c2 : S.shade(F.c1, 0.3), flag: F.c1, shield: S.shade(F.c1, -0.3), em: F.em, cul, hat: STYLE[cul] || 'turban', bare: BARE[cul], skin: SK[seed % 3], sk: seed % 4, year, beard: ['turk', 'mughal', 'afghan', 'sikh', 'deccan', 'rajput', 'saka', 'kushan', 'arab', 'ghazna', 'gana', 'punjab', 'kabuli', 'tribal', 'baloch', 'persia'].includes(cul) ? '#1d1410' : 0, robe: ['turk', 'mughal', 'deccan', 'afghan', 'nizam', 'awadh', 'mongol', 'rajput', 'saka', 'kushan', 'arab', 'ghazna', 'huna', 'kabuli', 'baloch', 'persia'].includes(cul) };
    c.scale(SC, SC); c.translate(flip ? S.SPR.w - S.SPR.ax : S.SPR.ax, S.SPR.ay); if (flip) c.scale(-1, 1); c.lineCap = c.lineJoin = 'round';
    const nav = S.UNITS[type].c === 'nav'; if (!nav) { c.save(); c.scale(1, 0.36); const g = c.createRadialGradient(0, 4, 4, 0, 4, 27); g.addColorStop(0, 'rgba(25,15,5,.42)'); g.addColorStop(1, 'rgba(25,15,5,0)'); ci(c, 0, 4, 27, g); c.restore(); } else { c.save(); c.scale(1, 0.3); ci(c, 0, 28, 31, 'rgba(255,255,255,.3)'); c.restore(); }
    PIC[type](c, P, strength); return (cache[k] = cv);
  };

  /* ---------- towns ---------- */
  const tcache = {};
  const box = (c, x, y, w, h, col) => { sh(c, 'M' + x + ' ' + y + ' h' + w + ' v' + -h + ' h' + -w + 'Z', col, 0.9); sh(c, 'M' + (x + w * 0.62) + ' ' + y + ' h' + w * 0.38 + ' v' + -h + ' h' + -w * 0.38 + 'Z', 'rgba(40,20,5,.16)'); };
  const house = (c, x, y, s, st, k) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (st === 'bengal') { box(c, -6, 0, 12, 7, k % 2 ? '#d98f62' : '#e9d3a8'); sh(c, 'M-8 -6 Q0 -17 8 -6 Q0 -9 -8 -6Z', k % 3 ? '#b07a3a' : '#a34a2c', 0.9); sh(c, 'M-1.6 0 v-4.6 q1.6 -2 3.2 0 V0Z', '#4a2a18'); }
    else if (st === 'south') { box(c, -6, 0, 12, 7, k % 2 ? '#f0dfb8' : '#e2b98a'); sh(c, 'M-8 -7 L-4 -12 H4 L8 -7Z', '#b3522c', 0.9); sh(c, 'M-1.4 0 v-4.6 h2.8 V0Z', '#4a2a18'); }
    else if (st === 'hill') { box(c, -6, 0, 12, 8, '#cdb089'); sh(c, 'M-9 -7.4 L0 -14 L9 -7.4 L6 -8 H-6Z', '#5c4632', 0.9); sh(c, 'M-1.4 0 v-4.6 h2.8 V0Z', '#4a2a18'); }
    else if (st === 'euro') { box(c, -7, 0, 14, 9, '#f3ead4'); sh(c, 'M-8.4 -9 L0 -14 L8.4 -9Z', '#b3522c', 0.9); for (const q of [-4, 0, 4]) sh(c, 'M' + (q - 1) + ' -3 v-3 h2 v3Z', '#4a5a66'); }
    else { box(c, -6, 0, 12, 8, k % 2 ? '#e6c796' : '#d9ab74'); ln(c, 'M-6.6 -8 H6.6', '#8a5a30', 1.6); sh(c, 'M-1.6 0 v-4.6 q1.6 -2 3.2 0 V0Z', '#4a2a18'); if (k % 3 === 0) sh(c, 'M-3 -8.6 Q0 -14 3 -8.6Z', '#efe1c4', 0.8); }
    c.restore();
  };
  const monument = (c, x, y, s, st) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (st === 'south') { for (let k = 0; k < 6; k++) { const w = 9.6 - k * 1.35; sh(c, 'M' + -w + ' ' + -k * 4.6 + ' h' + w * 2 + ' l-1.4 -4.6 h' + -(w * 2 - 2.8) + 'Z', k % 2 ? '#e0a45e' : '#cf7f4a', 0.8); for (let q = -w + 2; q < w - 1; q += 2.6) ci(c, q, -k * 4.6 - 2.2, 0.7, '#f7e6b8'); } sh(c, 'M-3.4 -27.6 Q0 -33 3.4 -27.6Z', '#d9ae3c', 0.8); sh(c, 'M-2 0 v-5 q2 -2.4 4 0 V0Z', '#3a2010'); }
    else if (st === 'bengal') { box(c, -9, 0, 18, 9, '#c46a42'); sh(c, 'M-11 -8 Q0 -17 11 -8 Q0 -11 -11 -8Z', '#a34a2c', 0.9); box(c, -3.6, -12, 7.2, 8, '#d07a50'); sh(c, 'M-5.4 -19 Q0 -28 5.4 -19 Q0 -21.6 -5.4 -19Z', '#a34a2c', 0.9); ln(c, 'M0 -24 V-29', '#d9ae3c', 1.4); for (const q of [-5.6, 0, 5.6]) sh(c, 'M' + (q - 1.5) + ' 0 v-4.6 q1.5 -2 3 0 V0Z', '#4a2010'); }
    else if (st === 'hill') { for (let k = 0; k < 3; k++) { const w = 8 - k * 2.2; box(c, -w, -k * 8, w * 2, 5, '#c99a62'); sh(c, 'M' + (-w - 4) + ' ' + (-k * 8 - 4.6) + ' L' + (-w + 1) + ' ' + (-k * 8 - 8.6) + ' H' + (w - 1) + ' L' + (w + 4) + ' ' + (-k * 8 - 4.6) + 'Z', '#7a3a24', 0.9); } ln(c, 'M0 -24 V-30', '#d9ae3c', 1.5); }
    else if (st === 'stupa') { sh(c, 'M-11 0 H11 L9.6 -4 H-9.6Z', '#efe6cf', 0.9); sh(c, 'M-9 -4 Q-9 -15 0 -16 Q9 -15 9 -4Z', '#fbf6ea', 0.9); sh(c, 'M-2.6 -15.4 L0 -31 L2.6 -15.4Z', '#d9ae3c', 0.8); }
    else if (st === 'euro') { box(c, -4, 0, 8, 14, '#f3ead4'); sh(c, 'M-5 -14 L0 -25 L5 -14Z', '#8a949a', 0.9); box(c, 4, 0, 10, 8, '#e9dcc0'); sh(c, 'M3.4 -8 L9 -12 L14.6 -8Z', '#b3522c', 0.9); }
    else { box(c, -9, 0, 18, 8.6, st === 'desert' ? '#dba869' : '#f0e2c6'); sh(c, 'M-5.6 -8.6 Q-8.6 -14 -3.6 -17.6 Q-0.6 -19.6 0 -22.6 Q0.6 -19.6 3.6 -17.6 Q8.6 -14 5.6 -8.6Z', st === 'desert' ? '#efc88c' : '#fbf6ea', 0.9); ln(c, 'M0 -22 V-26', '#d9ae3c', 1.3); for (const q of [-11, 11]) { sh(c, 'M' + (q - 1.6) + ' 0 v-17 h3.2 V0Z', '#e6cf9e', 0.8); sh(c, 'M' + (q - 2.2) + ' -17 q2.2 -4.6 4.4 0Z', '#fbf6ea', 0.7); } for (const q of [-5, 0, 5]) sh(c, 'M' + (q - 1.5) + ' 0 v-4.4 q1.5 -2.2 3 0 V0Z', '#5a3a20'); }
    c.restore();
  };
  const wallsArt = (c, lv, st, back) => {
    const k = st === 'desert' ? '#d2a066' : st === 'bengal' ? '#b8694a' : st === 'euro' ? '#cfc7b4' : st === 'north' ? '#c98a5e' : '#a99c86', h = 5 + lv * 2.2, d = S.shade(k, -0.22);
    const seg = (x1, y1, x2, y2, q) => { sh(c, 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' V' + (y2 - h) + ' L' + x1 + ' ' + (y1 - h) + 'Z', q, 0.9); const n = 5; for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t - h; sh(c, 'M' + (x - 1.3) + ' ' + (y + 0.4) + ' v-2.4 h2.6 v2.4Z', q, 0.6); } };
    const tow = (x, y) => { const r = 3 + lv * 0.5; sh(c, 'M' + (x - r) + ' ' + y + ' L' + (x - r * 0.86) + ' ' + (y - h - 4) + ' H' + (x + r * 0.86) + ' L' + (x + r) + ' ' + y + ' Q' + x + ' ' + (y + 1.6) + ' ' + (x - r) + ' ' + y + 'Z', k, 0.9); sh(c, 'M' + (x + r * 0.2) + ' ' + (y + 0.6) + ' V' + (y - h - 4) + ' H' + (x + r * 0.86) + ' L' + (x + r) + ' ' + y + 'Z', 'rgba(40,20,5,.18)'); if (st === 'euro') return; sh(c, 'M' + (x - r) + ' ' + (y - h - 4) + ' Q' + x + ' ' + (y - h - 10) + ' ' + (x + r) + ' ' + (y - h - 4) + 'Z', st === 'south' || st === 'bengal' ? '#a34a2c' : '#efe1c4', 0.8); };
    if (back) { seg(-24, -6, -2, -16, d); seg(-2, -16, 22, -8, d); tow(-2, -15); } else { tow(-24, -4); seg(-24, -4, -6, 7, k); seg(6, 7, 23, -5, k); tow(23, -5); sh(c, 'M-7 8.4 V' + (4 - h - 3) + ' H7 V8.4Z', k, 1); sh(c, 'M-3 8.4 v-6 q3 -4 6 0 v6Z', '#3a2010', 0.7); tow(-8, 8); tow(8, 8); }
  };
  S.TOWN = { w: 84, h: 80, ax: 42, ay: 52 };
  /* st: north desert south bengal hill stupa euro ; kind: camp village town city fort */
  S.townArt = (st, kind, size, wall, ruined, col) => {
    const k = [st, kind, size, wall, ruined ? 1 : 0, kind === 'camp' ? col : ''].join(); if (tcache[k]) return tcache[k]; const cv = S.canvas(S.TOWN.w * 3, S.TOWN.h * 3), c = cv.getContext('2d'); c.scale(3, 3); c.translate(S.TOWN.ax, S.TOWN.ay); c.lineCap = c.lineJoin = 'round';
    if (kind === 'camp') { const tent = (x, y, s, q) => { c.save(); c.translate(x, y); c.scale(s, s); sh(c, 'M-11 0 L-9 -8 L0 -17 L9 -8 L11 0 Q0 3 -11 0Z', q, 1); sh(c, 'M-9 -8 Q0 -5 9 -8 L0 -17Z', S.shade(q, 0.3), 0.8); sh(c, 'M-2.4 1.6 L0 -8 L2.4 1.6Z', '#3a2010'); ln(c, 'M0 -17 V-23', INK, 1); sh(c, 'M0 -23 l6 2 l-6 2Z', col, 0.6); c.restore(); }; tent(-15, -4, 0.8, '#efe6cf'); tent(14, -6, 0.8, '#e6d8b8'); tent(0, 5, 1.12, S.mix(col, '#efe6cf', 0.35)); ln(c, 'M-26 6 L-18 10 M-20 5 L-24 11 M18 8 L26 5', WOOD, 1.6); return (tcache[k] = cv); }
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 32); c.save(); c.scale(1, 0.55); g.addColorStop(0, 'rgba(196,160,104,.9)'); g.addColorStop(0.7, 'rgba(196,160,104,.55)'); g.addColorStop(1, 'rgba(196,160,104,0)'); ci(c, 0, 0, 33, g); c.restore();
    if (wall) wallsArt(c, wall, st, true); const n = kind === 'village' ? 4 : 3 + size * 2, sp = [[-13, -7], [12, -8], [-3, -11], [-17, -1], [17, -1], [5, -3], [-8, 0], [10, 4], [-12, 5], [1, 5], [19, -8], [-19, -8], [2, -14]]; const L = sp.slice(0, n).map((p, j) => ({ y: p[1], f: () => house(c, p[0], p[1], 0.62 + (j % 3) * 0.05, st === 'stupa' ? 'hill' : st, j + size) }));
    if (kind !== 'village' && size > 1) L.push({ y: -5.4, f: () => monument(c, 0, -4, 0.52 + size * 0.09, st) }); if (kind === 'fort' && size < 2) L.push({ y: -4, f: () => monument(c, 0, -3, 0.62, st) }); L.sort((a, b) => a.y - b.y).forEach((q) => q.f()); if (wall) wallsArt(c, wall, st, false);
    if (ruined) { for (const [x, y] of [[-12, 1], [13, 0]]) { sh(c, 'M' + (x - 5) + ' ' + (y + 3) + ' l3 -9 l3 4 l3 -6 l3 11Z', '#7d7060', 0.8); } c.globalAlpha = 0.5; for (let j = 0; j < 5; j++) ci(c, -8 + j * 3, -20 - j * 5, 3 + j * 1.3, '#4a4038'); c.globalAlpha = 1; }
    return (tcache[k] = cv);
  };
  /* small standalone pictures for menus */
  S.unitPic = (t, fid, year) => S.url(S.sprite(t, fid, year, 3, false));
})();
