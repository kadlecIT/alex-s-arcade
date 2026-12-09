/* Seed Pits - original Kadlec Arcade game (a sowing / counting game in the mancala family). MIT (c) 2026 Kadlec IT Services.
 * Board: slots 0-5 are yours (left to right), 6 is your store, 7-12 are the computer's (right to left along the top), 13 is its store. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, PX = 130, PSTEP = 76, PYT = 150, PYB = 250, PR = 34, STEP = 0.17;
  var keyq = [], listening = false;
  function fresh() { return [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; }
  function mine(side, i) { return side === 0 ? (i >= 0 && i <= 5) : (i >= 7 && i <= 12); }
  function legal(b, side) { var out = [], lo = side === 0 ? 0 : 7; for (var i = lo; i < lo + 6; i++) { if (b[i] > 0) { out.push(i); } } return out; }
  function move(b0, i) {
    var b = b0.slice(), side = i < 6 ? 0 : 1, store = side === 0 ? 6 : 13, skip = side === 0 ? 13 : 6, hand = b[i], p = i, path = [], cap = 0;
    b[i] = 0;
    while (hand > 0) { p = (p + 1) % 14; if (p === skip) { continue; } b[p]++; hand--; path.push(p); }
    if (mine(side, p) && b[p] === 1 && b[12 - p] > 0) { cap = b[12 - p] + 1; b[store] += cap; b[p] = 0; b[12 - p] = 0; }
    var extra = p === store, over = !legal(b, 0).length || !legal(b, 1).length;
    if (over) { var k; for (k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; } for (k = 7; k < 13; k++) { b[13] += b[k]; b[k] = 0; } }
    return { b: b, extra: extra && !over, cap: cap, over: over, path: path, last: p };
  }
  function search(b, side, depth, alpha, beta) {
    var m = legal(b, side); if (!m.length || depth === 0) { return b[13] - b[6]; }
    var best = side === 1 ? -999 : 999;
    for (var k = 0; k < m.length; k++) {
      var r = move(b, m[k]), nside = r.extra ? side : 1 - side, v = r.over ? r.b[13] - r.b[6] : search(r.b, nside, depth - (r.extra ? 0 : 1), alpha, beta);
      if (side === 1) { if (v > best) { best = v; } if (best > alpha) { alpha = best; } } else { if (v < best) { best = v; } if (best < beta) { beta = best; } }
      if (beta <= alpha) { break; }
    }
    return best;
  }
  function aiPick(b, depth, sloppy) {
    var m = legal(b, 1); if (!m.length) { return -1; }
    if (Math.random() < sloppy) { return m[Math.floor(Math.random() * m.length)]; }
    var best = -1, bv = -9999;
    m.forEach(function (i) { var r = move(b, i), v = r.over ? r.b[13] - r.b[6] : search(r.b, r.extra ? 1 : 0, depth - (r.extra ? 0 : 1), -999, 999); v += Math.random() * 0.4; if (v > bv) { bv = v; best = i; } });
    return best;
  }
  function pitXY(i) { var col = i < 6 ? i : 12 - i; return { x: PX + col * PSTEP, y: i < 6 ? PYB : PYT }; }
  function reset() { keyq.length = 0; return { b: fresh(), turn: 0, anim: null, wait: 0, msg: 0, msgTxt: '', cur: 0, over: false, endT: 0, score: 0, flash: 0 }; }
  function scoreOf(b) { return b[6] * 8 + (b[6] > b[13] ? 60 : b[6] === b[13] ? 20 : 0); }
  function start(s, i) {
    var r = move(s.b, i), disp = s.b.slice(); disp[i] = 0;
    s.anim = { res: r, disp: disp, from: i, k: 0, t: STEP, who: s.turn };
  }
  function finishAnim(s) {
    var a = s.anim, r = a.res; s.anim = null; s.b = r.b;
    if (r.cap) { s.msg = 0.9; s.msgTxt = KG.t('grab', 'Grabbed!'); } else if (r.extra) { s.msg = 0.9; s.msgTxt = KG.t('extraTurn', 'Go again!'); }
    s.score = scoreOf(s.b);
    if (r.over) { s.over = true; s.endT = 1.6; s.msg = 1.6; s.msgTxt = s.b[6] > s.b[13] ? KG.t('win', 'You win!') : s.b[6] < s.b[13] ? KG.t('lose', 'The computer wins') : KG.t('tie', 'A tie!'); return; }
    if (!r.extra) { s.turn = 1 - a.who; }
    s.wait = s.turn === 1 ? 0.8 : 0;
    if (s.turn === 0 && !legal(s.b, 0).length) { s.turn = 1; }
    if (s.turn === 0) { var m = legal(s.b, 0); if (m.indexOf(s.cur) < 0) { s.cur = m[0]; } }
  }
  function update(s, dt, inp) {
    s.msg = Math.max(0, s.msg - dt); s.flash = Math.max(0, s.flash - dt);
    if (s.over) { s.endT -= dt; inp.taps.length = 0; keyq.length = 0; if (s.endT <= 0) { KL.finish(scoreOf(s.b)); } return; }
    if (s.anim) {
      inp.taps.length = 0; keyq.length = 0; var a = s.anim; a.t -= dt;
      while (a.t <= 0 && s.anim) { if (a.k < a.res.path.length) { a.disp[a.res.path[a.k]]++; a.k++; a.t += STEP; s.flash = 0.12; } else { finishAnim(s); } }
      return;
    }
    if (s.turn === 1) { inp.taps.length = 0; keyq.length = 0; s.wait -= dt; if (s.wait <= 0) { var pick = aiPick(s.b, 2, 0.35); if (pick < 0) { s.turn = 0; } else { start(s, pick); } } return; }
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      for (var i = 0; i < 6; i++) { var p = pitXY(i); if (Math.abs(t.x - p.x) <= PSTEP / 2 && Math.abs(t.y - p.y) <= PR + 14 && s.b[i] > 0 && !s.anim) { s.cur = i; start(s, i); return; } }
    });
    if (s.anim) { return; }
    keyq.splice(0).forEach(function (k) {
      if (s.anim) { return; }
      if (k >= '1' && k <= '6') { var i = +k - 1; if (s.b[i] > 0) { s.cur = i; start(s, i); } return; }
      if (k === 'ArrowLeft') { s.cur = (s.cur + 5) % 6; } else if (k === 'ArrowRight') { s.cur = (s.cur + 1) % 6; } else if ((k === ' ' || k === 'Enter') && s.b[s.cur] > 0) { start(s, s.cur); }
    });
  }
  function seeds(c, x, y, n, tint) {
    var m = Math.min(n, 24), i; c.fillStyle = tint; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5;
    for (i = 0; i < m; i++) { var ang = i * 2.4, rad = 4 + 3.6 * Math.sqrt(i) * 1.55; if (m === 1) { rad = 0; } c.beginPath(); c.arc(x + Math.cos(ang) * rad * 0.8, y + Math.sin(ang) * rad * 0.8, 5, 0, 6.3); c.fill(); c.stroke(); }
  }
  function draw(s, c, d) {
    d.sky(); var i, b = s.anim ? s.anim.disp : s.b, p;
    c.fillStyle = 'rgba(255,255,255,.14)'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
    c.beginPath(); c.rect(88 + 0, 96, 464, 208); c.fill(); c.stroke();
    [[45, 13, 'cpu', 'Computer'], [595, 6, 'you', 'You']].forEach(function (st) {
      c.fillStyle = 'rgba(255,255,255,.22)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.rect(st[0] - 36, 96, 72, 208); c.fill(); c.stroke();
      d.img('wheat', st[0], 130, 40, 40, function () { c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(st[0], 130, 12, 0, 6.3); c.fill(); });
      d.text(String(b[st[1]]), st[0], 214, 44, '#fff'); d.text(KG.t(st[2], st[3]), st[0], 286, 13, 'rgba(255,255,255,.9)');
    });
    for (i = 0; i < 14; i++) {
      if (i === 6 || i === 13) { continue; }
      p = pitXY(i); var yours = i < 6, canGo = yours && s.turn === 0 && !s.anim && !s.over && b[i] > 0, sel = canGo && s.cur === i;
      c.fillStyle = yours ? 'rgba(60,30,10,.45)' : 'rgba(30,20,10,.35)'; c.strokeStyle = sel ? '#fbbf24' : canGo ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.4)'; c.lineWidth = sel ? 5 : 3;
      c.beginPath(); c.arc(p.x, p.y, PR, 0, 6.3); c.fill(); c.stroke();
      seeds(c, p.x, p.y, b[i], yours ? '#fde68a' : '#bfdbfe');
      d.text(String(b[i]), p.x, yours ? p.y + PR + 22 : p.y - PR - 10, 18, 'rgba(255,255,255,.95)');
      if (yours) { d.text(String(i + 1), p.x, p.y + PR + 40, 12, 'rgba(255,255,255,.55)'); }
    }
    d.text(s.over ? '' : s.turn === 0 && !s.anim ? KG.t('yourTurn', 'Your turn') : s.turn === 1 && !s.anim ? KG.t('cpuTurn', 'Computer thinks...') : '', W / 2, 340, 20, '#fff');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(150, 176, 340, 48); d.text(s.msgTxt, W / 2, 210, 30, '#fff'); }
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (/^[1-6]$/.test(e.key) || ['ArrowLeft', 'ArrowRight', ' ', 'Enter'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Seed Pits', how: 'Tap one of your pits on the bottom row to pick up its seeds and sow them, one per pit, going to the right and around. If your last seed lands in your store (right side), go again. If it lands in an empty pit of yours, you grab the seeds across from it. When one side is empty the game ends. Keys 1-6 pick a pit.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.b[13] }; } });
  if (window.__kgTestHook) { window.__SP = { move: move, legal: legal, aiPick: aiPick, fresh: fresh, PX: PX, PSTEP: PSTEP, PYT: PYT, PYB: PYB, scoreOf: scoreOf }; }
}());
