/* Stone Toss - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Tap cartoon targets with a smooth stone for 60 seconds. No enemies. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, TOTAL = 60;
  var TYPES = [{ k: 't1', pts: 10, w: 64, sp: 70 }, { k: 't2', pts: 15, w: 56, sp: 100 }, { k: 't3', pts: 5, w: 80, sp: 50 }, { k: 't4', pts: 30, w: 76, sp: 40 }];
  var FB = ['#e63946', '#ffd23f', '#a9703a', '#7a4b1c'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function reset() { return { t: TOTAL, score: 0, targets: [], sheep: [], stones: [], pops: [], spawn: 0.2, sheepT: 5, cool: 0, aimX: W / 2, aimY: H / 2, hits: 0 }; }
  function addTarget(s) {
    var ty = TYPES[Math.random() < 0.15 ? 3 : Math.floor(Math.random() * 3)], dir = Math.random() < 0.5 ? 1 : -1;
    s.targets.push({ ty: ty, x: dir > 0 ? -50 : W + 50, y: ty.tall ? 215 : rnd(80, 250), vx: dir * ty.sp * (1 + s.score / 1500), ph: rnd(0, 6), alive: true });
  }
  function fire(s, x, y) {
    if (s.cool > 0) { return; } s.cool = 0.25; s.stones.push({ x: W / 2, y: H - 30, tx: x, ty: y, t: 0 });
  }
  function update(s, dt, inp) {
    s.t -= dt; s.cool -= dt; s.spawn -= dt; s.sheepT -= dt;
    if (s.t <= 0) { KL.finish(s.score); return; }
    var k = inp.keys;
    if (k.ArrowLeft || k.a) { s.aimX -= 300 * dt; } if (k.ArrowRight || k.d) { s.aimX += 300 * dt; } if (k.ArrowUp || k.w) { s.aimY -= 300 * dt; } if (k.ArrowDown || k.s) { s.aimY += 300 * dt; }
    if (inp.x >= 0 && inp.y >= 0 && !(k.ArrowLeft || k.ArrowRight || k.ArrowUp || k.ArrowDown)) { s.aimX = inp.x; s.aimY = inp.y; }
    s.aimX = Math.max(0, Math.min(W, s.aimX)); s.aimY = Math.max(0, Math.min(H, s.aimY));
    inp.taps.forEach(function (tp) { if (tp.key) { fire(s, s.aimX, s.aimY); } else { fire(s, tp.x, tp.y); } });
    if (s.spawn <= 0 && s.targets.length < 5) { addTarget(s); s.spawn = rnd(0.6, 1.3); }
    if (s.sheepT <= 0) { var dr = Math.random() < 0.5 ? 1 : -1; s.sheep.push({ x: dr > 0 ? -50 : W + 50, y: 330, vx: dr * 45 }); s.sheepT = rnd(6, 10); }
    s.targets.forEach(function (g) { g.x += g.vx * dt; g.ph += dt * 3; });
    s.targets = s.targets.filter(function (g) { return g.alive && g.x > -80 && g.x < W + 80; });
    s.sheep.forEach(function (g) { g.x += g.vx * dt; }); s.sheep = s.sheep.filter(function (g) { return g.x > -80 && g.x < W + 80; });
    for (var i = s.stones.length - 1; i >= 0; i--) {
      var st = s.stones[i]; st.t += dt / 0.18;
      if (st.t >= 1) {
        s.stones.splice(i, 1); var hit = false;
        s.targets.forEach(function (g) { var h = g.ty.tall ? 100 : g.ty.w / 2; if (!hit && g.alive && Math.abs(st.tx - g.x) < g.ty.w / 2 + 6 && Math.abs(st.ty - g.y) < h + 6) { g.alive = false; hit = true; s.score += g.ty.pts; s.hits++; s.pops.push({ x: g.x, y: g.y, t: 0.4, txt: '+' + g.ty.pts }); } });
        if (!hit) { s.sheep.forEach(function (g) { if (!hit && Math.abs(st.tx - g.x) < 40 && Math.abs(st.ty - g.y) < 34) { hit = true; s.score = Math.max(0, s.score - 5); s.pops.push({ x: g.x, y: g.y - 20, t: 0.6, txt: 'Oops! -5' }); } }); }
      }
    }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    s.sheep.forEach(function (g) { d.img('sheep', g.x, g.y, 80, 0, function () { c.fillStyle = '#fff'; c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.arc(g.x, g.y, 24, 0, 6.3); c.fill(); c.stroke(); }); });
    s.targets.forEach(function (g) { var ty = g.ty, bob = Math.sin(g.ph) * 4; d.img(ty.k, g.x, g.y + bob, ty.w, ty.tall ? 200 : 0, function () { c.fillStyle = FB[TYPES.indexOf(ty)]; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.arc(g.x, g.y + bob, ty.w / 2, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(g.x, g.y + bob, ty.w / 5, 0, 6.3); c.fill(); }); });
    d.img('player', W / 2, H - 46, 92, 0, function () { c.fillStyle = '#7a4b1c'; c.fillRect(W / 2 - 18, H - 80, 36, 70); });
    s.stones.forEach(function (st) { var x = st.x + (st.tx - st.x) * st.t, y = st.y + (st.ty - st.y) * st.t - Math.sin(st.t * 3.14) * 30, r = 10 * (1 - st.t * 0.4); c.fillStyle = '#8d8d8d'; c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.stroke(); });
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 3); d.text(p.txt, p.x, p.y - (0.4 - p.t) * 40, 24, '#fff'); c.globalAlpha = 1; });
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(s.aimX, s.aimY, 14, 0, 6.3); c.moveTo(s.aimX - 20, s.aimY); c.lineTo(s.aimX + 20, s.aimY); c.moveTo(s.aimX, s.aimY - 20); c.lineTo(s.aimX, s.aimY + 20); c.stroke();
  }
  KL.run({ width: W, height: H, name: 'Stone Toss', how: 'Tap or click a target to toss a stone. Arrow keys move the aim and Space tosses. Sheep are friends, so skip them! 60 seconds.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: Math.ceil(s.t) }; } });
}());
