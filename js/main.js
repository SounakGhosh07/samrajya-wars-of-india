/* Start. Optional links for testing: index.html#battle=panipat1  #conquest=e1525,bengal  #screen=campaigns
   #screen=atlas&era=e750  #screen=replays&era=e750 */
(function () {
  'use strict';
  const S = window.SAM, h = new URLSearchParams(location.hash.slice(1)), o = { diff: S.cfg.diff, fog: S.cfg.fog, fatigue: S.cfg.fatigue };
  if (h.get('test')) { const s = document.createElement('script'); s.src = 'tests/ui.js'; document.body.appendChild(s); return; }
  if (h.get('battle') && S.BATTLE[h.get('battle')]) S.startGame(S.newBattle(h.get('battle'), Object.assign({ seed: +(h.get('seed') || 0) || undefined }, o)), !h.get('quiet'));
  else if (h.get('conquest')) { const [e, f] = h.get('conquest').split(','); if (S.ERAS[e] && S.ERAS[e].facs[f]) S.startGame(S.newConquest(e, f, Object.assign({ seed: +(h.get('seed') || 0) || undefined }, o)), !h.get('quiet')); else S.menu(); }
  else { S.menu(); if (h.get('screen') === 'campaigns') S.campaigns(); else if (h.get('screen') === 'conquest') S.conquestMenu(); else if (h.get('screen') === 'atlas') S.atlasScreen(h.get('era')); else if (h.get('screen') === 'replays') S.rerunScreen(h.get('era')); else if (h.get('brief')) S.briefing(h.get('brief')); else if (h.get('camp')) S.campaign(h.get('camp')); }
})();
