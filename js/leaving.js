(function () {
  'use strict';
  var KA = window.KA;
  var msg = document.getElementById('msg');
  var urlEl = document.getElementById('url');
  var note = document.getElementById('note');
  var go = document.getElementById('go');
  // Allowlist (narrowed 2026-10-28): our own host, plus ONLY the five source repos linked on the Credits page.
  // Compared after URL parsing: https only, no userinfo, no port, exact hostname, and the path must be the
  // repo itself or something below it (segment boundary, so ".../Simon-Says-evil" does not match).
  var ALLOWED_HOSTS = ['games.kadlec.tech'];
  var ALLOWED_REPOS = [
    '/GgauravJ05/Simon-Says',
    '/bryanbraun/connect-four',
    '/christopherscott/whackamole',
    '/gabrielecirulli/2048',
    '/jakesgordon/javascript-tetris'
  ];
  function allowedUrl(u) {
    if (!u || u.protocol !== 'https:' || u.username || u.password || u.port) { return false; }
    var host = u.hostname.toLowerCase();
    if (ALLOWED_HOSTS.indexOf(host) !== -1) { return true; }
    if (host !== 'github.com') { return false; }
    var path = u.pathname;
    if (/%(2e|2f|5c|00)/i.test(path)) { return false; } // encoded dot / slash / backslash / NUL: never needed for our links
    for (var i = 0; i < ALLOWED_REPOS.length; i++) {
      var r = ALLOWED_REPOS[i];
      if (path === r || path.indexOf(r + '/') === 0) { return true; }
    }
    return false;
  }
  var raw = KA.params().get('to') || '';
  var u = null;
  try { u = new URL(raw); } catch (e) { u = null; }
  var ok = allowedUrl(u);
  if (!ok) {
    msg.textContent = 'Sorry, that link is not allowed or is missing, so we did not open it.';
    return;
  }
  msg.textContent = 'You are about to visit ' + u.hostname + '. This link goes to:';
  urlEl.textContent = u.href; urlEl.hidden = false; note.hidden = false;
  go.setAttribute('href', u.href); go.hidden = false;
})();
