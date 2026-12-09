(function () {
  'use strict';
  var KA = window.KA;
  var list = document.getElementById('list');
  KA.getJSON('data/games.json').then(function (d) {
    list.textContent = '';
    var versions = {};
    (d.games || []).forEach(function (g) {
      var dl = KA.el('dl');
      function row(k, v) { dl.appendChild(KA.el('dt', { text: k })); var dd = KA.el('dd'); if (typeof v === 'string') { dd.textContent = v; } else { dd.appendChild(v); } dl.appendChild(dd); }
      row('Author', g.author);
      row('License', g.license);
      var src;
      if (KA.isHttp(g.source_url)) { src = KA.el('a', { href: KA.leavingHref(g.source_url), text: g.source_url }); }
      else { src = document.createTextNode(g.source_url || 'See SOURCE.txt'); }
      row('Source', src);
      var files = KA.el('span');
      files.appendChild(KA.el('a', { href: KA.root + 'g/' + g.slug + '/LICENSE', text: 'License text' }));
      files.appendChild(document.createTextNode(' \u00B7 '));
      files.appendChild(KA.el('a', { href: KA.root + 'g/' + g.slug + '/SOURCE.txt', text: 'Source note' }));
      row('Files', files);
      if (g.attribution) { row('Credit line', g.attribution); }
      if (g.verse_ref) {
        row('Verse', g.verse_ref + (g.verse_version ? ' (' + g.verse_version + ', public domain)' : ''));
        if (g.verse_version) { versions[g.verse_version] = 1; }
      }
      list.appendChild(KA.el('article', { 'class': 'credit', id: g.slug }, [KA.el('h3', { text: g.title }), dl]));
    });
    if (!d.games || !d.games.length) { list.textContent = 'No games yet.'; }
    var v = Object.keys(versions);
    // The page already says all verses are King James Version. Only if a game.json names another version, say so plainly.
    var other = v.filter(function (x) { return x !== 'KJV'; });
    if (other.length) {
      document.getElementById('verses').textContent = 'Verses are quoted from the King James Version (KJV) and: ' + other.join(', ') + '. Each game lists its verse version above.';
    }
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) { t.scrollIntoView(); } }
  }).catch(function () { list.textContent = 'Could not load the credits list.'; });
})();
