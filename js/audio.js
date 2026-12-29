/* Sound. Battle sounds are recordings (js/data/sounds.js), buttons and small signals are synthesised, music comes from the music folder.
   S.audio.play(name, { g: loudness, rate }) returns a handle whose stop(ms) fades it out.  S.audio.mood('title' | 'realm' | 'battle' | null) picks the music. */
(function () {
  'use strict';
  const S = window.SAM, clamp = (v, a, b) => (v < a ? a : v > b ? b : v); let ac = null, out = null, noise = null, busy = false; const last = {}, bank = {}, prev = {}; let voices = 0;
  const init = () => {
    if (ac) return true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createGain();
    /* many guns at once must not distort */
    const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.2; out.connect(k); k.connect(ac.destination);
    const n = ac.sampleRate; noise = ac.createBuffer(1, n, n); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return true;
  };

  /* ---- recordings ---- */
  const raw = (t) => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const load = async () => { if (busy || !S.SND) return; busy = true; const all = S.SND; for (const n of Object.keys(all)) for (const t of all[n]) { try { const b = await new Promise((y, z) => ac.decodeAudioData(raw(t), y, z)), d = b.getChannelData(0); let k = 0; while (k < d.length && Math.abs(d[k]) < 0.008) k++; (bank[n] || (bank[n] = [])).push({ b, at: Math.max(0, k / b.sampleRate - 0.004) }); } catch (e) { /* the synthesised version is used instead */ } } S.SND = null; S.audio.ready = true; };
  /* how loud each one is, and how long before the same sound may start again */
  const LEVEL = { arrow: 0.8, musket: 0.9, cannon: 1, hit: 0.7, stone: 0.9, boom: 1.1, melee: 0.75, cry: 0.6, hoof: 0.7, charge: 0.8, march: 0.55, boat: 0.6, elephant: 0.8, drum: 0.75, capture: 0.7, thunder: 0.6 }, GAP = { maxim: 500, motor: 900, march: 500, hoof: 420, boat: 600, charge: 350, melee: 240, cry: 1100, elephant: 600, drum: 300, thunder: 6000 };
  const sample = (n, o) => {
    const L = bank[n]; if (!L || voices > 20) return null; let k = Math.floor(Math.random() * L.length); if (L.length > 1 && k === prev[n]) k = (k + 1) % L.length; prev[n] = k; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.004; s.buffer = L[k].b; s.playbackRate.value = (o.rate || 1) * (0.95 + Math.random() * 0.1); g.gain.value = (LEVEL[n] || 0.7) * (o.g || 1); s.connect(g); g.connect(out); voices++; s.onended = () => { voices--; }; s.start(t, L[k].at);
    return { stop(ms) { const e = ac.currentTime + (ms || 200) / 1000; try { g.gain.setValueAtTime(g.gain.value, ac.currentTime); g.gain.linearRampToValueAtTime(0, e); s.stop(e + 0.02); } catch (x) { /* already over */ } } };
  };

  /* ---- synthesised ---- */
  const tone = (f, f2, t, dur, vol, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); };
  const hiss = (f, q, t, dur, vol, type, f2) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); };
  const tune = (L, t, gap, dur, v) => L.forEach((f, k) => { tone(f, f, t + k * gap, dur, v, 'triangle'); tone(f / 2, f / 2, t + k * gap, dur, v * 0.7); });
  const FX = {
    click: (t) => tone(900, 600, t, 0.05, 0.12, 'triangle'), select: (t) => { tone(520, 700, t, 0.09, 0.14, 'triangle'); }, march: (t) => { for (let k = 0; k < 4; k++) hiss(320, 1.2, t + k * 0.11, 0.05, 0.2, 'lowpass'); }, hoof: (t) => { for (let k = 0; k < 6; k++) tone(k % 2 ? 190 : 230, 90, t + k * 0.075, 0.05, 0.2, 'triangle'); },
    boat: (t) => { hiss(700, 0.7, t, 0.34, 0.12, 'bandpass', 300); hiss(600, 0.7, t + 0.3, 0.3, 0.1, 'bandpass', 260); }, melee: (t) => { for (const k of [0, 0.09, 0.2]) { tone(2300 - k * 1800, 1500, t + k, 0.1, 0.09, 'square'); hiss(4200, 3, t + k, 0.07, 0.16); } }, charge: (t) => { FX.hoof(t); FX.melee(t + 0.22); },
    arrow: (t) => { for (let k = 0; k < 4; k++) hiss(2800, 5, t + k * 0.05, 0.16, 0.13, 'bandpass', 900); }, musket: (t) => { for (let k = 0; k < 5; k++) { const a = t + k * 0.035 * (0.6 + Math.random()); hiss(1500, 0.6, a, 0.13, 0.28, 'lowpass', 300); } }, cannon: (t) => { tone(120, 34, t, 0.42, 0.7); hiss(700, 0.5, t, 0.36, 0.5, 'lowpass', 90); }, hit: (t) => { tone(90, 40, t, 0.2, 0.36); hiss(500, 0.6, t, 0.2, 0.26, 'lowpass', 120); }, stone: (t) => { hiss(500, 1, t, 0.3, 0.16, 'bandpass', 200); tone(100, 40, t + 0.28, 0.2, 0.4); },
    /* a machine gun, and an engine under load */
    maxim: (t) => { for (let k = 0; k < 11; k++) { const a = t + k * 0.082; hiss(2300, 0.7, a, 0.07, 0.34, 'lowpass', 420); tone(190, 70, a, 0.05, 0.2, 'triangle'); } }, motor: (t) => { for (let k = 0; k < 16; k++) { const a = t + k * 0.07, v = 0.1 * Math.sin(((k + 1) / 17) * Math.PI); tone(62 + k * 1.4, 48, a, 0.075, v + 0.02, 'sawtooth'); hiss(260, 0.8, a, 0.07, v * 1.4 + 0.01, 'lowpass', 140); } },
    rocket: (t) => { for (let k = 0; k < 3; k++) hiss(800 + k * 160, 0.8, t + k * 0.09, 0.62, 0.2, 'bandpass', 3400); }, boom: (t) => { tone(80, 24, t, 0.9, 0.9); hiss(500, 0.4, t, 0.8, 0.6, 'lowpass', 60); }, elephant: (t) => { tone(420, 760, t, 0.24, 0.13, 'sawtooth'); tone(780, 380, t + 0.22, 0.34, 0.13, 'sawtooth'); }, dig: (t) => { for (let k = 0; k < 3; k++) hiss(900, 1.4, t + k * 0.16, 0.08, 0.2); },
    drum: (t) => { for (const k of [0, 0.16, 0.32]) { tone(170, 70, t + k, 0.2, 0.4); } }, capture: (t) => tune([392, 494, 587, 784], t, 0.1, 0.24, 0.13), coin: (t) => { tone(1300, 1300, t, 0.1, 0.1, 'triangle'); tone(1750, 1750, t + 0.07, 0.16, 0.1, 'triangle'); },
    /* signals over a drum: the notes of a bright and of a mournful raga */
    turn: (t) => { if (!sample('drum', { g: 0.75 })) { tone(196, 60, t, 0.4, 0.36); tone(294, 90, t + 0.18, 0.4, 0.3); } }, win: (t) => { sample('drum', { g: 0.8 }); sample('capture', { g: 1 }); tune([262, 330, 392, 440, 523, 659], t + 0.15, 0.15, 0.55, 0.12); }, lose: (t) => { sample('drum', { g: 0.8, rate: 0.72 }); tune([392, 349, 311, 262, 233, 196], t + 0.2, 0.26, 0.6, 0.11); }
  };

  /* ---- music ---- */
  const LV = { dhaka: 0.86, jalandhar: 0.46, vadodora: 0.33, opium: 0.54, forest: 0.84, sea: 0.98 }, LIST = { title: ['dhaka', 'sea', 'opium'], realm: ['opium', 'forest', 'dhaka', 'sea'], battle: ['vadodora', 'jalandhar'] }, seat = {}, live = []; let mood = null, heard = '', cur = null, tick = 0, duck = 0, fails = 0, awake = false, vol = 0.5;
  const step = () => { const now = performance.now(); for (let k = live.length - 1; k >= 0; k--) { const t = live[k], to = t.out ? 0 : LV[t.name] * vol * (now < duck ? 0.55 : 1); t.v += clamp(to - t.v, -0.022, 0.012); try { t.a.volume = clamp(t.v, 0, 1); } catch (e) { /* fixed on some phones */ } if (t.out && t.v < 0.004) { t.a.pause(); live.splice(k, 1); } } if (!live.length) { clearInterval(tick); tick = 0; } };
  const leave = () => { if (cur) cur.out = true; cur = null; };
  const next = () => {
    if (cur || !mood || !awake || !vol || document.hidden || fails > 5 || typeof Audio === 'undefined') return; const L = LIST[mood]; seat[mood] = seat[mood] === undefined ? (mood === 'title' ? 0 : Math.floor(Math.random() * L.length)) : (seat[mood] + 1) % L.length; if (L[seat[mood]] === heard) seat[mood] = (seat[mood] + 1) % L.length; heard = L[seat[mood]]; const t = { name: L[seat[mood]], a: new Audio('music/' + L[seat[mood]] + '.mp3'), v: 0, out: false, dead: false };
    const fail = (e) => { if (t.dead) return; t.dead = true; t.out = true; if (cur !== t) return; cur = null; if (e && e.name === 'NotAllowedError') { awake = false; seat[mood]--; heard = ''; } else if (!e || e.name !== 'AbortError') { fails++; next(); } };
    t.a.volume = 0; t.a.addEventListener('ended', () => { t.out = true; if (cur === t) { cur = null; next(); } }); t.a.addEventListener('error', () => fail()); cur = t; live.push(t); const p = t.a.play(); if (p && p.then) p.then(() => { fails = 0; }, fail); if (!tick) tick = setInterval(step, 60);
  };
  /* browsers allow sound only after the first tap or key */
  const wake = (e) => { if (e !== true && navigator.userActivation && !navigator.userActivation.hasBeenActive) return; awake = true; if (S.audio.vol || vol) { try { if (init()) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); load(); } } catch (x) { /* sound is optional */ } } next(); };
  for (const k of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(k, wake, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const t of live) t.a.pause(); if (ac) ac.suspend(); } else { if (ac && awake) ac.resume(); if (cur) { const p = cur.a.play(); if (p && p.catch) p.catch(() => {}); } else next(); } });

  S.audio = {
    vol: 0.6, ready: false, wake,
    play(n, o) {
      if (!this.vol || (!FX[n] && !LEVEL[n])) return null; const now = performance.now(); if (last[n] && now - last[n] < (GAP[n] || 80)) return null; last[n] = now;
      try { if (!init()) return null; if (ac.state === 'suspended' && !document.hidden) ac.resume(); load(); out.gain.value = this.vol; if (LEVEL[n]) duck = Math.max(duck, now + 1400); const h = sample(n, o || {}); if (!h && FX[n] && !bank[n]) FX[n](ac.currentTime + 0.005); return h; } catch (e) { return null; }
    },
    get music() { return vol; }, set music(v) { vol = v; if (!v) leave(); else next(); },
    mood(m) { if (m === mood) return next(); mood = m; if (cur && m && LIST[m].includes(cur.name)) return; leave(); next(); },
    now() { return cur ? cur.name : null; }, has: (n) => (bank[n] || []).length
  };
})();
