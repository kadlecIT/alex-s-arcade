/*
 * kg.js - Kadlec Arcade game helper (MIT, (c) Kadlec IT Services). Same file in every game folder.
 * - Reads ?skin=<id> from the URL (games run in a sandboxed iframe: no parent localStorage, no fetch of own files).
 * - Loads skins/<id>/skin.css and skins/<id>/skin.js (script/link tags only), then runs KG.ready() callbacks.
 * - KG.score(n) / KG.gameover(n): postMessage to the play page for the (optional, off-by-default) ticket system.
 * - KG.store: localStorage when the sandbox allows it, otherwise memory only.
 * Usage: <script src="kg.js" data-slug="memory-match" data-default="bible"></script>
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var SLUG = (me && me.getAttribute('data-slug')) || '';
  var DEFAULT = (me && me.getAttribute('data-default')) || '';
  var ID_RE = /^[a-z0-9-]{1,32}$/;
  var KG = window.KG = { slug: SLUG, skin: '', def: {}, store: null };
  // Asset cache-bust token, stamped from VERSION by scripts/release.sh. Do not edit by hand.
  var AA_ASSET_VERSION = '0.1.3'; // stamped-by-release.sh
  function assetUrl(url) {
    if (!url || /(?:\?|&)v=/.test(url)) { return url; }
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(AA_ASSET_VERSION);
  }

  /* ---- skin selection ---- */
  var q = '';
  try { q = new URLSearchParams(window.location.search).get('skin') || ''; } catch (e) { q = ''; }
  var skin = ID_RE.test(q) ? q : DEFAULT;
  KG.skin = skin;
  var ready = [], isReady = false;
  KG.ready = function (fn) { if (isReady) { window.setTimeout(fn, 0); } else { ready.push(fn); } };
  KG.defineSkin = function (d) { KG.def = d || {}; };
  KG.t = function (key, fallback) { var s = KG.def.strings || {}; return Object.prototype.hasOwnProperty.call(s, key) ? s[key] : (fallback === undefined ? key : fallback); };
  KG.sprite = function (key) { var s = KG.def.sprites || {}; return Object.prototype.hasOwnProperty.call(s, key) ? s[key] : ''; };
  function done() { if (isReady) { return; } isReady = true; document.documentElement.setAttribute('data-skin', KG.skin); ready.forEach(function (f) { try { f(); } catch (e) { if (window.console) { console.error(e); } } }); ready = []; }

  function loadSkin(id, fallbackId) {
    if (!id) { done(); return; }
    KG.skin = id;
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = assetUrl('skins/' + id + '/skin.css');
    document.head.appendChild(css);
    var js = document.createElement('script'); js.src = assetUrl('skins/' + id + '/skin.js');
    js.onload = done;
    js.onerror = function () { if (fallbackId && fallbackId !== id) { loadSkin(fallbackId, ''); } else { done(); } };
    document.head.appendChild(js);
  }
  loadSkin(skin, DEFAULT);

  /* ---- storage that never throws ---- */
  var mem = {};
  KG.store = {
    get: function (k) { try { var v = window.localStorage.getItem('kg:' + SLUG + ':' + k); return v === null ? (mem[k] === undefined ? null : mem[k]) : v; } catch (e) { return mem[k] === undefined ? null : mem[k]; } },
    set: function (k, v) { mem[k] = String(v); try { window.localStorage.setItem('kg:' + SLUG + ':' + k, String(v)); } catch (e) { /* sandboxed: memory only */ } }
  };

  /* ---- score events to the play page ---- */
  var lastScoreAt = 0;
  function send(type, score) {
    score = Number(score);
    if (!isFinite(score) || score < 0) { score = 0; }
    score = Math.floor(Math.min(score, 1e9));
    if (!SLUG || window.parent === window) { return; }
    try { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } catch (e) { /* ignore */ }
  }
  KG.score = function (n) { var t = Date.now(); if (t - lastScoreAt < 250) { return; } lastScoreAt = t; send('kg-score', n); };
  KG.gameover = function (n) { send('kg-gameover', n); };

  /* ---- helper: element by id, tiny ---- */
  KG.$ = function (id) { return document.getElementById(id); };
}());
