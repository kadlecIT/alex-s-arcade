/* Catch the Lunch - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Move the basket, catch the falling food, don't let 3 fall. No hazards. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, KINDS = ['f1', 'f2', 'f3', 'f4'];
  var CLASSIC = ['#e63946', '#f4a261', '#ffd23f', '#52b788'];
  function reset() { return { px: W / 2, items: [], t: 0, spawn: 0.5, score: 0, lives: 3, combo: 0, pops: [] }; }
  function update(s, dt, inp) {
    var k = inp.keys, sp = 420;
    if (k.ArrowLeft || k.a) { s.px -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d) { s.px += sp * dt; inp.x = -1; } else if (inp.x >= 0) { s.px += (inp.x - s.px) * Math.min(1, dt * 14); }
    s.px = Math.max(48, Math.min(W - 48, s.px)); s.t += dt; s.spawn -= dt;
    var rate = Math.max(0.32, 0.9 - s.t * 0.012), fall = 150 + Math.min(190, s.t * 4);
    if (s.spawn <= 0) { s.spawn = rate * (0.7 + 0.6 * Math.random()); s.items.push({ x: 30 + Math.random() * (W - 60), y: -30, k: Math.floor(Math.random() * 4), r: 0 }); }
    for (var i = s.items.length - 1; i >= 0; i--) {
      var it = s.items[i]; it.y += fall * dt; it.r += dt * 2;
      if (it.y > H - 92 && it.y < H - 40 && Math.abs(it.x - s.px) < 56) { s.items.splice(i, 1); s.combo++; s.score += 10 + Math.min(10, s.combo); s.pops.push({ x: it.x, y: it.y, t: 0.4 }); continue; }
      if (it.y > H + 20) { s.items.splice(i, 1); s.lives--; s.combo = 0; if (s.lives <= 0) { KL.finish(s.score); return; } }
    }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, H - 22, W, 22);
    s.items.forEach(function (it) { d.img(KINDS[it.k], it.x, it.y, 56, 56, function () { c.fillStyle = CLASSIC[it.k]; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(it.x, it.y, 20, 0, 6.3); c.fill(); c.stroke(); }); });
    d.img('player', s.px, H - 62, 110, 110, function () { c.fillStyle = '#9c6b30'; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.px - 48, H - 90); c.lineTo(s.px + 48, H - 90); c.lineTo(s.px + 34, H - 40); c.lineTo(s.px - 34, H - 40); c.closePath(); c.fill(); c.stroke(); });
    s.pops.forEach(function (p) { c.globalAlpha = Math.max(0, p.t / 0.4); d.img('spark', p.x, p.y, 60 + (0.4 - p.t) * 80, 0, function () { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, 12, 0, 6.3); c.fill(); }); c.globalAlpha = 1; });
    if (s.combo > 2) { d.text('x' + s.combo, W - 44, 30, 26, '#fff'); }
  }
  KL.run({ width: W, height: H, name: 'Catch the Lunch', how: 'Slide or drag to move. Left and Right keys work too. Catch the food. Three misses and the game is done.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives }; } });
}());
