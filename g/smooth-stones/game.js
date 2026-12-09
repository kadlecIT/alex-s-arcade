/* Smooth Stones - original Kadlec Arcade game (a peg-jumping solitaire puzzle). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, CELL = 50, BX = 145, BY = 25;
  var BTN = { undo: { x: 520, y: 120, w: 110, h: 40 }, done: { x: 520, y: 175, w: 110, h: 40 } };
  function valid(r, c) { return r >= 0 && r < 7 && c >= 0 && c < 7 && !((r < 2 || r > 4) && (c < 2 || c > 4)); }
  function reset() {
    var b = []; for (var r = 0; r < 7; r++) { for (var c = 0; c < 7; c++) { b.push(valid(r, c) ? 1 : -1); } }
    b[24] = 0;
    return { b: b, sel: -1, cur: 17, hist: [], moves: 0, msg: '', msgT: 0, over: 0, score: 0 };
  }
  function pegs(s) { var n = 0; s.b.forEach(function (v) { if (v === 1) { n++; } }); return n; }
  function targets(s, i) {
    var r = (i / 7) | 0, c = i % 7, out = [];
    [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(function (d) {
      var r2 = r + d[0], c2 = c + d[1], rm = r + d[0] / 2, cm = c + d[1] / 2;
      if (valid(r2, c2) && s.b[r2 * 7 + c2] === 0 && s.b[rm * 7 + cm] === 1) { out.push(r2 * 7 + c2); }
    });
    return out;
  }
  function anyMove(s) { for (var i = 0; i < 49; i++) { if (s.b[i] === 1 && targets(s, i).length) { return true; } } return false; }
  function scoreOf(s) { var p = pegs(s); return (32 - p) * 5 + (p === 1 ? 100 : 0); }
  function finish(s) { s.over = 1.8; s.score = scoreOf(s); s.sel = -1; }
  function cell(s, i) {
    if (s.over > 0 || i < 0 || i > 48 || s.b[i] < 0) { return; }
    if (s.b[i] === 1) { s.sel = (s.sel === i) ? -1 : i; return; }
    if (s.sel >= 0 && s.b[i] === 0 && targets(s, s.sel).indexOf(i) >= 0) {
      s.hist.push(s.b.slice());
      var mid = (s.sel + i) / 2; s.b[i] = 1; s.b[s.sel] = 0; s.b[mid] = 0; s.sel = -1; s.moves++;
      if (!anyMove(s)) { finish(s); }
    } else if (s.sel >= 0) { s.msg = 'bad'; s.msgT = 1.2; s.sel = -1; }
  }
  function undo(s) { if (s.over > 0 || !s.hist.length) { return; } s.b = s.hist.pop(); s.sel = -1; s.moves--; }
  function hit(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  function update(s, dt, inp) {
    s.msgT = Math.max(0, s.msgT - dt);
    if (s.over > 0) { s.over -= dt; if (s.over <= 0) { KL.finish(s.score); } return; }
    inp.taps.forEach(function (t) {
      if (t.key) {
        var k = t.key, r = (s.cur / 7) | 0, c = s.cur % 7;
        if (k === 'u' || k === 'U' || k === 'z' || k === 'Z') { undo(s); return; }
        var nr = r, nc = c;
        if (k === 'ArrowLeft') { nc--; } else if (k === 'ArrowRight') { nc++; } else if (k === 'ArrowUp') { nr--; } else if (k === 'ArrowDown') { nr++; }
        else if (k === ' ' || k === 'Enter') { cell(s, s.cur); return; } else { return; }
        if (valid(nr, nc)) { s.cur = nr * 7 + nc; }
        return;
      }
      if (hit(BTN.undo, t.x, t.y)) { undo(s); return; }
      if (hit(BTN.done, t.x, t.y)) { finish(s); return; }
      var cx = Math.floor((t.x - BX) / CELL), cy = Math.floor((t.y - BY) / CELL);
      if (cx >= 0 && cx < 7 && cy >= 0 && cy < 7) { s.cur = cy * 7 + cx; cell(s, cy * 7 + cx); }
    });
  }
  function button(c, d, b, label) {
    c.fillStyle = 'rgba(255,255,255,.9)'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.fill(); c.stroke();
    d.text(label, b.x + b.w / 2, b.y + b.h / 2 + 6, 18, '#0b2545', 'center');
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(BX - 8, BY - 8, CELL * 7 + 16, CELL * 7 + 16);
    var tg = s.sel >= 0 ? targets(s, s.sel) : [];
    for (var i = 0; i < 49; i++) {
      if (s.b[i] < 0) { continue; }
      var x = BX + (i % 7) * CELL + CELL / 2, y = BY + ((i / 7) | 0) * CELL + CELL / 2;
      c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x, y, 17, 0, 6.3); c.fill();
      if (tg.indexOf(i) >= 0) { c.fillStyle = 'rgba(255,210,63,.9)'; c.beginPath(); c.arc(x, y, 10, 0, 6.3); c.fill(); }
      if (s.b[i] === 1) {
        d.img('stone', x, y, 40, 38, function () { c.fillStyle = '#4cc9f0'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 18, 0, 6.3); c.fill(); c.stroke(); });
        if (s.sel === i) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 23, 0, 6.3); c.stroke(); }
      }
      if (s.cur === i) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x - 24, y - 24, 48, 48); }
    }
    d.text(KG.t('left', 'Stones left'), 74, 60, 18, '#fff', 'center'); d.text(String(pegs(s)), 74, 100, 34, '#ffd23f', 'center');
    (s.msgT > 0 ? KG.t('bad', 'Jump over a stone|into a hole.') : KG.t('hint', 'Pick a stone,|then a glowing hole.')).split('|').forEach(function (ln, k) { d.text(ln, 74, 150 + k * 20, 14, s.msgT > 0 ? '#ffd23f' : '#fff', 'center'); });
    button(c, d, BTN.undo, KG.t('undo', 'Undo')); button(c, d, BTN.done, KG.t('done', 'I am done'));
    if (s.over > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 160, W, 80); d.text(pegs(s) === 1 ? KG.t('one', 'Only one stone left. Perfect!') : KG.t('end', 'No more jumps!'), W / 2, 210, 30, '#ffd23f', 'center'); }
  }
  KL.run({ width: W, height: H, name: 'Smooth Stones', how: 'Pick a stone, then jump it over a stone next to it into an empty hole. The stone you jumped over is taken away. Try to leave just one stone! Undo takes a move back. Arrow keys and Space work too, and U is undo.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: (32 - pegs(s)) * 5, extra: pegs(s) + '' }; } });
}());
