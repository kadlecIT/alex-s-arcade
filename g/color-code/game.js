/* Color Code - original Kadlec Arcade game (a code-breaking puzzle). MIT (c) 2026 Kadlec IT Services.
 * Guess a secret row of four different colors. Gold dots: right color, right spot. White rings: right color, wrong spot. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 4, NC = 6, MAXG = 8, RY = 62, RH = 38, SX = 50, SD = 44, ROUNDS = 3;
  var COLORS = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#3a86ff', '#9b5de5'];
  var PAL = []; for (var q = 0; q < NC; q++) { PAL.push({ x: 400 + (q % 3) * 70, y: 112 + Math.floor(q / 3) * 64, r: 22 }); }
  var BTN = { clear: { x: 385, y: 250, w: 110, h: 40 }, check: { x: 510, y: 250, w: 110, h: 40 } };
  var keyq = [], listening = false;
  function mkSecret() { var pool = [0, 1, 2, 3, 4, 5], out = []; while (out.length < N) { out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); } return out; }
  function score(secret, guess) { var b = 0, w = 0; for (var i = 0; i < N; i++) { if (guess[i] === secret[i]) { b++; } else if (secret.indexOf(guess[i]) >= 0) { w++; } } return { b: b, w: w }; }
  function newRound(s) { s.secret = mkSecret(); s.rows = []; s.cur = []; s.msg = 0; s.won = false; }
  function reset() { keyq.length = 0; var s = { round: 0, score: 0, gain: 0 }; newRound(s); return s; }
  function add(s, k) { if (s.cur.length < N && s.cur.indexOf(k) < 0) { s.cur.push(k); } }
  function submit(s) {
    if (s.cur.length < N) { return; }
    var r = score(s.secret, s.cur); s.rows.push({ g: s.cur.slice(), b: r.b, w: r.w }); s.cur = [];
    if (r.b === N) { s.won = true; s.gain = 50 + 25 * (MAXG - s.rows.length); s.score += s.gain; s.msg = 1.8; } else if (s.rows.length >= MAXG) { s.won = false; s.gain = 0; s.msg = 2.2; }
  }
  function inCircle(t, c) { var dx = t.x - c.x, dy = t.y - c.y; return dx * dx + dy * dy <= (c.r + 4) * (c.r + 4); }
  function inRect(t, r) { return t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h; }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; inp.taps.length = 0; keyq.length = 0; if (s.msg <= 0) { s.round++; if (s.round >= ROUNDS) { KL.finish(s.score); } else { newRound(s); } } return; }
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      var i;
      for (i = 0; i < NC; i++) { if (inCircle(t, PAL[i])) { add(s, i); return; } }
      if (inRect(t, BTN.clear)) { s.cur = []; return; }
      if (inRect(t, BTN.check)) { submit(s); return; }
      var ry = RY + s.rows.length * RH;
      if (Math.abs(t.y - ry) <= 19) { for (i = 0; i < N; i++) { if (Math.abs(t.x - (SX + i * SD)) <= 20 && i < s.cur.length) { s.cur.splice(i, 1); return; } } }
    });
    keyq.splice(0).forEach(function (k) {
      if (k >= '1' && k <= '6') { add(s, +k - 1); } else if (k === 'Backspace' || k === 'Delete') { s.cur.pop(); } else if (k === 'Enter') { submit(s); } else if (k === 'c' || k === 'C') { s.cur = []; }
    });
  }
  function shape(c, type, x, y, r) {
    c.beginPath();
    if (type === 0) { c.arc(x, y, r, 0, 6.3); } else if (type === 1) { c.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); } else if (type === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); } else if (type === 3) { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else if (type === 4) { for (var i = 0; i < 5; i++) { var a = -1.57 + i * 1.2566, a2 = a + 0.6283; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45); } c.closePath(); } else { for (var j = 0; j < 6; j++) { c.lineTo(x + Math.cos(j * 1.0472) * r, y + Math.sin(j * 1.0472) * r); } c.closePath(); }
  }
  function chip(c, k, x, y, r) { c.fillStyle = COLORS[k]; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.4)'; shape(c, k, x, y, r * 0.5); c.fill(); }
  function pegs(c, x, y, b, w) {
    for (var k = 0; k < N; k++) {
      var px = x + (k % 2) * 17, py = y - 8 + Math.floor(k / 2) * 17;
      if (k < b) { c.fillStyle = '#fbbf24'; c.strokeStyle = '#7c4a00'; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, 6.5, 0, 6.3); c.fill(); c.stroke(); } else if (k < b + w) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 5.5, 0, 6.3); c.stroke(); } else { c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(px, py, 3, 0, 6.3); c.fill(); }
    }
  }
  function draw(s, c, d) {
    d.sky(); var i, j, y;
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(24, 44, 300, MAXG * RH + 4); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.strokeRect(24, 44, 300, MAXG * RH + 4);
    for (j = 0; j < N; j++) {
      var rx = SX + j * SD + 230; if (s.msg > 0) { chip(c, s.secret[j], SX + j * SD, 26, 13); } else { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(SX + j * SD, 26, 13, 0, 6.3); c.fill(); d.text('?', SX + j * SD, 32, 16, '#fff'); }
    }
    d.text(KG.t('reveal', 'The code was'), 330, 31, 14, 'rgba(255,255,255,.0)');
    for (i = 0; i < MAXG; i++) {
      y = RY + i * RH; var row = s.rows[i], active = i === s.rows.length && s.msg <= 0;
      if (active) { c.fillStyle = 'rgba(251,191,36,.22)'; c.fillRect(28, y - 19, 292, RH - 2); }
      for (j = 0; j < N; j++) {
        var x = SX + j * SD;
        if (row) { chip(c, row.g[j], x, y, 15); } else if (active && j < s.cur.length) { chip(c, s.cur[j], x, y, 15); } else { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 15, 0, 6.3); c.stroke(); }
      }
      if (row) { pegs(c, 250, y, row.b, row.w); }
    }
    for (i = 0; i < NC; i++) { var used = s.cur.indexOf(i) >= 0; c.globalAlpha = used ? 0.35 : 1; chip(c, i, PAL[i].x, PAL[i].y, PAL[i].r); c.globalAlpha = 1; d.text(String(i + 1), PAL[i].x, PAL[i].y + 40, 13, 'rgba(255,255,255,.7)'); }
    [['clear', 'Clear'], ['check', 'Check']].forEach(function (b) { var r = BTN[b[0]], on = b[0] === 'clear' || s.cur.length === N; c.globalAlpha = on ? 1 : 0.5; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(r.x, r.y, r.w, r.h); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(r.x, r.y, r.w, r.h); d.text(KG.t(b[0], b[1]), r.x + r.w / 2, r.y + 27, 20, '#222'); c.globalAlpha = 1; });
    c.fillStyle = '#fbbf24'; c.strokeStyle = '#7c4a00'; c.lineWidth = 1.5; c.beginPath(); c.arc(398, 322, 6.5, 0, 6.3); c.fill(); c.stroke(); d.text(KG.t('spot', 'right color, right spot'), 412, 327, 14, '#fff', 'left');
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(398, 348, 5.5, 0, 6.3); c.stroke(); d.text(KG.t('ring', 'right color, wrong spot'), 412, 353, 14, '#fff', 'left');
    d.text(KG.t('hint', 'Tap colors, then Check.'), 502, 80, 13, 'rgba(255,255,255,.8)');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, 170, W, 70); d.text(s.won ? KG.t('cracked', 'Cracked it!') + '  +' + s.gain : KG.t('reveal', 'The code was') + ' (top row)', W / 2, 215, 30, '#fff'); }
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (/^[1-6cC]$/.test(e.key) || ['Backspace', 'Delete', 'Enter'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Color Code', how: 'A secret row of four different colors is hiding at the top. Tap colors (or keys 1-6) to fill a guess, then press Check (Enter). A gold dot means a right color in the right spot. A white ring means a right color in the wrong spot. Crack the code in as few guesses as you can. You get 8 guesses per code, and three codes.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: Math.min(ROUNDS, s.round + 1) + '/' + ROUNDS }; } });
  if (window.__kgTestHook) { window.__CC = { N: N, NC: NC, MAXG: MAXG, ROUNDS: ROUNDS, PAL: PAL, BTN: BTN, RY: RY, RH: RH, SX: SX, SD: SD, score: score }; }
}());
