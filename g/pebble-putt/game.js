/* Pebble Putt - original Kadlec Arcade game (a six-hole mini golf course). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, FX = 40, FY = 50, FW = 560, FH = 320, BR = 7, HR = 11, MAXV = 640;
  var HOLES = [
    { par: 2, s: [100, 210], h: [520, 210], w: [], wa: [] },
    { par: 3, s: [90, 300], h: [540, 120], w: [[300, 150, 24, 220]], wa: [] },
    { par: 3, s: [90, 110], h: [540, 150], w: [], wa: [[270, 50, 100, 200], [270, 322, 100, 48]] },
    { par: 3, s: [90, 100], h: [540, 310], w: [[40, 160, 400, 24]], wa: [] },
    { par: 4, s: [80, 200], h: [550, 330], w: [[200, 50, 24, 220], [360, 110, 24, 260], [480, 50, 24, 220]], wa: [] },
    { par: 3, s: [90, 320], h: [525, 150], w: [[440, 70, 24, 160], [576, 70, 24, 160], [440, 70, 160, 24]], wa: [[240, 190, 110, 180]] }
  ];
  function rrect(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }
  function reset() {
    var hl = HOLES[0];
    return { hi: 0, strokes: 0, aim0: 0, ball: { x: hl.s[0], y: hl.s[1], vx: 0, vy: 0 }, rest: { x: hl.s[0], y: hl.s[1] }, moving: false, aim: Math.atan2(hl.h[1] - hl.s[1], hl.h[0] - hl.s[0]), pow: 0, charging: 0, dir: 1, drag: null, wasDown: false, sink: 0, pause: 0, msg: '', msgT: 0, pts: [], score: 0, over: 0, total: 0, sinkAt: null, splash: 0 };
  }
  function start(s) { var hl = HOLES[s.hi]; s.ball = { x: hl.s[0], y: hl.s[1], vx: 0, vy: 0 }; s.rest = { x: hl.s[0], y: hl.s[1] }; s.strokes = 0; s.moving = false; s.sink = 0; s.aim = Math.atan2(hl.h[1] - hl.s[1], hl.h[0] - hl.s[0]); }
  function shoot(s, ang, pow) {
    if (s.moving || s.sink > 0) { return false; }
    var v = MAXV * Math.max(0.08, Math.min(1, pow)); s.ball.vx = Math.cos(ang) * v; s.ball.vy = Math.sin(ang) * v; s.moving = true; s.strokes++; s.rest = { x: s.ball.x, y: s.ball.y }; s.aim = ang; return true;
  }
  function bounceRect(b, r) {
    var cx = Math.max(r.x, Math.min(b.x, r.x + r.w)), cy = Math.max(r.y, Math.min(b.y, r.y + r.h)), dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= BR * BR) { return; }
    var nx, ny, dd;
    if (d2 === 0) { var l = b.x - r.x, rr = r.x + r.w - b.x, t = b.y - r.y, bt = r.y + r.h - b.y, m = Math.min(l, rr, t, bt); nx = (m === l) ? -1 : (m === rr) ? 1 : 0; ny = (m === t) ? -1 : (m === bt) ? 1 : 0; if (!nx && !ny) { nx = 1; } dd = 0; b.x += nx * (BR + 1); b.y += ny * (BR + 1); }
    else { dd = Math.sqrt(d2); nx = dx / dd; ny = dy / dd; b.x += nx * (BR - dd); b.y += ny * (BR - dd); }
    var vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.85 * vn * nx; b.vy -= 1.85 * vn * ny; }
  }
  function physics(s, dt) {
    var hl = HOLES[s.hi], b = s.ball, steps = Math.max(1, Math.ceil(dt / 0.004)), h = dt / steps;
    for (var k = 0; k < steps; k++) {
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < FX + BR) { b.x = FX + BR; b.vx = Math.abs(b.vx) * 0.85; } if (b.x > FX + FW - BR) { b.x = FX + FW - BR; b.vx = -Math.abs(b.vx) * 0.85; }
      if (b.y < FY + BR) { b.y = FY + BR; b.vy = Math.abs(b.vy) * 0.85; } if (b.y > FY + FH - BR) { b.y = FY + FH - BR; b.vy = -Math.abs(b.vy) * 0.85; }
      for (var i = 0; i < hl.w.length; i++) { bounceRect(b, rrect(hl.w[i][0], hl.w[i][1], hl.w[i][2], hl.w[i][3])); }
      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), nsp = sp - (26 + 1.1 * sp) * h;
      if (nsp < 6) { b.vx = 0; b.vy = 0; } else { b.vx *= nsp / sp; b.vy *= nsp / sp; }
      for (var j = 0; j < hl.wa.length; j++) {
        var w = hl.wa[j]; if (b.x > w[0] && b.x < w[0] + w[2] && b.y > w[1] && b.y < w[1] + w[3]) { s.splash = 0.8; s.msg = 'splash'; s.msgT = 1.4; b.x = s.rest.x; b.y = s.rest.y; b.vx = 0; b.vy = 0; s.strokes++; s.moving = false; return; }
      }
      var hx = b.x - hl.h[0], hy = b.y - hl.h[1], hd = Math.sqrt(hx * hx + hy * hy), spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (hd < HR && spd < 380) { s.sink = 1.3; s.sinkAt = { x: b.x, y: b.y }; b.vx = 0; b.vy = 0; s.moving = false; return; }
      if (spd === 0) { s.moving = false; return; }
    }
  }
  function holePoints(s) { var par = HOLES[s.hi].par, p = Math.max(0, (par + 3 - s.strokes) * 20); if (s.strokes === 1) { p += 50; } return p; }
  function endHole(s, picked) {
    var p = picked ? 0 : holePoints(s); s.pts.push(p); s.total += p;
    s.msg = picked ? 'pick' : (s.strokes === 1 ? 'ace' : s.strokes < HOLES[s.hi].par ? 'birdie' : s.strokes === HOLES[s.hi].par ? 'par' : 'over'); s.msgT = 2; s.pause = 1.5;
  }
  function update(s, dt, inp) {
    s.msgT = Math.max(0, s.msgT - dt); s.splash = Math.max(0, s.splash - dt);
    if (s.over > 0) { s.over -= dt; if (s.over <= 0) { KL.finish(s.total); } return; }
    if (s.pause > 0) { s.pause -= dt; if (s.pause <= 0) { if (s.hi >= HOLES.length - 1) { s.over = 1.6; s.score = s.total; } else { s.hi++; start(s); } } return; }
    if (s.sink > 0) { s.sink -= dt; var hl = HOLES[s.hi]; s.ball.x += (hl.h[0] - s.ball.x) * Math.min(1, dt * 10); s.ball.y += (hl.h[1] - s.ball.y) * Math.min(1, dt * 10); if (s.sink <= 0) { endHole(s, false); } return; }
    if (s.moving) { physics(s, Math.min(dt, 0.05)); s.drag = null; s.wasDown = inp.down; return; }
    if (s.strokes >= HOLES[s.hi].par + 4) { endHole(s, true); return; }
    var hl2 = HOLES[s.hi], b = s.ball;
    inp.taps.forEach(function (tp) { if (!tp.key) { s.drag = { x: tp.x, y: tp.y }; } });
    if (inp.down && !s.wasDown && !s.drag) { s.drag = { x: inp.x, y: inp.y }; }
    if (s.drag && inp.down) {
      var dx = s.drag.x - inp.x, dy = s.drag.y - inp.y, len = Math.sqrt(dx * dx + dy * dy);
      if (len > 8) { s.aim = Math.atan2(dy, dx); } s.pow = Math.min(1, len / 130); s.charging = 0;
    } else if (s.drag && !inp.down) {
      var ddx = s.drag.x - inp.x, ddy = s.drag.y - inp.y, dl = Math.sqrt(ddx * ddx + ddy * ddy); s.drag = null;
      if (dl >= 9) { shoot(s, Math.atan2(ddy, ddx), Math.min(1, dl / 130)); s.pow = 0; }
    } else {
      if (inp.keys.ArrowLeft) { s.aim -= 1.9 * dt; } if (inp.keys.ArrowRight) { s.aim += 1.9 * dt; }
      if (inp.keys[' '] || inp.keys.Enter) { s.charging = 1; s.pow += s.dir * 0.9 * dt; if (s.pow >= 1) { s.pow = 1; s.dir = -1; } if (s.pow <= 0.1) { s.pow = 0.1; s.dir = 1; } }
      else if (s.charging) { s.charging = 0; shoot(s, s.aim, s.pow); s.pow = 0; s.dir = 1; }
    }
    s.wasDown = inp.down; void hl2; void b;
  }
  function draw(s, c, d) {
    var hl = HOLES[s.hi], b = s.ball, i;
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(FX - 8, FY - 8, FW + 16, FH + 16);
    c.fillStyle = '#5fa05a'; c.fillRect(FX, FY, FW, FH);
    c.fillStyle = 'rgba(255,255,255,.08)'; for (i = 0; i < 8; i++) { c.fillRect(FX + i * 80, FY, 40, FH); }
    hl.wa.forEach(function (w) { c.fillStyle = '#3aa7d8'; c.fillRect(w[0], w[1], w[2], w[3]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (var y = w[1] + 14; y < w[1] + w[3]; y += 22) { c.beginPath(); c.moveTo(w[0] + 8, y); c.quadraticCurveTo(w[0] + w[2] / 4, y - 6, w[0] + w[2] / 2, y); c.quadraticCurveTo(w[0] + w[2] * 0.75, y + 6, w[0] + w[2] - 8, y); c.stroke(); } });
    hl.w.forEach(function (w) { c.fillStyle = '#8a5a3a'; c.strokeStyle = '#3a2418'; c.lineWidth = 3; c.fillRect(w[0], w[1], w[2], w[3]); c.strokeRect(w[0], w[1], w[2], w[3]); });
    d.img('well', hl.h[0], hl.h[1], 38, 38, function () { c.fillStyle = '#10151f'; c.beginPath(); c.arc(hl.h[0], hl.h[1], HR, 0, 6.3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(hl.h[0], hl.h[1]); c.lineTo(hl.h[0], hl.h[1] - 34); c.stroke(); c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(hl.h[0], hl.h[1] - 34); c.lineTo(hl.h[0] + 18, hl.h[1] - 28); c.lineTo(hl.h[0], hl.h[1] - 22); c.fill(); });
    var sc = s.sink > 0 ? Math.max(0.2, s.sink / 1.3) : 1;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 2, b.y + 4, BR * sc, BR * 0.6 * sc, 0, 0, 6.3); c.fill();
    d.img('ball', b.x, b.y, BR * 2.4 * sc, BR * 2.4 * sc, function () { c.fillStyle = '#fff'; c.strokeStyle = '#0b2545'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, BR * sc, 0, 6.3); c.fill(); c.stroke(); });
    if (!s.moving && s.sink <= 0 && s.pause <= 0 && s.over <= 0) {
      var len = 26 + 70 * Math.max(s.pow, s.drag || s.charging ? s.pow : 0.25), ex = b.x + Math.cos(s.aim) * len, ey = b.y + Math.sin(s.aim) * len;
      c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(b.x + Math.cos(s.aim) * 12, b.y + Math.sin(s.aim) * 12); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(ex, ey, 6, 0, 6.3); c.fill();
      c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(FX + 4, FY + FH - 16, 104, 12); c.fillStyle = s.pow > 0.8 ? '#e63946' : '#52b788'; c.fillRect(FX + 6, FY + FH - 14, 100 * s.pow, 8);
    }
    d.text(KG.t('hole', 'Hole') + ' ' + (s.hi + 1) + '/' + HOLES.length, 16, 22, 20, '#fff', 'left');
    d.text(KG.t('par', 'Par') + ' ' + hl.par, 250, 22, 20, '#ffd23f', 'center'); d.text(KG.t('strokes', 'Strokes') + ' ' + s.strokes, 624, 22, 20, '#fff', 'right');
    d.text(KG.t('hint', 'Drag back from the stone and let go. Or: arrows turn, hold Space, let go.'), W / 2, 388, 14, '#fff', 'center');
    if (s.msgT > 0) {
      var m = { splash: KG.t('splash', 'Splash! +1 stroke'), pick: KG.t('pick', 'Next hole!'), ace: KG.t('ace', 'Hole in one!'), birdie: KG.t('birdie', 'Great shot!'), par: KG.t('parmsg', 'Par! Nice!'), over: KG.t('overmsg', 'In the hole!') }[s.msg];
      if (m) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 170, W, 56); d.text(m, W / 2, 200, 30, '#ffd23f', 'center'); }
    }
    if (s.over > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 150, W, 100); d.text(KG.t('done', 'Course finished!'), W / 2, 190, 32, '#ffd23f', 'center'); d.text(String(s.total), W / 2, 228, 26, '#fff', 'center'); }
  }
  if (window.__kgTestHook) { window.__PUTT = { HOLES: HOLES, physics: physics, shoot: shoot, start: start, holePoints: holePoints, FX: FX, FY: FY, FW: FW, FH: FH, BR: BR }; }
  KL.run({ width: W, height: H, name: 'Pebble Putt', get how() { return KG.t('how', 'Roll the ball into the hole in as few strokes as you can. Drag back from the ball and let go to shoot: the farther you pull, the harder it goes. On a keyboard, press the arrow keys to aim, hold Space to power up, and let go to shoot. Bounce off the walls and stay out of the water!'); }, reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.total, extra: (s.hi + 1) + '/' + HOLES.length }; } });
}());
