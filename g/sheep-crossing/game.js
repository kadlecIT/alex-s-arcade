/* Sheep Crossing - original Kadlec Arcade game (a lane-hopping crossing game). MIT (c) 2026 Kadlec IT Services.
 * Hop a sheep across lanes of rolling carts. A bump just sends the sheep back to the start and costs a heart. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, C = 40, COLS = 16, ROWS = 10, LEN = 75, PERIOD = W + 240, OFF = -120;
  var LANE_ROWS = [8, 7, 6, 5, 3, 2, 1]; // rows 9, 4 and 0 are grass
  var CARTS = ['#e76f51', '#e9c46a', '#457b9d', '#9b5de5', '#f4a261'];
  var keyq = [], listening = false;
  function mkLanes(round) {
    return LANE_ROWS.map(function (row, i) {
      var dir = i % 2 ? 1 : -1, n = 3 + (i % 2), sp = (46 + Math.random() * 34 + i * 4) * (1 + 0.1 * round), off = Math.random() * PERIOD, carts = [];
      for (var k = 0; k < n; k++) { carts.push({ x: (off + k * PERIOD / n) % PERIOD, w: 62 + Math.floor(Math.random() * 3) * 16, col: CARTS[(i + k) % CARTS.length] }); }
      return { row: row, dir: dir, sp: sp, carts: carts };
    });
  }
  function reset() { keyq.length = 0; return { c: 8, r: 9, best: 9, lives: 3, round: 0, across: 0, score: 0, lanes: mkLanes(0), t: 0, hop: 0, bump: 0, msg: 0, msgTxt: '', pops: [], cool: 0 }; }
  function cartX(cart) { return cart.x + OFF; }
  function hits(s, c, r) {
    var lane = null; for (var i = 0; i < s.lanes.length; i++) { if (s.lanes[i].row === r) { lane = s.lanes[i]; } }
    if (!lane) { return false; }
    var a = c * C + 8, b = c * C + C - 8;
    return lane.carts.some(function (k) { var x = cartX(k); return x < b && x + k.w > a; });
  }
  function startOver(s) { s.c = 8; s.r = 9; s.best = 9; }
  function hop(s, dc, dr) {
    if (s.bump > 0 || s.msg > 0 || s.cool > 0) { return; }
    var nc = Math.max(0, Math.min(COLS - 1, s.c + dc)), nr = Math.max(0, Math.min(ROWS - 1, s.r + dr));
    if (nc === s.c && nr === s.r) { return; }
    s.c = nc; s.r = nr; s.hop = 0.12; s.cool = 0.09;
    if (nr < s.best) { s.best = nr; s.score += 5; }
    if (nr === 0) { s.across++; var bonus = 100 + Math.max(0, Math.floor((LEN - s.t) / 5)); s.score += bonus; s.pops.push({ x: nc * C + 20, y: 30, t: 1, txt: '+' + bonus }); s.msg = 0.9; s.msgTxt = KG.t('across', 'Across!'); }
  }
  function update(s, dt, inp) {
    s.t += dt; s.cool = Math.max(0, s.cool - dt); s.hop = Math.max(0, s.hop - dt);
    for (var i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t -= dt; if (s.pops[i].t <= 0) { s.pops.splice(i, 1); } }
    s.lanes.forEach(function (l) { l.carts.forEach(function (k) { k.x = (k.x + l.dir * l.sp * dt + PERIOD * 4) % PERIOD; }); });
    if (s.t >= LEN) { KL.finish(s.score); return; }
    if (s.msg > 0) { s.msg -= dt; inp.taps.length = 0; keyq.length = 0; if (s.msg <= 0) { s.round++; s.lanes = mkLanes(s.round); startOver(s); } return; }
    if (s.bump > 0) { s.bump -= dt; inp.taps.length = 0; keyq.length = 0; if (s.bump <= 0) { startOver(s); if (s.lives <= 0) { KL.finish(s.score); } } return; }
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      var px = s.c * C + C / 2, py = s.r * C + C / 2, dx = t.x - px, dy = t.y - py;
      if (Math.abs(dx) > Math.abs(dy)) { hop(s, dx > 0 ? 1 : -1, 0); } else { hop(s, 0, dy > 0 ? 1 : -1); }
    });
    keyq.splice(0).forEach(function (k) { if (k === 'ArrowUp' || k === 'w') { hop(s, 0, -1); } else if (k === 'ArrowDown' || k === 's') { hop(s, 0, 1); } else if (k === 'ArrowLeft' || k === 'a') { hop(s, -1, 0); } else if (k === 'ArrowRight' || k === 'd') { hop(s, 1, 0); } });
    if (hits(s, s.c, s.r)) { s.lives--; s.bump = 0.9; s.msgTxt = KG.t('oops', 'Oops! Try again'); }
  }
  function cart(c, x, y, w, col, dir) {
    c.fillStyle = col; c.strokeStyle = '#2b2b2b'; c.lineWidth = 2.5; c.beginPath(); c.roundRect ? c.roundRect(x, y + 8, w, 22, 6) : c.rect(x, y + 8, w, 22); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(dir > 0 ? x + w - 22 : x + 6, y + 12, 16, 10);
    c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(x + 14, y + 31, 6, 0, 6.3); c.arc(x + w - 14, y + 31, 6, 0, 6.3); c.fill();
  }
  function draw(s, c, d) {
    d.sky(); var r, i;
    for (r = 0; r < ROWS; r++) {
      var lane = r !== 9 && r !== 4 && r !== 0;
      c.fillStyle = lane ? '#4b5563' : (r === 0 ? '#86efac' : '#bbf7d0'); c.fillRect(0, r * C, W, C);
      if (lane) { c.fillStyle = 'rgba(255,255,255,.5)'; for (i = 0; i < W; i += 48) { c.fillRect(i + 10, r * C + C - 3, 24, 3); } }
    }
    d.text('\u2605', 8 * C + 20, 28, 26, '#166534');
    s.lanes.forEach(function (l) { l.carts.forEach(function (k) { cart(c, cartX(k), l.row * C, k.w, k.col, l.dir); }); });
    var px = s.c * C + C / 2, py = s.r * C + C / 2 - (s.hop > 0 ? 8 : 0), a = s.bump > 0 ? Math.max(0.2, s.bump / 0.9) : 1; c.globalAlpha = a;
    d.img('sheep', px, py, 40, 40, function () { c.fillStyle = '#fff'; c.strokeStyle = '#374151'; c.lineWidth = 2.5; c.beginPath(); c.arc(px, py, 14, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#374151'; c.beginPath(); c.arc(px + 12, py - 3, 7, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 14, py - 5, 1.8, 0, 6.3); c.fill(); });
    c.globalAlpha = 1;
    d.text(KG.t('time', 'Time') + ': ' + Math.max(0, Math.ceil(LEN - s.t)), W - 14, 24, 20, '#052e16', 'right');
    if (s.bump > 0 || s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 170, W, 60); d.text(s.msgTxt, W / 2, 210, 32, '#fff'); }
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (1 - p.t) * 20, 22, '#052e16'); c.globalAlpha = 1; });
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Sheep Crossing', how: 'Hop the sheep up the field to the meadow at the top. Tap above, below, left or right of the sheep, or use the arrow keys. Wait for a gap between the carts! A bump costs a heart and sends the sheep back to the start. Each crossing is worth 100 points. You have 75 seconds.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.across }; } });
  if (window.__kgTestHook) { window.__SC = { C: C, COLS: COLS, ROWS: ROWS, LEN: LEN, PERIOD: PERIOD, OFF: OFF, hits: hits, mk: mkLanes }; }
}());
