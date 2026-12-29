/* Colour helpers, and flags with emblems. Everything is drawn in code. */
(function () {
  'use strict';
  const S = window.SAM, INK = '#2b1d14';
  S.INK = INK;
  const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map((k) => parseInt(h.substr(k, 2), 16)); };
  S.rgb = hex;
  S.mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, k) => Math.round(v + (q[k] - v) * t).toString(16).padStart(2, '0')).join(''); };
  S.shade = (c, t) => (t < 0 ? S.mix(c, '#160c06', -t) : S.mix(c, '#fffaf0', t));
  S.rgba = (c, a) => { const p = hex(c); return 'rgba(' + p.join(',') + ',' + a + ')'; };
  S.lum = (c) => { const p = hex(c); return (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255; };
  S.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  /* fill and outline an SVG path */
  const sh = (c, d, fill, lw, ink) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.stroke(p); } };
  const ln = (c, d, col, lw) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(new Path2D(d)); };
  const ci = (c, x, y, r, fill, lw, ink) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.stroke(); } };
  S.sh = sh; S.ln = ln; S.ci = ci;

  /* ---------- emblems: drawn around 0,0 inside about 20 units ---------- */
  const E = {
    boat: (c, k) => { sh(c, 'M-9 1 Q-6 7 0 7 Q6 7 10 -1 Q5 3 0 3 Q-5 3 -9 1Z', k); sh(c, 'M-1 2 L-1 -9 L7 0Z', k); sh(c, 'M-2 1 L-2 -7 L-7 0Z', k); },
    moon: (c, k) => { sh(c, 'M3 -8 A8.5 8.5 0 1 0 3 8 A6.6 6.6 0 1 1 3 -8Z', k); star(c, 5, 0, 3.2, k); },
    lion: (c, k) => { sh(c, 'M-9 6 L-8 -1 Q-7 -4 -2 -4 L3 -5 Q4 -9 8 -8 Q11 -6 9 -3 L7 -1 L7 6 L5 6 L4 1 L-3 1 L-5 6 L-7 6 L-6 1 L-7 6Z', k); ln(c, 'M-8 -1 Q-12 -4 -9 -8', k, 1.5); },
    swallow: (c, k) => { sh(c, 'M-9 -8 L9 -3.5 L-3 0 L9 3.5 L-9 8Z', k); },
    sun: (c, k) => { ci(c, 0, 0, 4.4, k); for (let i = 0; i < 12; i++) { c.save(); c.rotate((i * Math.PI) / 6); sh(c, 'M-1.3 -5.4 L0 -10 L1.3 -5.4Z', k); c.restore(); } },
    horse: (c, k) => { sh(c, 'M-9 4 Q-10 -3 -4 -3 L2 -3 Q4 -8 7 -9 L10 -5 L9 -4 L6 -4 Q6 0 4 2 L6 8 L4 8 L2 3 L-4 3 L-6 8 L-8 8 L-6.5 2Z', k); },
    sword: (c, k) => { ln(c, 'M-7 7 Q2 5 7 -8', k, 2.4); ln(c, 'M7 7 Q-2 5 -7 -8', k, 2.4); ln(c, 'M-8 3 L-4 8 M8 3 L4 8', k, 1.6); },
    eagle: (c, k) => { sh(c, 'M0 -8 Q2 -6 1.6 -4 Q8 -8 10 -3 Q6 -2 5 1 Q3 3 2 3 L3 8 L0 6 L-3 8 L-2 3 Q-3 3 -5 1 Q-6 -2 -10 -3 Q-8 -8 -1.6 -4 Q-2 -6 0 -8Z', k); },
    stripes: (c, k) => { for (let i = -2; i < 3; i += 2) sh(c, 'M-10 ' + (i * 3 - 1.4) + ' H10 V' + (i * 3 + 1.4) + ' H-10Z', k); },
    lotus: (c, k) => { sh(c, 'M0 -8 Q4 -2 0 5 Q-4 -2 0 -8Z', k); sh(c, 'M6 -5 Q7 2 1 6 Q1 0 6 -5Z M-6 -5 Q-7 2 -1 6 Q-1 0 -6 -5Z', k); sh(c, 'M10 0 Q8 6 2 7 Q5 2 10 0Z M-10 0 Q-8 6 -2 7 Q-5 2 -10 0Z', k); },
    boar: (c, k) => { sh(c, 'M-9 4 Q-10 -5 -2 -5 L4 -6 L6 -8 L7 -5 L10 -1 L10 1 L6 1 L5 6 L3 6 L2 2 L-5 2 L-6 6 L-8 6Z', k); ln(c, 'M8 1 Q10 -1 9 -3', k, 1.2); },
    tiger: (c, k) => { sh(c, 'M-9 6 L-8 0 Q-7 -4 -2 -4 L4 -5 L5 -8 L7 -6 L10 -4 L9 -1 L7 0 L7 6 L5 6 L4 2 L-4 2 L-5 6 L-7 6Z', k); ln(c, 'M-8 0 Q-12 -2 -10 -7', k, 1.5); ln(c, 'M-5 -3.6 V0 M-2 -3.8 V0 M1 -4 V0', 'rgba(0,0,0,.55)', 1); },
    fish: (c, k) => { sh(c, 'M-9 -4 Q-6 0 -9 4 Q-4 3 -2 1.4 Q4 5 9 0 Q4 -5 -2 -1.4 Q-4 -3 -9 -4Z', k); ci(c, 5.4, -0.6, 0.8, 'rgba(0,0,0,.6)'); },
    elephant: (c, k) => { sh(c, 'M-9 7 L-9 -2 Q-8 -6 -2 -6 L2 -6 Q4 -8 7 -7 Q10 -5 9 0 L10 6 L8 6 L7 1 L4 1 L4 7 L1 7 L1 3 L-4 3 L-4 7Z', k); },
    wheel: (c, k) => { ci(c, 0, 0, 8, null, 1.8, k); ci(c, 0, 0, 2, k); for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * Math.PI) / 4); ln(c, 'M0 -2 V-8', k, 1.3); c.restore(); } },
    leaf: (c, k) => { sh(c, 'M0 9 Q-2 3 -8 3 Q-6 0 -9 -3 Q-4 -3 -4 -7 Q-1 -6 0 -10 Q1 -6 4 -7 Q4 -3 9 -3 Q6 0 8 3 Q2 3 0 9Z', k); },
    peacock: (c, k) => { for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, 3); c.rotate(i * 0.42); ln(c, 'M0 0 V-10', k, 1.1); ci(c, 0, -11, 1.7, k); c.restore(); } sh(c, 'M-2 8 Q-3 0 0 -4 Q3 0 2 8Z', k); },
    dragon: (c, k) => { ln(c, 'M-9 5 Q-9 -4 -3 -3 Q3 -2 2 3 Q1 7 6 6 Q10 5 8 -2 Q7 -7 3 -7', k, 2.3); sh(c, 'M3 -10 L4 -7 L-1 -6 L1 -9Z', k); },
    star: (c, k) => { star(c, 0, 0, 9, k); },
    rings: (c, k) => { ci(c, 0, -4, 3.4, null, 1.8, k); ci(c, -4.4, 3.6, 3.4, null, 1.8, k); ci(c, 4.4, 3.6, 3.4, null, 1.8, k); },
    shield: (c, k) => { sh(c, 'M-7 -8 H7 V0 Q7 6 0 9 Q-7 6 -7 0Z', k); for (const [x, y] of [[0, -4], [-3, 0], [3, 0], [0, 0], [0, 4]]) ci(c, x, y, 1.1, 'rgba(0,0,0,.55)'); },
    bow: (c, k) => { ln(c, 'M-3 -9.5 Q9 -7 5 0 Q9 7 -3 9.5', k, 2.2); ln(c, 'M-3 -9.5 L-3 9.5', k, 0.9); ln(c, 'M-9 0 H8', k, 1.5); sh(c, 'M12 0 L6.4 -3 V3Z', k); sh(c, 'M-10 -2.6 L-6 0 L-10 2.6Z', k); },
    conch: (c, k) => { sh(c, 'M-8 -2 Q-6 -8 1 -7 Q8 -5 8 1 Q8 5 4 6 L-1 9 L0 5 Q-7 4 -8 -2Z', k); ln(c, 'M-4 -2 Q-1 -5 3 -3 Q5 0 2 2', 'rgba(0,0,0,.5)', 1.1); },
    cross: (c, k) => { sh(c, 'M-2 -9 H2 V-2 H10 V2 H2 V9 H-2 V2 H-10 V-2 H-2Z', k); },
    lily: (c, k) => { sh(c, 'M0 -10 Q4 -4 1.4 2 H-1.4 Q-4 -4 0 -10Z', k); sh(c, 'M2 1 Q2 -6 7 -5 Q10 -3 7 0 Q7 -3 5 -2 Q4 0 4 2Z M-2 1 Q-2 -6 -7 -5 Q-10 -3 -7 0 Q-7 -3 -5 -2 Q-4 0 -4 2Z', k); sh(c, 'M-5 2 H5 V4 H-5Z M-1.4 4 H1.4 L3 9 L0 7 L-3 9Z', k); }
  };
  const star = (c, x, y, r, k) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = k; c.fill(); };
  S.emblem = (c, em, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; (E[em] || E.star)(c, col); c.restore(); };

  const cache = {};
  /* Cloth flag */
  S.flag = (fid, w) => {
    const k = 'f' + fid + w; if (cache[k]) return cache[k]; const h = w * 0.7, cv = S.canvas(w, h), c = cv.getContext('2d'), F = S.FAC[fid], g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, S.shade(F.c1, -0.18)); g.addColorStop(0.3, S.shade(F.c1, 0.1)); g.addColorStop(0.62, F.c1); g.addColorStop(1, S.shade(F.c1, -0.12)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = F.c2; c.fillRect(0, 0, w, h * 0.08); c.fillRect(0, h * 0.92, w, h * 0.08); S.emblem(c, F.em, w / 2, h / 2, w / 30, F.c2); c.strokeStyle = 'rgba(30,16,8,.8)'; c.lineWidth = Math.max(1, w / 40); c.strokeRect(0, 0, w, h); return (cache[k] = cv);
  };
  /* Round badge used on the map */
  S.badge = (fid, d) => {
    const k = 'b' + fid + d; if (cache[k]) return cache[k]; const cv = S.canvas(d, d), c = cv.getContext('2d'), F = S.FAC[fid], r = d / 2, g = c.createRadialGradient(r * 0.7, r * 0.6, 1, r, r, r); g.addColorStop(0, S.shade(F.c1, 0.22)); g.addColorStop(1, S.shade(F.c1, -0.18));
    ci(c, r, r, r - d * 0.04, g, d * 0.08, '#2b1d14'); ci(c, r, r, r - d * 0.1, null, d * 0.05, F.c2); S.emblem(c, F.em, r, r, d / 34, F.c2); return (cache[k] = cv);
  };
  S.url = (cv) => cv._u || (cv._u = cv.toDataURL());
})();
