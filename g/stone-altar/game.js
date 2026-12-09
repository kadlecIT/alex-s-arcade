/* Stones of the Altar - original Kadlec Arcade game (a tower-of-discs puzzle). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, PEGX = [120, 320, 520], BASEY = 340, SH = 34, COUNTS = [3, 4, 5];
  var KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'], CLASSIC = ['#e63946', '#ffd23f', '#52b788', '#4cc9f0', '#7b2cbf', '#f4a261'];
  function newLevel(s) { var n = COUNTS[s.level], a = []; for (var i = n; i >= 1; i--) { a.push(i); } s.pegs = [a, [], []]; s.sel = -1; s.moves = 0; s.min = Math.pow(2, n) - 1; s.cur = 0; s.msg = 0; s.bad = 0; }
  function reset() { var s = { level: 0, score: 0 }; newLevel(s); return s; }
  function choose(s, p) {
    if (s.sel < 0) { if (s.pegs[p].length) { s.sel = p; } return; }
    if (s.sel === p) { s.sel = -1; return; }
    var from = s.pegs[s.sel], to = s.pegs[p], disc = from[from.length - 1];
    if (to.length && to[to.length - 1] < disc) { s.bad = 0.6; s.sel = -1; return; }
    to.push(from.pop()); s.sel = -1; s.moves++;
    if (s.pegs[2].length === COUNTS[s.level]) { var pts = Math.max(20, 60 + COUNTS[s.level] * 20 - 3 * (s.moves - s.min)); s.score += pts; s.last = pts; s.msg = 1.8; }
  }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.level++; if (s.level >= 3) { KL.finish(s.score); return; } newLevel(s); } return; }
    s.bad = Math.max(0, s.bad - dt);
    inp.taps.forEach(function (t) { if (t.key) { return; } var p = t.x < 220 ? 0 : (t.x < 420 ? 1 : 2); choose(s, p); });
    var k = inp.keys;
    ['1', '2', '3'].forEach(function (n, i) { if (k[n] && !s['k' + n]) { s['k' + n] = true; choose(s, i); } if (!k[n]) { s['k' + n] = false; } });
    if (k.ArrowLeft && !s.hl) { s.hl = true; s.cur = Math.max(0, s.cur - 1); } if (!k.ArrowLeft) { s.hl = false; }
    if (k.ArrowRight && !s.hr) { s.hr = true; s.cur = Math.min(2, s.cur + 1); } if (!k.ArrowRight) { s.hr = false; }
    if ((k[' '] || k.Enter) && !s.hs) { s.hs = true; choose(s, s.cur); } if (!(k[' '] || k.Enter)) { s.hs = false; }
  }
  function stone(c, d, v, cx, y) {
    var w = 44 + v * 24, key = KEYS[v - 1];
    d.img(key, cx, y + SH / 2, w, SH, function () { c.fillStyle = CLASSIC[v - 1]; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.rect(cx - w / 2, y, w, SH); c.fill(); c.stroke(); });
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(30, BASEY, W - 60, 14);
    for (var p = 0; p < 3; p++) {
      c.fillStyle = s.cur === p ? '#ffd23f' : '#d6c2a0'; c.fillRect(PEGX[p] - 6, 110, 12, BASEY - 110);
      if (s.sel === p) { c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.strokeRect(PEGX[p] - 100, 100, 200, BASEY - 90); }
      s.pegs[p].forEach(function (v, i) { var y = BASEY - (i + 1) * SH; if (s.sel === p && i === s.pegs[p].length - 1) { y = 84; } stone(c, d, v, PEGX[p], y); });
      d.text(String(p + 1), PEGX[p], BASEY + 34, 22, '#fff');
    }
    d.text(KG.t('moves', 'Moves') + ': ' + s.moves + '   ' + KG.t('best', 'Fewest possible') + ': ' + s.min, W / 2, 28, 22, '#fff');
    d.text(s.bad > 0 ? KG.t('bigOnSmall', 'A bigger stone cannot go on a smaller one.') : (s.sel >= 0 ? KG.t('pickTo', 'Now tap where it should go.') : KG.t('pickFrom', 'Tap a pile to pick up its top stone.')), W / 2, 62, 20, s.bad > 0 ? '#ffd23f' : '#fff');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 100); d.text(KG.t('moved', 'The stones are moved!') + ' +' + s.last, W / 2, 200, 34, '#ffd23f'); }
  }
  KL.run({ width: W, height: H, name: 'Stones of the Altar', how: 'Move the whole pile of stones from the first pile to the third pile. Tap a pile to lift its top stone, then tap where it goes. Never put a big stone on a smaller one. Keys 1, 2 and 3 work too.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.level + 1) + '/3' }; } });
}());
