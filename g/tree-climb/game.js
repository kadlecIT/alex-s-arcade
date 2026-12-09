/* Tree Climb - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Bounce up the sycamore branches, grab figs, don't fall. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, G = 1100, JUMP = 640;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function addPlat(s, y) {
    var wide = Math.random() < 0.6, w = wide ? 128 : 80, x = rnd(w / 2 + 10, W - w / 2 - 10), p = { x: x, y: y, w: w, k: wide ? 'branchL' : 'branchS', item: null };
    var r = Math.random(); if (r < 0.35) { p.item = { k: 'fig', pts: 20 }; } else if (r < 0.5) { p.item = { k: 'leaf', pts: 5 }; }
    s.plats.push(p); return p;
  }
  function reset() {
    var s = { x: W / 2, y: H - 80, vy: -JUMP, plats: [], top: 0, climbed: 0, bonus: 0, cam: 0, pops: [], t: 0 };
    s.plats.push({ x: W / 2, y: H - 40, w: 128, k: 'branchL', item: null });
    var y = H - 130; while (y > -200) { addPlat(s, y); y -= rnd(60, 95); } s.top = y; return s;
  }
  function score(s) { return Math.floor(s.climbed / 10) + s.bonus; }
  function update(s, dt, inp) {
    var k = inp.keys, sp = 340; s.t += dt;
    if (k.ArrowLeft || k.a) { s.x -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d) { s.x += sp * dt; inp.x = -1; } else if (inp.x >= 0 && inp.y >= 0) { var dx = inp.x - s.x; s.x += Math.max(-sp * dt, Math.min(sp * dt, dx)); }
    if (s.x < -20) { s.x = W + 20; } if (s.x > W + 20) { s.x = -20; }
    var prevFeet = s.y + 26; s.vy += G * dt; s.y += s.vy * dt; var feet = s.y + 26;
    if (s.vy > 0) {
      for (var i = 0; i < s.plats.length; i++) { var p = s.plats[i], top = p.y - 10; if (prevFeet <= top + 2 && feet >= top && Math.abs(s.x - p.x) < p.w / 2 + 12) { s.vy = -JUMP; s.y = top - 26; break; } }
    }
    if (s.y < H * 0.4) { var up = H * 0.4 - s.y; s.y = H * 0.4; s.climbed += up; s.cam += up; s.plats.forEach(function (p) { p.y += up; }); s.pops.forEach(function (q) { q.y += up; }); s.top += up; }
    var lvl = Math.min(1, s.climbed / 6000);
    while (s.top > -60) { s.top -= rnd(60, 80 + 40 * lvl); addPlat(s, s.top); }
    s.plats = s.plats.filter(function (p) { return p.y < H + 80; });
    s.plats.forEach(function (p) { if (p.item && Math.abs(s.x - p.x) < 36 && Math.abs((s.y + 6) - (p.y - 40)) < 40) { s.bonus += p.item.pts; s.pops.push({ x: p.x, y: p.y - 50, t: 0.6, txt: '+' + p.item.pts }); p.item = null; } });
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
    if (s.y > H + 60) { KL.finish(score(s)); }
  }
  function draw(s, c, d) {
    d.sky();
    s.plats.forEach(function (p) {
      d.img(p.k, p.x, p.y, p.w, 32, function () { c.fillStyle = '#8a5a2b'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.fillRect(p.x - p.w / 2, p.y - 10, p.w, 18); c.strokeRect(p.x - p.w / 2, p.y - 10, p.w, 18); });
      if (p.item) { d.img(p.item.k, p.x, p.y - 40, 40, 40, function () { c.fillStyle = p.item.k === 'fig' ? '#7b2d8e' : '#52b788'; c.beginPath(); c.arc(p.x, p.y - 40, 13, 0, 6.3); c.fill(); }); }
    });
    d.img('player', s.x, s.y, 64, 0, function () { c.fillStyle = '#f4a261'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.fillRect(s.x - 16, s.y - 24, 32, 48); c.strokeRect(s.x - 16, s.y - 24, 32, 48); });
    s.pops.forEach(function (q) { d.text(q.txt, q.x, q.y - (0.6 - q.t) * 30, 22, '#fff'); });
  }
  KL.run({ width: W, height: H, name: 'Tree Climb', how: 'Move left and right (drag, mouse, or arrow keys). You bounce by yourself. Land on branches, grab figs, and climb high!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: score(s) }; } });
}());
