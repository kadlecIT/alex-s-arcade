/* Memory Match - MIT (c) 2026 Kadlec IT Services. Original game. */
(function () {
  'use strict';
  var KG = window.KG;
  var PAIRS = 8;
  var board = KG.$('board'), movesEl = KG.$('moves'), timeEl = KG.$('time'), pairsEl = KG.$('pairs');
  var doneBox = KG.$('done');
  var cards = [], first = null, lock = false, moves = 0, matched = 0, startAt = 0, timer = null, finished = false;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function items() {
    var sp = (KG.def.sprites && KG.def.sprites.items) || null;
    var names = KG.def.names || [];
    var out = [];
    for (var i = 0; i < PAIRS; i++) {
      if (sp) { out.push({ id: i, img: sp[i], name: names[i] || ('Card ' + (i + 1)) }); }
      else { var g = (KG.def.glyphs || [])[i] || { text: String(i + 1), color: '#14213d' }; out.push({ id: i, text: g.text, color: g.color, name: g.name || g.text }); }
    }
    return out;
  }
  function applyText() {
    document.title = KG.t('title', 'Memory Match');
    KG.$('title').textContent = KG.t('title', 'Memory Match');
    KG.$('sub').textContent = KG.t('sub', 'Flip two cards. Find all the pairs!');
    KG.$('l-moves').textContent = KG.t('moves', 'Moves');
    KG.$('l-time').textContent = KG.t('time', 'Time');
    KG.$('l-pairs').textContent = KG.t('pairs', 'Pairs');
    KG.$('total').textContent = String(PAIRS);
  }
  function build() {
    board.textContent = '';
    cards = [];
    var deck = [];
    items().forEach(function (it) { deck.push(it); deck.push(it); });
    shuffle(deck);
    deck.forEach(function (it, idx) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'card'; b.setAttribute('data-id', String(it.id));
      b.setAttribute('aria-label', 'Card ' + (idx + 1) + ', face down');
      var back = document.createElement('span'); back.className = 'back'; back.setAttribute('aria-hidden', 'true');
      var front = document.createElement('span'); front.className = 'front';
      if (it.img) { var im = document.createElement('img'); im.src = it.img; im.alt = it.name; front.appendChild(im); }
      else { var g = document.createElement('span'); g.className = 'glyph'; g.textContent = it.text; g.style.color = it.color; g.setAttribute('aria-label', it.name); front.appendChild(g); }
      b.appendChild(back); b.appendChild(front);
      b.addEventListener('click', function () { flip(b, it); });
      board.appendChild(b);
      cards.push({ el: b, it: it, name: it.name, idx: idx });
    });
  }
  function label(c, state) { c.el.setAttribute('aria-label', 'Card ' + (c.idx + 1) + ', ' + state); }
  function find(el) { for (var i = 0; i < cards.length; i++) { if (cards[i].el === el) { return cards[i]; } } return null; }
  function tick() { timeEl.textContent = String(Math.floor((Date.now() - startAt) / 1000)); }
  function flip(el, it) {
    if (lock || finished || el.classList.contains('up') || el.classList.contains('matched')) { return; }
    if (!startAt) { startAt = Date.now(); timer = window.setInterval(tick, 500); }
    var c = find(el);
    el.classList.add('up'); label(c, c.name);
    if (!first) { first = c; return; }
    moves++; movesEl.textContent = String(moves);
    var a = first, b = c; first = null;
    if (a.it.id === b.it.id) {
      a.el.classList.add('matched'); b.el.classList.add('matched');
      label(a, 'matched ' + a.name); label(b, 'matched ' + b.name);
      matched++; pairsEl.textContent = String(matched);
      KG.score(Math.max(0, matched * 100 - moves * 5));
      if (matched === PAIRS) { win(); }
    } else {
      lock = true;
      window.setTimeout(function () {
        a.el.classList.remove('up'); b.el.classList.remove('up');
        label(a, 'face down'); label(b, 'face down'); lock = false;
      }, 900);
    }
  }
  function win() {
    finished = true; window.clearInterval(timer); tick();
    var secs = Math.floor((Date.now() - startAt) / 1000);
    var score = Math.max(0, 1000 - (moves - PAIRS) * 30 - secs * 3);
    KG.$('score').textContent = String(score);
    KG.$('done-msg').textContent = KG.t('win', 'You found them all!');
    doneBox.hidden = false;
    var ag = KG.$('again'); if (ag) { ag.focus(); }
    KG.gameover(score);
  }
  function reset() {
    window.clearInterval(timer); startAt = 0; first = null; lock = false; moves = 0; matched = 0; finished = false;
    movesEl.textContent = '0'; timeEl.textContent = '0'; pairsEl.textContent = '0'; doneBox.hidden = true;
    applyText(); build();
  }
  KG.$('restart').addEventListener('click', reset);
  KG.$('again').addEventListener('click', reset);
  KG.ready(reset);
}());
