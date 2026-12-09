/* Desert Dash - original Kadlec Arcade game (a hurdle race against three computer runners). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, GY = 318, PX = 150, T = 40, WS = 260;
  var NAMES = ['You', 'Ruth', 'Sam', 'Eli'], COLORS = ['#ffd23f', '#e63946', '#52b788', '#4cc9f0'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function reset() {
    var rv = [0.9, 0.96, 1.0].map(function (b) { return { pos: 0, base: b, stum: 0, next: rnd(2, 5), done: 0 }; });
    return { pos: 0, jy: 0, vy: 0, stum: 0, boost: 0, mult: 1, scroll: 0, items: [], gap: 300, rivals: rv, order: [], fish: 0, place: 0, stumbles: 0, t: 0, end: 0, score: 0, pops: [], palm: 0, started: 0 };
  }
  function jump(s) { if (s.jy === 0 && s.end === 0) { s.vy = -640; s.jy = -0.01; } }
  function finishRun(s) {
    var ahead = s.order.length; s.place = ahead + 1; s.order.push(0);
    var pts = [320, 220, 140, 70][s.place - 1]; s.score = pts + s.fish * 10; s.end = 1.8;
  }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score); } return; }
    s.t += dt;
    var go = false; inp.taps.forEach(function (t) { go = true; });
    if (inp.keys.ArrowUp || inp.keys[' ']) { go = true; }
    if (go) { jump(s); }
    if (s.jy !== 0) { s.vy += 1900 * dt; s.jy += s.vy * dt; if (s.jy >= 0) { s.jy = 0; s.vy = 0; } }
    s.stum = Math.max(0, s.stum - dt); s.boost = Math.max(0, s.boost - dt);
    s.mult = (s.stum > 0 ? 0.45 : 1) * (s.boost > 0 ? 1.35 : 1);
    s.pos += dt / T * s.mult; var dx = WS * s.mult * dt; s.scroll = (s.scroll + dx) % 64; s.palm = (s.palm + dx * 0.4) % 520;
    s.gap -= dx;
    if (s.gap <= 0) {
      var r = Math.random();
      if (r < 0.62) { s.items.push({ k: 'rock', x: W + 40, hit: false }); s.gap = rnd(320, 620); }
      else { s.items.push({ k: Math.random() < 0.5 ? 'fish' : 'shell', x: W + 40, y: GY - rnd(90, 125), got: false }); s.gap = rnd(260, 420); }
    }
    for (var i = s.items.length - 1; i >= 0; i--) {
      var it = s.items[i]; it.x -= dx;
      if (it.k === 'rock') {
        if (!it.hit && Math.abs(it.x - PX) < 30 && s.jy > -34) { it.hit = true; s.stum = 0.9; s.stumbles++; s.pops.push({ x: PX, y: GY - 90, t: 0.8, txt: KG.t('oops', 'Oops!') }); }
      } else if (!it.got && Math.abs(it.x - PX) < 34 && Math.abs(it.y - (GY - 30 + s.jy)) < 46) {
        it.got = true; s.fish++; s.boost = 1.2; s.pops.push({ x: PX, y: GY - 130 + s.jy, t: 0.7, txt: KG.t('boost', 'Zoom!') });
      }
      if (it.x < -60 || it.got) { s.items.splice(i, 1); }
    }
    s.rivals.forEach(function (rv) {
      if (rv.done) { return; }
      rv.next -= dt; if (rv.next <= 0) { rv.next = rnd(2.5, 5.5); if (Math.random() < 0.45) { rv.stum = 0.9; } }
      rv.stum = Math.max(0, rv.stum - dt);
      rv.pos += dt / T * rv.base * (rv.stum > 0 ? 0.45 : 1);
      if (rv.pos >= 1) { rv.pos = 1; rv.done = 1; s.order.push(1); }
    });
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
    if (s.pos >= 1) { s.pos = 1; finishRun(s); }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, GY + 20, W, H - GY - 20);
    c.fillStyle = '#e8c98a'; c.fillRect(0, GY + 22, W, 60); c.fillStyle = '#c9a56a';
    for (var x = -s.scroll; x < W; x += 64) { c.fillRect(x, GY + 40, 28, 5); c.fillRect(x + 30, GY + 62, 20, 5); }
    for (var px = -s.palm; px < W; px += 260) { d.img('palm', px + 120, GY - 30, 80, 100, function () { c.fillStyle = '#2d6a4f'; c.beginPath(); c.arc(px + 120, GY - 70, 30, 0, 6.3); c.fill(); c.fillStyle = '#6b4423'; c.fillRect(px + 116, GY - 70, 8, 70); }); }
    var left = (1 - s.pos) * T * WS;
    if (left < 520) { var fx = PX + left; c.fillStyle = '#fff'; c.fillRect(fx, GY - 120, 6, 140); c.fillStyle = '#e63946'; c.fillRect(fx + 6, GY - 120, 40, 28); d.text(KG.t('finish', 'FINISH'), fx + 3, GY - 130, 14, '#fff', 'center'); }
    s.items.forEach(function (it) {
      if (it.k === 'rock') { d.img('rock', it.x, GY + 6, 56, 46, function () { c.fillStyle = '#8d99ae'; c.strokeStyle = '#2b2d42'; c.lineWidth = 3; c.beginPath(); c.arc(it.x, GY + 6, 20, 3.14, 6.3); c.fill(); c.stroke(); }); }
      else { d.img(it.k, it.x, it.y, 44, 38, function () { c.fillStyle = it.k === 'fish' ? '#ff9f1c' : '#ffd6e0'; c.beginPath(); c.arc(it.x, it.y, 16, 0, 6.3); c.fill(); }); }
    });
    var py = GY - 30 + s.jy;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(PX, GY + 22, 26 - Math.min(10, -s.jy / 8), 7, 0, 0, 6.3); c.fill();
    d.img('player', PX, py - 4, 74, 84, function () { c.fillStyle = '#ffd23f'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(PX, py - 4, 26, 0, 6.3); c.fill(); c.stroke(); });
    if (s.stum > 0) { d.text('*', PX - 30, py - 40, 24, '#ffd23f', 'center'); }
    s.pops.forEach(function (p) { d.text(p.txt, p.x, p.y - (0.8 - p.t) * 30, 22, '#ffd23f', 'center'); });
    // race tracker
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(40, 12, W - 80, 66);
    var all = [{ n: NAMES[0], p: s.pos }].concat(s.rivals.map(function (r, i) { return { n: NAMES[i + 1], p: r.pos }; }));
    all.forEach(function (a, i) {
      var y = 24 + i * 15; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(80, y, W - 160, 4);
      c.fillStyle = COLORS[i]; c.beginPath(); c.arc(80 + a.p * (W - 160), y + 2, i === 0 ? 7 : 5, 0, 6.3); c.fill();
      d.text(i === 0 ? KG.t('you', 'You') : a.n, 62, y + 6, 11, '#fff', 'center');
    });
    d.text('|', W - 78, 18, 14, '#fff', 'center');
    if (s.t < 4 && s.pos < 0.1) { d.text(KG.t('hint', 'Tap or press Space to jump the rocks!'), W / 2, 130, 22, '#fff', 'center'); }
    if (s.end > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 100); d.text(KG.t('place' + s.place, 'Place ' + s.place), W / 2, 210, 34, '#ffd23f', 'center'); }
  }
  KL.run({ width: W, height: H, name: 'Desert Dash', how: 'Race three runners to the finish line! Tap, click or press Space to jump over the rocks. Bumping a rock slows you down. Catch the floating fish and shells for a speed boost. Come in first for the most points.', reset: reset, update: update, draw: draw, hud: function (s) { var ahead = 1; s.rivals.forEach(function (r) { if (r.pos > s.pos) { ahead++; } }); return { score: s.fish * 10, extra: ahead + '/4' }; } });
}());
