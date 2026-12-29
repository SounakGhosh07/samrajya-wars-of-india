/* Sculpts soldiers and animals in background threads, so the game never stops to build one. If threads are not allowed, the view builds them itself. */
(function () {
  'use strict';
  const S = window.SAM; let W = null, off = 0, dead = !window.Worker || !window.KIT, seq = 0; const Q = [], idle = [], jobs = new Map();
  const fail = () => { if (dead) return; dead = true; (W || []).forEach((w) => w.terminate()); const L = [...jobs.values(), ...Q]; jobs.clear(); Q.length = 0; L.forEach((j) => j.cb(null)); };
  const pump = () => { while (idle.length && Q.length) { const w = idle.pop(), j = Q.shift(); j.id = ++seq; jobs.set(j.id, j); w.postMessage([j.id, j.key, j.lod]); } };
  /* the threads hold a lot of memory, so they go home when there has been no work for a few seconds */
  const rest = () => { clearTimeout(off); off = setTimeout(() => { if (!W || jobs.size || Q.length) return; W.forEach((w) => w.terminate()); W = null; idle.length = 0; }, 5000); };
  const boot = () => {
    if (W || dead) return; W = []; try {
      const src = 'self.window=self;' + window.KIT.map((f) => '(' + f + ')();').join('\n') + 'onmessage=(e)=>{const[id,key,lod]=e.data,p=SAM.modelMesh(key,lod).pack();postMessage([id,p],[p.B,p.I.buffer]);};', url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), n = S.clamp(((navigator.hardwareConcurrency || 4) >> 1) - 1, 1, (navigator.deviceMemory || 8) <= 4 ? 2 : 4); setTimeout(() => URL.revokeObjectURL(url), 20000);
      for (let k = 0; k < n; k++) { const w = new Worker(url); w.onerror = (e) => { e.preventDefault(); console.warn('background sculpting: ' + e.message); fail(); }; w.onmessage = (e) => { const j = jobs.get(e.data[0]); jobs.delete(e.data[0]); idle.push(w); pump(); rest(); if (j) j.cb(e.data[1]); }; W.push(w); idle.push(w); }
    } catch (e) { fail(); }
  };
  /* cb gets the packed shape, or null when the caller must build it */
  S.forge = (key, lod, soon, cb) => { boot(); if (dead) return cb(null); const j = { key, lod, cb, soon }; if (soon) { let k = 0; while (k < Q.length && Q[k].soon) k++; Q.splice(k, 0, j); } else Q.push(j); pump(); };
  S.forgeSoon = (key, lod) => { const k = Q.findIndex((j) => j.key === key && j.lod === lod && !j.soon); if (k > 0) { const j = Q.splice(k, 1)[0]; j.soon = true; Q.unshift(j); } };
  S.forgeOff = () => dead; S.forgeLeft = () => Q.length + jobs.size;
})();
