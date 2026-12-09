/* Rainbow Spread - original Kadlec Arcade game (a color-spreading puzzle). MIT (c) 2026 Kadlec IT Services.
 * Start in the top-left corner. Pick a color and your patch turns that color and swallows its neighbors of the same color. Fill the whole board before the moves run out. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 10, CELL = 34, BX = 24, BY = 30, LIMIT = 22, ROUNDS = 3;
  var COLORS = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#3a86ff', '#9b5de5'];
  var NAMES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
  var PX = 400, PY = 150, PB = 66, PG = 12; // palette: 3 columns x 2 rows
  function region(g) {
    var seen = {}, st = [0], n = 0; seen[0] = true;
    while (st.length) {
      var i = st.pop(), x = i % N, y = Math.floor(i / N); n++;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var nx = x + o[0], ny = y + o[1]; if (nx < 0 || ny < 0 || nx >= N || ny >= N) { return; } var j = ny * N + nx; if (!seen[j] && g[j] === g[0]) { seen[j] = true; st.push(j); } });
    }
    return { cells: seen, n: n };
  }
  function newBoard(s) {
    var g = [], i;
    do { g = []; for (i = 0; i < N * N; i++) { g.push(Math.floor(Math.random() * 6)); } } while (region(g).n > 6);
    s.g = g; s.moves = 0; s.cur = 0; s.msg = 0; s.done = false; s.owned = region(g).n; s.pulse = 0;
  }
  function reset() { var s = { round: 0, score: 0 }; newBoard(s); return s; }
  function pick(s, c) {
    if (s.msg > 0 || c === s.g[0]) { return; }
    var r = region(s.g); Object.keys(r.cells).forEach(function (k) { s.g[k] = c; });
    s.moves++; s.pulse = 0.3; var r2 = region(s.g); s.owned = r2.n;
    if (r2.n === N * N) { s.win = true; s.last = 100 + 15 * (LIMIT - s.moves); s.score += s.last; s.msg = 2; }
    else if (s.moves >= LIMIT) { s.win = false; s.last = Math.round(80 * r2.n / (N * N)); s.score += s.last; s.msg = 2; }
  }
  function update(s, dt, inp) {
    if (s.pulse > 0) { s.pulse -= dt; }
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= ROUNDS) { KL.finish(s.score); return; } newBoard(s); } return; }
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      for (var c = 0; c < 6; c++) { var x = PX + (c % 3) * (PB + PG), y = PY + Math.floor(c / 3) * (PB + PG); if (t.x >= x && t.x <= x + PB && t.y >= y && t.y <= y + PB) { s.cur = c; pick(s, c); } }
    });
    var k = inp.keys;
    ['1', '2', '3', '4', '5', '6'].forEach(function (n, i) { if (k[n] && !s['h' + n]) { s['h' + n] = true; s.cur = i; pick(s, i); } if (!k[n]) { s['h' + n] = false; } });
    if (k.ArrowRight && !s.hr) { s.hr = true; s.cur = (s.cur + 1) % 6; } if (!k.ArrowRight) { s.hr = false; }
    if (k.ArrowLeft && !s.hl) { s.hl = true; s.cur = (s.cur + 5) % 6; } if (!k.ArrowLeft) { s.hl = false; }
    if (k.ArrowDown && !s.hd) { s.hd = true; s.cur = (s.cur + 3) % 6; } if (!k.ArrowDown) { s.hd = false; }
    if (k.ArrowUp && !s.hu) { s.hu = true; s.cur = (s.cur + 3) % 6; } if (!k.ArrowUp) { s.hu = false; }
    if ((k[' '] || k.Enter) && !s.hs) { s.hs = true; pick(s, s.cur); } if (!(k[' '] || k.Enter)) { s.hs = false; }
  }
  function glyph(c, ci, cx, cy, r) {
    c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.beginPath();
    if (ci === 0) { c.arc(cx, cy, r, 0, 6.2832); }
    else if (ci === 1) { c.rect(cx - r, cy - r, r * 2, r * 2); }
    else if (ci === 2) { c.moveTo(cx, cy - r - 1); c.lineTo(cx + r + 1, cy + r); c.lineTo(cx - r - 1, cy + r); c.closePath(); }
    else if (ci === 3) { c.moveTo(cx, cy - r - 2); c.lineTo(cx + r + 2, cy); c.lineTo(cx, cy + r + 2); c.lineTo(cx - r - 2, cy); c.closePath(); }
    else if (ci === 4) { c.arc(cx, cy, r, 0, 6.2832); c.moveTo(cx + r * 0.45, cy); c.arc(cx, cy, r * 0.45, 0, 6.2832, true); }
    else { for (var a = 0; a < 6; a++) { var an = a * 1.0472; c.lineTo(cx + Math.cos(an) * (r + 1), cy + Math.sin(an) * (r + 1)); } c.closePath(); }
    c.fill(); c.stroke();
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(BX - 6, BY - 6, CELL * N + 12, CELL * N + 12);
    var i, reg = region(s.g);
    for (i = 0; i < N * N; i++) {
      var x = BX + (i % N) * CELL, y = BY + Math.floor(i / N) * CELL, cx = x + CELL / 2, cy = y + CELL / 2;
      c.fillStyle = COLORS[s.g[i]]; c.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      glyph(c, s.g[i], cx, cy, 5);
      if (reg.cells[i]) { c.strokeStyle = '#ffffff'; c.lineWidth = s.pulse > 0 ? 4 : 2; c.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4); }
    }
    d.text(KG.t('roundN', 'Board') + ' ' + (s.round + 1) + '/' + ROUNDS, 510, 40, 24, '#fff');
    d.text(KG.t('movesLeft', 'Moves left') + ': ' + (LIMIT - s.moves), 510, 80, 24, LIMIT - s.moves <= 4 ? '#ffd23f' : '#fff');
    d.text(KG.t('filled', 'Filled') + ': ' + Math.round(100 * s.owned / (N * N)) + '%', 510, 115, 20, '#fff');
    for (i = 0; i < 6; i++) {
      var px = PX + (i % 3) * (PB + PG), py = PY + Math.floor(i / 3) * (PB + PG);
      c.fillStyle = COLORS[i]; c.strokeStyle = i === s.cur ? '#ffffff' : '#0b2545'; c.lineWidth = i === s.cur ? 5 : 3; c.fillRect(px, py, PB, PB); c.strokeRect(px, py, PB, PB);
      glyph(c, i, px + PB / 2, py + PB / 2, 11); d.text(String(i + 1), px + 10, py + 18, 14, 'rgba(0,0,0,.7)', 'left');
    }
    d.text(KG.t('hintLine', 'Tap a color to spread your patch.'), 510, 330, 13, '#fff');
    d.text(KG.t('keysLine', 'Keys 1-6, or arrows + Space.'), 510, 350, 13, '#fff');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 150, W, 100); d.text((s.win ? KG.t('won', 'Board filled!') : KG.t('lost', 'Out of moves!')) + ' +' + s.last, W / 2, 200, 38, '#ffd23f'); }
  }
  if (window.__kgTestHook) { window.__FLOOD = { N: N, LIMIT: LIMIT, region: region, PX: PX, PY: PY, PB: PB, PG: PG }; }
  KL.run({ width: W, height: H, name: 'Rainbow Spread', how: 'Your patch starts in the top-left corner. Pick a color and the whole patch turns that color and soaks up its neighbors. Fill the whole board before the moves run out. Fewer moves score more! Press 1 to 6, or use the arrow keys and Space.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/' + ROUNDS }; } });
}());
