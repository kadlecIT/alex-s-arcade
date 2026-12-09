/* Color Jars - original Kadlec Arcade game (a sorting puzzle). MIT (c) 2026 Kadlec IT Services.
 * Pour the top color of one jar onto another jar (same color on top, or an empty jar) until every jar holds one color. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, CAP = 4, TW = 52, GAP = 14, TY = 92, UH = 40, TH = CAP * UH + 12, ROUNDS = 3, START = 4;
  var COLORS = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#3a86ff', '#9b5de5', '#f472b6'];
  var BTN = { undo: { x: 200, y: 328, w: 110, h: 40 }, restart: { x: 330, y: 328, w: 110, h: 40 } };
  var keyq = [], listening = false;
  function topRun(t) { if (!t.length) { return 0; } var c = t[t.length - 1], n = 0; for (var i = t.length - 1; i >= 0 && t[i] === c; i--) { n++; } return n; }
  function canPour(t, a, b) { if (a === b) { return 0; } var A = t[a], B = t[b]; if (!A.length || B.length >= CAP) { return 0; } if (B.length && B[B.length - 1] !== A[A.length - 1]) { return 0; } return Math.min(topRun(A), CAP - B.length); }
  function pour(t, a, b) { var n = canPour(t, a, b); for (var i = 0; i < n; i++) { t[b].push(t[a].pop()); } return n; }
  function solved(t) { return t.every(function (x) { return !x.length || (x.length === CAP && topRun(x) === CAP); }); }
  function key(t) { return t.map(function (x) { return x.join(''); }).sort().join('|'); }
  function solve(t0, cap) {
    var seen = {}, nodes = 0, limit = cap || 60000, path = [];
    function go(t) {
      if (solved(t)) { return true; } if (++nodes > limit) { return false; }
      var k = key(t); if (seen[k]) { return false; } seen[k] = 1;
      for (var a = 0; a < t.length; a++) { for (var b = 0; b < t.length; b++) {
        if (!canPour(t, a, b)) { continue; }
        if (!t[b].length && topRun(t[a]) === t[a].length) { continue; } // pointless: moving a whole single-color run to an empty jar
        var u = t.map(function (x) { return x.slice(); }); pour(u, a, b); path.push([a, b]); if (go(u)) { return true; } path.pop();
      } }
      return false;
    }
    return go(t0.map(function (x) { return x.slice(); })) ? path : null;
  }
  function deal(nc) {
    var t, i, j, pool;
    for (var tries = 0; tries < 60; tries++) {
      pool = []; for (i = 0; i < nc; i++) { for (j = 0; j < CAP; j++) { pool.push(i); } }
      for (i = pool.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); var x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
      t = []; for (i = 0; i < nc; i++) { t.push(pool.slice(i * CAP, i * CAP + CAP)); } t.push([]); t.push([]);
      if (!solved(t) && t.every(function (a) { return !a.length || topRun(a) < CAP; }) && solve(t, 20000)) { return t; }
    }
    return t;
  }
  function geo(n) { var tot = n * TW + (n - 1) * GAP, x0 = (W - tot) / 2, out = []; for (var i = 0; i < n; i++) { out.push(x0 + i * (TW + GAP)); } return out; }
  function newRound(s) { s.tubes = deal(START + s.round); s.moves = 0; s.sel = -1; s.hist = []; s.msg = 0; s.cur = 0; s.flash = 0; }
  function reset() { keyq.length = 0; var s = { round: 0, score: 0 }; newRound(s); return s; }
  function doPour(s, a, b) {
    var n = canPour(s.tubes, a, b); if (!n) { s.sel = -1; return; }
    s.hist.push(s.tubes.map(function (x) { return x.slice(); })); pour(s.tubes, a, b); s.moves++; s.sel = -1; s.flash = 0.25;
    if (solved(s.tubes)) { var colors = START + s.round, par = colors * 3; s.gain = Math.max(40, 150 - 5 * Math.max(0, s.moves - par)); s.score += s.gain; s.msg = 1.4; }
  }
  function pick(s, i) { if (s.sel < 0) { if (s.tubes[i].length) { s.sel = i; } } else if (s.sel === i) { s.sel = -1; } else { doPour(s, s.sel, i); } }
  function undo(s) { if (s.hist.length) { s.tubes = s.hist.pop(); s.sel = -1; } }
  function update(s, dt, inp) {
    s.flash = Math.max(0, s.flash - dt);
    if (s.msg > 0) { s.msg -= dt; inp.taps.length = 0; keyq.length = 0; if (s.msg <= 0) { s.round++; if (s.round >= ROUNDS) { KL.finish(s.score); } else { newRound(s); } } return; }
    var xs = geo(s.tubes.length);
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      if (t.y >= BTN.undo.y && t.y <= BTN.undo.y + BTN.undo.h) { if (t.x >= BTN.undo.x && t.x <= BTN.undo.x + BTN.undo.w) { undo(s); return; } if (t.x >= BTN.restart.x && t.x <= BTN.restart.x + BTN.restart.w) { s.tubes = s.hist.length ? s.hist[0] : s.tubes; s.hist = []; s.sel = -1; s.moves = 0; return; } }
      for (var i = 0; i < xs.length; i++) { if (t.x >= xs[i] - GAP / 2 && t.x <= xs[i] + TW + GAP / 2 && t.y >= TY - 24 && t.y <= TY + TH + 24) { s.cur = i; pick(s, i); return; } }
    });
    keyq.splice(0).forEach(function (k) {
      if (k >= '1' && k <= '9') { var i = +k - 1; if (i < s.tubes.length) { s.cur = i; pick(s, i); } return; }
      if (k === 'u' || k === 'U') { undo(s); return; }
      if (k === 'ArrowLeft') { s.cur = (s.cur + s.tubes.length - 1) % s.tubes.length; } else if (k === 'ArrowRight') { s.cur = (s.cur + 1) % s.tubes.length; } else if (k === ' ' || k === 'Enter') { pick(s, s.cur); }
    });
  }
  function shape(c, type, x, y, r) {
    c.beginPath();
    if (type === 0) { c.arc(x, y, r, 0, 6.3); } else if (type === 1) { c.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); } else if (type === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); } else if (type === 3) { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else if (type === 4) { for (var q = 0; q < 10; q++) { var an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); } else if (type === 5) { for (var h = 0; h < 6; h++) { c.lineTo(x + Math.cos(h * Math.PI / 3) * r, y + Math.sin(h * Math.PI / 3) * r); } c.closePath(); } else { c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); }
  }
  function draw(s, c, d) {
    d.sky(); var xs = geo(s.tubes.length), i, j;
    d.text(KG.t('moves', 'Moves') + ': ' + s.moves, 90, 52, 22, '#fff', 'left'); d.text(KG.t('hint', 'Tap a jar, then tap where to pour.'), W - 30, 52, 16, 'rgba(255,255,255,.85)', 'right');
    for (i = 0; i < xs.length; i++) {
      var lift = s.sel === i ? -16 : 0, x = xs[i], y = TY + lift, t = s.tubes[i];
      c.fillStyle = 'rgba(255,255,255,.18)'; c.strokeStyle = s.cur === i ? '#fbbf24' : 'rgba(255,255,255,.85)'; c.lineWidth = s.cur === i ? 4 : 3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + TH - TW / 2); c.arc(x + TW / 2, y + TH - TW / 2, TW / 2, Math.PI, 0, true); c.lineTo(x + TW, y); c.stroke(); c.fill();
      for (j = 0; j < t.length; j++) {
        var cx = x + TW / 2, cy = y + TH - 8 - UH * j - UH / 2 + 2, col = t[j];
        c.fillStyle = COLORS[col]; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 18, 0, 6.3); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5; shape(c, col, cx, cy, 8); if (col === 6) { c.stroke(); } else { c.fill(); }
      }
      d.text(String(i + 1), x + TW / 2, TY + TH + 22, 16, 'rgba(255,255,255,.75)');
      if (t.length === CAP && topRun(t) === CAP) { d.text('\u2713', x + TW / 2, y - 8, 20, '#bbf7d0'); }
    }
    [['undo', 'Undo'], ['restart', 'Start over']].forEach(function (b) { var r = BTN[b[0]]; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(r.x, r.y, r.w, r.h); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(r.x, r.y, r.w, r.h); d.text(KG.t(b[0], b[1]), r.x + r.w / 2, r.y + 26, 18, '#222'); });
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 150, W, 90); d.text(KG.t('sorted', 'All sorted!') + '  +' + s.gain, W / 2, 205, 34, '#fff'); }
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (/^[1-9uU]$/.test(e.key) || ['ArrowLeft', 'ArrowRight', ' ', 'Enter'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Color Jars', how: 'Tap a jar to pick up its top color, then tap another jar to pour it. You can pour onto the same color or onto an empty jar. Sort all the colors so each jar holds just one. Fewer moves earns more points. Keys 1-8 pick a jar, U undoes.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/' + ROUNDS }; } });
  if (window.__kgTestHook) { window.__CJ = { CAP: CAP, TW: TW, GAP: GAP, TY: TY, TH: TH, ROUNDS: ROUNDS, START: START, BTN: BTN, geo: geo, solve: solve, canPour: canPour, solved: solved }; }
}());
