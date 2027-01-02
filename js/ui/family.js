/* The family tree of a court, as it stands at the date of the game, with the marriages made in this game */
(function () {
  'use strict';
  const S = window.SAM, ui = S.ui, E = S.esc;
  const when = (q) => (q ? (q.c ? 'c. ' : '') + S.yearText(q.v) : '');
  S.familyScreen = (g, k) => {
    const X = g.sides[k], y = g.year, ru = S.rulerOf(g, k), now = ru && S.GEN[ru].n, H = S.houseAt(g, k), made = S.others(g, k).concat().flatMap((q) => S.kinOf(g, k, q).map((m) => ({ q, m }))), F = new Set(S.freeKin(g, k, true).concat(S.freeKin(g, k, false)));
    const life = (p) => { const b = when(p.b), e = p.e && p.e.v <= y ? when(p.e) : ''; return b && e ? b + ' to ' + e : b ? 'born ' + b : e ? 'died ' + e : ''; };
    const row = (L, i) => { const p = L[i]; if (!S.bornBy(p, y)) return ''; const gone = p.e && p.e.v <= y, kids = L.map((q, j) => (q.up === i ? row(L, j) : '')).join(''), wed = gone || (p.b && y - p.b.v >= 18) || !p.b ? p.wed : []; return '<li><div class="kin' + (gone ? ' gone' : '') + (p.n === now ? ' now' : '') + '"><b>' + E(p.n) + '</b>' + (p.w ? '<i title="Daughter of the house">♀</i>' : '') + (F.has(p.n) ? '<em>free to marry</em>' : '') + (life(p) ? '<small>' + life(p) + '</small>' : '') + (wed.length ? '<small>Married ' + wed.map((w) => E(w.n) + (w.f && S.FAC[w.f] ? ' of ' + E(S.FAC[w.f].n) : '')).join(', ') + '</small>' : '') + '</div>' + (kids ? '<ul>' + kids + '</ul>' : '') + '</li>'; };
    const list = S.GEN_LIST.filter((q) => q.f.includes(X.f) && q.from <= y).slice(-12);
    const html = '<div class="ch">' + (ru ? ui.face(ru, 84) : ui.crest(X.f, 64)) + '<div class="grow"><b>' + E(X.n) + '</b><small>' + S.dateText(g) + (ru ? ' · led by ' + E(now) : '') + '</small></div></div>' + (made.length ? '<h3>Marriages in this game</h3><ul class="plain">' + made.map(({ q, m }) => '<li>' + E(m.bride) + ' and ' + E(m.groom) + ', ' + S.yearText(m.y) + ', with ' + E(g.sides[q].n) + '</li>').join('') + '</ul>' : '') +
      (H.length ? H.map((h) => '<h3>' + E(h.n) + '</h3><div class="scrollx"><ul class="tree">' + h.L.map((p, i) => (p.d ? '' : row(h.L, i))).join('') + '</ul></div>').join('') + '<p class="muted">Real people, and the real marriages known for them. Main lines only, with rough years marked c. Written from memory, so check before quoting.</p>'
        : '<p>No family tree is recorded in the game for this court and time. Its known leaders, in order. How they were related is not stated:</p><ul class="plain">' + list.map((q) => '<li><b>' + E(q.n) + '</b>, ' + E(q.title) + '</li>').join('') + '</ul>');
    return ui.modal({ title: 'Family tree', cls: 'wide', html });
  };
})();
