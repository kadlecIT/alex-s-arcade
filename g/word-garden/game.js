/* Word Garden - original Kadlec Arcade game (guess the hidden five-letter word in six tries). MIT (c) 2026 Kadlec IT Services.
 * Green with a dot = right letter, right spot. Gold with a ring = in the word, wrong spot. Grey = not in the word. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, TILE = 46, GAP = 5, GX = 24, GY = 28, ROUNDS = 3, TRIES = 6;
  var WORDS = ('ANGEL FAITH GRACE MANNA PSALM MOSES JONAH DAVID EARTH WATER LIGHT HEART PEACE SHEEP BREAD CROWN HONEY STONE FIELD GRAIN MERCY TRUST SMILE SLING GIANT ISAAC JACOB ' +
    'DOVES OLIVE STARS CLOUD RIVER OCEAN FLOCK SHORE GREEN WHALE STORM ROCKS CAMEL TENTS FEAST WHEAT VINES SONGS BLESS NOBLE KINGS JUDAH PLANT SEEDS FRUIT GLOBE WORLD ' +
    'TREES LAMBS PEARL BRAVE LEARN TEACH SERVE SHINE HAPPY JOLLY').split(' ');
  // Alex's Arcade grade levels: the word list follows the player's level (words.js). No level chosen = the original mixed list above.
  var GRADE = window.AA ? window.AA.grade() : -1;
  if (window.AA) { window.AA.onChange(function (g) { GRADE = g; }); }
  function gradeId() {
    if (window.AA && typeof window.AA.gradeId === 'function') { return window.AA.gradeId(); }
    if (GRADE < 0) { return ''; }
    if (GRADE === 0) { return 'K'; }
    return String(GRADE);
  }
  // Prefer a generated per-grade list (WG_GRADE_LISTS) when present; otherwise the four original bands.
  function tierWords() {
    var id = gradeId(), lists = window.WG_GRADE_LISTS, t;
    if (id && lists && lists[id]) { return lists[id]; }
    t = window.WG_TIER_OF ? window.WG_TIER_OF(GRADE) : -1;
    return t < 0 || !window.WG_TIERS ? null : window.WG_TIERS[t];
  }
  var ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], KW = 31, KH = 40, KGAP = 4, KX = 300;
  function rate(target, guess) {
    var res = [0, 0, 0, 0, 0], left = {}, i;
    for (i = 0; i < 5; i++) { if (guess[i] === target[i]) { res[i] = 2; } else { left[target[i]] = (left[target[i]] || 0) + 1; } }
    for (i = 0; i < 5; i++) { if (res[i] !== 2 && left[guess[i]] > 0) { res[i] = 1; left[guess[i]]--; } }
    return res;
  }
  function pickWord(s) {
    var tw = tierWords(), pool = tw ? tw.map(function (e) { return e[0]; }) : WORDS, w, tries = 0;
    do { w = pool[Math.floor(Math.random() * pool.length)]; tries++; } while (s.used.indexOf(w) >= 0 && tries < 200);
    s.used.push(w); s.clue = '';
    if (tw) { for (var i = 0; i < tw.length; i++) { if (tw[i][0] === w) { s.clue = tw[i][1]; } } }
    return w;
  }
  function newWord(s) { s.target = pickWord(s); s.rows = []; s.cur = ''; s.msg = 0; s.shake = 0; s.best = {}; s.note = 0; }
  function reset() { var s = { round: 0, score: 0, used: [] }; newWord(s); return s; }
  function keyPos(ch) {
    for (var r = 0; r < 3; r++) { var i = ROWS[r].indexOf(ch); if (i >= 0) { var n = ROWS[r].length, x0 = KX + (330 - (n * (KW + KGAP) - KGAP)) / 2 - (r === 2 ? 0 : 0); return { x: x0 + i * (KW + KGAP), y: 150 + r * (KH + KGAP), w: KW, h: KH }; } }
    return null;
  }
  var ENTER = { x: KX, y: 150 + 2 * (KH + KGAP) + KH + KGAP + 2, w: 160, h: 36 }, DEL = { x: KX + 170, y: 150 + 2 * (KH + KGAP) + KH + KGAP + 2, w: 160, h: 36 };
  function hit(b, t) { return b && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h; }
  function type(s, ch) { if (s.cur.length < 5) { s.cur += ch.toUpperCase(); } }
  function submit(s) {
    if (s.cur.length < 5) { s.shake = 0.35; s.note = 1.2; s.noteTxt = 'short'; return; }
    var r = rate(s.target, s.cur); s.rows.push({ w: s.cur, r: r });
    for (var i = 0; i < 5; i++) { var l = s.cur[i]; s.best[l] = Math.max(s.best[l] === undefined ? -1 : s.best[l], r[i]); }
    var solved = s.cur === s.target; s.cur = '';
    if (window.AA && (solved || s.rows.length >= TRIES)) { window.AA.answer(solved); }
    if (solved) { s.win = true; s.last = 50 + (TRIES + 1 - s.rows.length) * 25; s.score += s.last; s.msg = 2.2; }
    else if (s.rows.length >= TRIES) { s.win = false; s.last = 0; s.msg = 2.6; }
  }
  function update(s, dt, inp) {
    if (s.shake > 0) { s.shake -= dt; } if (s.note > 0) { s.note -= dt; }
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= ROUNDS) { KL.finish(s.score); return; } newWord(s); } return; }
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      if (hit(ENTER, t)) { submit(s); return; } if (hit(DEL, t)) { s.cur = s.cur.slice(0, -1); return; }
      for (var r = 0; r < 3; r++) { for (var i = 0; i < ROWS[r].length; i++) { if (hit(keyPos(ROWS[r][i]), t)) { type(s, ROWS[r][i]); return; } } }
    });
    var k = inp.keys;
    'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) { if (k[ch] && !s['k_' + ch]) { s['k_' + ch] = true; type(s, ch); } if (!k[ch]) { s['k_' + ch] = false; } });
    if (k.Backspace && !s.hBack) { s.hBack = true; s.cur = s.cur.slice(0, -1); } if (!k.Backspace) { s.hBack = false; }
    if (k.Enter && !s.hEnter) { s.hEnter = true; submit(s); } if (!k.Enter) { s.hEnter = false; }
  }
  var COL = ['#6c757d', '#e0a800', '#2f9e44'];
  function tile(c, d, x, y, ch, st, filled) {
    c.fillStyle = st === undefined ? (filled ? '#fffbe8' : 'rgba(255,255,255,.14)') : COL[st]; c.strokeStyle = st === undefined ? (filled ? '#fff' : 'rgba(255,255,255,.55)') : '#0b2545'; c.lineWidth = 3;
    c.fillRect(x, y, TILE, TILE); c.strokeRect(x, y, TILE, TILE);
    if (ch) { d.text(ch, x + TILE / 2, y + TILE / 2 + 11, 30, st === undefined ? '#1b2250' : '#fff', 'center'); }
    if (st === 2) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + TILE - 8, y + 8, 3.5, 0, 6.2832); c.fill(); }
    if (st === 1) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + TILE - 8, y + 8, 4, 0, 6.2832); c.stroke(); }
  }
  function draw(s, c, d) {
    d.sky(); var r, i;
    for (r = 0; r < TRIES; r++) {
      for (i = 0; i < 5; i++) {
        var x = GX + i * (TILE + GAP), y = GY + r * (TILE + GAP);
        if (r < s.rows.length) { tile(c, d, x, y, s.rows[r].w[i], s.rows[r].r[i], true); }
        else if (r === s.rows.length && s.msg <= 0) { tile(c, d, x + (s.shake > 0 ? Math.sin(s.shake * 60) * 4 : 0), y, s.cur[i] || '', undefined, !!s.cur[i]); }
        else { tile(c, d, x, y, '', undefined, false); }
      }
    }
    for (r = 0; r < 3; r++) {
      for (i = 0; i < ROWS[r].length; i++) {
        var ch = ROWS[r][i], p = keyPos(ch), b = s.best[ch];
        c.fillStyle = b === undefined ? '#e9eef7' : COL[b]; c.strokeStyle = '#0b2545'; c.lineWidth = 2; c.fillRect(p.x, p.y, p.w, p.h); c.strokeRect(p.x, p.y, p.w, p.h);
        d.text(ch, p.x + p.w / 2, p.y + 27, 20, b === undefined ? '#1b2250' : '#fff', 'center');
      }
    }
    [[ENTER, KG.t('enter', 'Enter')], [DEL, KG.t('del', 'Delete')]].forEach(function (bt) { c.fillStyle = '#ffd23f'; c.strokeStyle = '#0b2545'; c.lineWidth = 2; c.fillRect(bt[0].x, bt[0].y, bt[0].w, bt[0].h); c.strokeRect(bt[0].x, bt[0].y, bt[0].w, bt[0].h); d.text(bt[1], bt[0].x + bt[0].w / 2, bt[0].y + 25, 18, '#1b2250', 'center'); });
    d.text(KG.t('wordN', 'Word') + ' ' + (s.round + 1) + '/' + ROUNDS, 465, 40, 24, '#fff', 'center');
    d.text(KG.t('triesLeft', 'Tries left') + ': ' + (TRIES - s.rows.length), 465, 74, 20, '#ffd23f', 'center');
    d.text(KG.t('legend', 'Green dot: right spot. Gold ring: wrong spot.'), 465, 104, 13, '#fff', 'center');
    d.text(KG.t('hint', 'Type or tap letters, then press Enter.'), 465, 122, 13, '#fff', 'center');
    if (s.clue) { d.text('Clue: ' + s.clue, 465, 140, 13, '#ffd23f', 'center'); }
    if (s.note > 0) { d.text(KG.t('short', 'Five letters, please!'), 150, 14, 14, '#ffd23f', 'center'); }
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 140, W, 120); d.text(s.win ? KG.t('won', 'You got it!') + ' +' + s.last : KG.t('lost', 'The word was') + ' ' + s.target, W / 2, 195, 36, '#ffd23f', 'center'); if (s.win) { d.text(s.target, W / 2, 235, 26, '#fff', 'center'); } }
  }
  if (window.__kgTestHook) { window.__WORD = { get GRADE() { return GRADE; }, gradeId: gradeId, tierWords: tierWords, rate: rate, WORDS: WORDS, ROWS: ROWS, keyPos: keyPos, ENTER: ENTER, DEL: DEL }; }
  KL.run({ typing: true, width: W, height: H, name: 'Word Garden', how: 'Guess the hidden five-letter word in six tries. Type on your keyboard or tap the letters, then press Enter. A green tile with a dot is the right letter in the right spot. A gold tile with a ring is in the word but in a different spot. Grey is not in the word. Guess sooner to score more!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/' + ROUNDS }; } });
}());
