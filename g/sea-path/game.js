/* Sea Path - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Walk the dry path, dodge rocks, gather shells and fish. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, TILE = 480, PX = (W - TILE) / 2, IL = PX + TILE * 37 / 128 + 4, IR = PX + TILE * 91 / 128 - 4;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function reset() { return { x: W / 2, dist: 0, scroll: 0, speed: 150, items: [], spawn: 0.6, lives: 3, bonus: 0, inv: 0, pops: [], t: 0 }; }
  function update(s, dt, inp) {
    var k = inp.keys, sp = 260;
    if (k.ArrowLeft || k.a) { s.x -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d) { s.x += sp * dt; inp.x = -1; } else if (inp.x >= 0 && inp.y >= 0) { s.x += (inp.x - s.x) * Math.min(1, dt * 10); }
    s.x = Math.max(IL + 28, Math.min(IR - 28, s.x)); s.t += dt; s.inv -= dt;
    s.speed = Math.min(340, 150 + s.t * 3.2); var dy = s.speed * dt; s.dist += dy; s.scroll = (s.scroll + dy) % TILE; s.spawn -= dt;
    if (s.spawn <= 0) { var rock = Math.random() < 0.72; s.items.push({ k: rock ? 'rock' : (Math.random() < 0.5 ? 'fish' : 'shell'), x: rnd(IL + 28, IR - 28), y: -40 }); s.spawn = rnd(0.45, 0.95) * (300 / (s.speed + 150)) * 1.4; }
    for (var i = s.items.length - 1; i >= 0; i--) {
      var it = s.items[i]; it.y += dy;
      if (Math.abs(it.x - s.x) < 40 && Math.abs(it.y - (H - 70)) < 36) {
        s.items.splice(i, 1);
        if (it.k === 'rock') { if (s.inv <= 0) { s.lives--; s.inv = 1.2; s.pops.push({ x: s.x, y: H - 110, t: 0.8, txt: 'Bump!' }); if (s.lives <= 0) { KL.finish(Math.floor(s.dist / 20) + s.bonus); return; } } }
        else { s.bonus += 25; s.pops.push({ x: s.x, y: H - 110, t: 0.6, txt: '+25' }); }
        continue;
      }
      if (it.y > H + 50) { s.items.splice(i, 1); }
    }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    c.fillStyle = d.color('sky', '#2f6fd6'); c.fillRect(0, 0, W, H);
    var tileOk = d.has('path');
    for (var y = -TILE + s.scroll; y < H; y += TILE) {
      if (tileOk) { d.img('path', W / 2, y + TILE / 2, TILE, TILE); }
      else { c.fillStyle = '#f0d49a'; c.fillRect(IL - 4, y, IR - IL + 8, TILE); c.fillStyle = '#6fa3f5'; c.fillRect(0, y, IL - 4, TILE); c.fillRect(IR + 4, y, W - IR, TILE); }
    }
    s.items.forEach(function (it) {
      d.img(it.k, it.x, it.y, 56, 0, function () { c.strokeStyle = '#0b2545'; c.lineWidth = 3; if (it.k === 'rock') { c.fillStyle = '#8a8a8a'; c.beginPath(); c.arc(it.x, it.y, 24, 0, 6.3); c.fill(); c.stroke(); } else { c.fillStyle = '#ffd23f'; c.fillRect(it.x - 14, it.y - 14, 28, 28); c.strokeRect(it.x - 14, it.y - 14, 28, 28); } });
    });
    if (s.inv <= 0 || Math.floor(s.inv * 10) % 2) { d.img('player', s.x, H - 70, 74, 0, function () { c.fillStyle = '#7a4b1c'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.fillRect(s.x - 16, H - 100, 32, 60); c.strokeRect(s.x - 16, H - 100, 32, 60); }); }
    s.pops.forEach(function (p) { d.text(p.txt, p.x, p.y - (0.8 - p.t) * 30, 22, '#fff'); });
  }
  KL.run({ width: W, height: H, name: 'Sea Path', how: 'Slide, drag or use Left and Right keys. Dodge the rocks, gather shells and fish. Three bumps and the walk is done.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: Math.floor(s.dist / 20) + s.bonus, lives: s.lives }; } });
}());
