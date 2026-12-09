(function () {
  'use strict';
  var KA = window.KA;
  var games = [];
  var state = { q: '', age: 99, cat: 'all' };
  var grid = document.getElementById('grid');
  var chips = document.getElementById('chips');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var featEl = document.getElementById('featured');
  var fgrid = document.getElementById('fgrid');
  var titleAll = document.getElementById('games');
  var qEl = document.getElementById('q');
  var ageEl = document.getElementById('age');

  function matches(g) {
    if ((g.min_ages || 8) > state.age) { return false; }
    if (state.cat === 'bible') { if (!KA.hasBible(g)) { return false; } }
    else if (state.cat !== 'all' && (g.categories || []).indexOf(state.cat) < 0) { return false; }
    if (state.q) {
      var hay = [g.title, g.blurb, g.theme || '', (g.categories || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(state.q) < 0) { return false; }
    }
    return true;
  }

  var FEATURED = ['whack-a-mole', 'jonah-swim'];   // shown first, in this order, then any game with "featured": true
  var DAY = 24 * 3600 * 1000;
  // "New" = added in the last day, from date_added (or added_date / added_on / date) in game.json.
  function isNew(g) {
    var v = g.date_added || g.added_date || g.added_on || g.date;
    if (!v || typeof v !== 'string') { return false; }
    var now = new Date();
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {      // date only: today or yesterday (local time)
      var a = v.split('-');
      var d = new Date(+a[0], +a[1] - 1, +a[2]);
      var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var diff = Math.round((t0 - d) / DAY);
      return diff === 0 || diff === 1;
    }
    var t = Date.parse(v);
    return !isNaN(t) && now.getTime() - t >= -DAY && now.getTime() - t < DAY;
  }
  function featuredList() {
    var out = [];
    FEATURED.forEach(function (slug) { games.forEach(function (g) { if (g.slug === slug) { out.push(g); } }); });
    games.forEach(function (g) { if (g.featured === true && out.indexOf(g) < 0) { out.push(g); } });
    return out;
  }

  function tile(g) {
    var skin = KA.skinFor(g);
    var href = KA.root + 'play/?g=' + encodeURIComponent(g.slug) + (skin ? '&skin=' + skin : '');
    var thumb = (skin === 'bible' && g.thumb_bible) ? g.thumb_bible : g.thumb;
    var cat = (g.categories || ['memory'])[0];
    var meta = KA.el('div', { 'class': 'tile__meta' }, [KA.el('span', { 'class': 'chip', text: (g.ages && g.ages !== '8+') ? 'Ages ' + g.ages : 'Kids K-8' })]);
    (g.categories || []).slice(0, 2).forEach(function (c) { meta.appendChild(KA.el('span', { 'class': 'chip chip-type cat-' + c, text: c.charAt(0).toUpperCase() + c.slice(1) })); });
    if (KA.hasBible(g) && skin === 'bible') { meta.appendChild(KA.el('span', { 'class': 'chip chip-story', text: g.theme || 'Bible story' })); }
    if (g.verse_ref && (skin === 'bible' || !g.skins)) { meta.appendChild(KA.el('span', { 'class': 'chip chip-verse', text: g.verse_ref })); }
    if (KA.ticketsEnabled && g.tickets) { meta.appendChild(KA.el('span', { 'class': 'chip chip-ticket', text: 'Tickets' })); }
    var title = KA.el('h3', { 'class': 'tile__title' }, [KA.el('a', { href: href, text: tileTitle(g) })]);
    var img = KA.el('img', { src: KA.root + thumb, alt: '', loading: 'lazy', decoding: 'async', width: '640', height: '360' });
    // If a thumbnail is missing, fall back to the shared category art instead of a broken image.
    img.addEventListener('error', function () {
      var fb = KA.root + 'img/thumb-' + (cat === 'word' || cat === 'math' ? 'word-math' : (cat === 'arcade' || cat === 'action' ? 'arcade' : (cat === 'strategy' ? 'strategy' : (cat === 'puzzle' ? 'puzzle' : 'memory-classic')))) + '.svg';
      if (img.getAttribute('data-fb') !== '1') { img.setAttribute('data-fb', '1'); img.src = fb; }
    });
    var art = KA.el('span', { 'class': 'tile__thumb' }, [img]);
    if (isNew(g)) { art.appendChild(KA.el('span', { 'class': 'new-ribbon' }, [document.createTextNode('New'), KA.el('span', { 'class': 'vh', text: ' game' })])); }
    var body = KA.el('div', { 'class': 'tile__body' }, [title, KA.el('p', { 'class': 'tile__blurb', text: g.blurb }), meta]);
    return KA.el('li', {}, [KA.el('article', { 'class': 'tile cat-' + cat }, [art, body])]);
  }

  // Alex's Arcade v1.1: a game can show another name at some grades (Times Table Climb is "Addition Climb" at K and 1).
  function tileTitle(g) {
    var gr = g.title_by_grade && KA.player ? KA.player.grade() : '';
    return (gr && Object.prototype.hasOwnProperty.call(g.title_by_grade, gr)) ? g.title_by_grade[gr] : g.title;
  }
  document.addEventListener('ka-player', function () { render(); });
  function render() {
    var shown = games.filter(matches);
    grid.textContent = '';
    shown.forEach(function (g) { grid.appendChild(tile(g)); });
    // Featured row: only on the plain, unfiltered view.
    var filtered = !!state.q || state.age !== 99 || state.cat !== 'all';
    var fl = filtered ? [] : featuredList();
    fgrid.textContent = '';
    fl.forEach(function (g) { fgrid.appendChild(tile(g)); });
    featEl.hidden = fl.length === 0;
    titleAll.textContent = filtered ? 'Games that match' : 'All games';
    countEl.textContent = shown.length + (shown.length === 1 ? ' game' : ' games');
    emptyEl.hidden = shown.length > 0;
  }

  function buildChips() {
    var cats = {};
    var anyBible = false;
    games.forEach(function (g) { (g.categories || []).forEach(function (c) { cats[c] = 1; }); if (KA.hasBible(g)) { anyBible = true; } });
    var list = [['all', 'All', 'chip']];
    if (anyBible) { list.push(['bible', 'Bible stories', 'chip chip-bible']); }
    Object.keys(cats).sort().forEach(function (c) { list.push([c, c.charAt(0).toUpperCase() + c.slice(1), 'chip chip-type cat-' + c]); });
    chips.textContent = '';
    list.forEach(function (c) {
      chips.appendChild(KA.el('button', { type: 'button', 'class': c[2], 'data-cat': c[0], 'aria-pressed': c[0] === state.cat ? 'true' : 'false', text: c[1] }));
    });
  }

  chips.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) { return; }
    state.cat = b.getAttribute('data-cat');
    Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    render();
  });
  qEl.addEventListener('input', function () { state.q = qEl.value.trim().toLowerCase(); render(); });
  ageEl.addEventListener('change', function () { state.age = parseInt(ageEl.value, 10) || 99; render(); });
  document.addEventListener('ka-skin', render);
  document.addEventListener('ka-config', render);

  KA.getJSON('data/games.json').then(function (d) {
    games = d.games || [];
    buildChips();
    render();
  }).catch(function () {
    countEl.textContent = 'Could not load the games list.';
  });
})();
