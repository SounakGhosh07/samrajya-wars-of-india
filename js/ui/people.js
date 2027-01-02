/* The people of each starting year: five typical lives, one witness, and what the player's own reign cost them */
(function () {
  'use strict';
  const S = window.SAM, ui = S.ui, E = S.esc, A = S.mapArt, ICON = { farmer: 'grain', maker: 'pick', soldier: 'shield', trader: 'coin', woman: 'hands' };
  const NOTE = 'Each card shows a typical life put together from the source named on it, unless it says that the person was real. The label tells how good the evidence is. Writers of the time were mostly men of the court, the temple or the trade roads, so the poor are seen through other eyes.';
  const quoted = (w) => (w.quote ? (/^[a-z]/.test(w.text) ? '“…' : '“') + w.text + (/[.!?’]$/.test(w.text) ? '' : '…') + '”' : w.text);
  S.tollHTML = (g) => { const R = S.tollRows(g); return R.length ? '<table class="toll">' + R.map((r) => '<tr><th>' + E(r[0]) + '</th><td><b>' + E(String(r[1])) + '</b> ' + E(r[2]) + '</td></tr>').join('') + '</table>' + ((g.toll.told || []).length ? '<h4>Word from below</h4><ul class="told">' + g.toll.told.slice(-4).map((q) => '<li><small>' + E(q[0]) + '</small>' + E(q[1]) + '</li>').join('') + '</ul>' : '') + (g.toll.from > 1 ? '<p class="muted small">Counted from turn ' + g.toll.from + ', when this was added to your game.</p>' : '') : '<p class="muted">Nothing yet. Sieges, stormed towns, levies and hunger will be counted here.</p>'; };
  S.peopleBox = (id, g) => {
    const e = S.ERAS[id], p = S.PEOPLE[id], w = p.see, y = S.yearText(e.year);
    return ui.modal({ title: 'The people, ' + y, cls: 'folk wide', html: '<p class="lead">' + E(e.name) + '</p>' + (g ? '<h3>What your reign has cost them</h3>' + S.tollHTML(g) : '') +
      '<h3>' + (w.quote ? 'In the words of the time' : 'What was written then') + '</h3><blockquote class="see' + (w.quote ? ' q' : '') + '"><p>' + E(quoted(w)) + '</p><footer><b>' + E(w.who) + '</b>, ' + E(w.when) + '<small>' + E(w.src) + '</small></footer></blockquote>' +
      '<h3>Five lives</h3><div class="lives">' + p.lives.map((l) => '<article><h4>' + S.ic(ICON[l.role]) + '<span>' + E(l.title) + '</span></h4><p>' + E(l.text) + '</p><footer><span class="sure s' + l.sure + '">' + S.SURE[l.sure] + '</span><small>' + E(l.src) + '</small></footer></article>').join('') + '</div><p class="muted small">' + NOTE + '</p>' +
      '<div class="row end"><button data-a="pic">' + S.ic('scroll') + (A.canShare() ? 'Share as a picture' : 'Save as a picture') + '</button></div>',
      on: { pic: async () => { await A.fonts(); A.give(await A.blobOf(S.peopleCard(id)), 'samrajya-people-' + y.toLowerCase().replace(/ /g, '-') + '.png', 'The people of India in ' + y); } } });
  };

  /* an upright picture, 1080 x 1350, for a post. The text shrinks until all of it fits */
  S.peopleCard = (id) => {
    const e = S.ERAS[id], p = S.PEOPLE[id], w = p.see, W = 1080, H = 1350, X = 74, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = H;
    const wrap = (t, font, width) => { c.font = font; const L = []; let s = ''; for (const q of t.split(' ')) { if (s && c.measureText(s + ' ' + q).width > width) { L.push(s); s = q; } else s += (s ? ' ' : '') + q; } L.push(s); return L; };
    const run = (k, draw) => {
      let y = 66; const put = (t, px, font, col, gap, x0, lh) => { const x = X + (x0 || 0), f = font.replace('#', Math.round(px * 10) / 10 + 'px'); for (const s of wrap(t, f, W - X - x)) { y += px * (lh || 1.28); if (draw) { c.font = f; c.fillStyle = col; c.fillText(s, x, y); } } y += gap; }, H1 = '700 # Eczar, Georgia, serif', B = '400 # Mukta, sans-serif', bar = (y0) => { if (draw) { c.fillStyle = '#c99b4a'; c.fillRect(X, y0, 5, y - y0 + 4); } };
      put('The people of India, ' + S.yearText(e.year), 54, H1, '#f2d28a', 2, 0, 1.1); put(e.name, 27 * k, B, '#b9c0c7', 20 * k); let y0 = y + 8; put(quoted(w), 32 * k, '600 # Eczar, Georgia, serif', '#f3ebdb', 4, 26); put(w.who + ', ' + w.when + '. ' + w.src + '.', 21 * k, B, '#aca595', 0, 26); bar(y0); y += 24 * k;
      for (const l of p.lives) { put(l.title, 29 * k, H1, '#f2d28a', 0); put(l.text, 25 * k, B, '#f3ebdb', 0); put(S.SURE[l.sure] + '. ' + l.src + '.', 19 * k, B, '#aca595', 13 * k); } return y;
    };
    let k = 1.25; while (k > 0.5 && run(k) > H - 78) k -= 0.02; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#22252d'); g.addColorStop(1, '#101216'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#c99b4a'; c.lineWidth = 3; c.strokeRect(26, 26, W - 52, H - 52); cv.fits = run(k, true) <= H - 78; cv.k = k;
    c.font = '400 20px Mukta, sans-serif'; c.fillStyle = '#aca595'; c.fillText('Typical lives, not real persons unless named so. From the game Samrajya: Wars of India', X, H - 46); return cv;
  };
})();
