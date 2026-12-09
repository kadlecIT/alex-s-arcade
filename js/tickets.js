/*
 * Kadlec Arcade score tickets (fun points only). Feature flag: off by default.
 * - Loaded by common.js ONLY when config.json has tickets_enabled === true.
 * - Tickets are fixed by score tiers (never random), have no cash value, cannot be bought or traded.
 * - Stored in this browser only (localStorage key ka_tickets_v1). No network calls except our own JSON files.
 * - The core (KT.core) is plain logic so it can be unit-tested in node: tests/tickets.test.js
 * License: MIT (c) Kadlec IT Services
 */
(function (root, factory) {
  'use strict';
  var core = factory();
  if (typeof module === 'object' && module.exports) { module.exports = core; }
  else { root.KT = core; if (root.document) { core.boot(root); } }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KEY = 'ka_tickets_v1';
  var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
  var MAX_SCORE = 1000000000;
  var MAX_BALANCE = 99999;
  var MAX_HISTORY = 30;
  var BANNED = /\b(win|wins|won|winner|bet|bets|betting|jackpot|odds|lucky|gamble|gambling|chance|random|spin|cash|buy|purchase)\b/i;

  function clampInt(n, lo, hi, dflt) {
    n = Number(n);
    if (!isFinite(n)) { return dflt; }
    n = Math.floor(n);
    return n < lo ? lo : (n > hi ? hi : n);
  }
  function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function dict() { return Object.create(null); } // no prototype, so slugs like "constructor" are plain keys

  /* ---------- rules ---------- */
  function parseRules(json) {
    var out = { daily_cap_total: 60, defaults: { per_play_cap: 5, per_game_daily_cap: 20, min_seconds: 10 }, games: dict(), notes: [] };
    if (!isObj(json)) { return out; }
    out.daily_cap_total = clampInt(json.daily_cap_total, 0, 1000, out.daily_cap_total);
    var d = isObj(json.defaults) ? json.defaults : {};
    out.defaults.per_play_cap = clampInt(d.per_play_cap, 0, 100, out.defaults.per_play_cap);
    out.defaults.per_game_daily_cap = clampInt(d.per_game_daily_cap, 0, 1000, out.defaults.per_game_daily_cap);
    out.defaults.min_seconds = clampInt(d.min_seconds, 0, 600, out.defaults.min_seconds);
    var g = isObj(json.games) ? json.games : dict();
    Object.keys(g).forEach(function (slug) {
      if (!SLUG_RE.test(slug) || !hasOwn(g, slug) || !isObj(g[slug])) { out.notes.push('skipped bad slug ' + slug); return; }
      var r = g[slug];
      var tiers = [];
      (Array.isArray(r.tiers) ? r.tiers : []).forEach(function (t) {
        if (!isObj(t)) { return; }
        var m = Number(t.min_score), k = Number(t.tickets);
        if (!isFinite(m) || !isFinite(k) || m < 0 || m > MAX_SCORE || k < 1) { return; }
        tiers.push({ min_score: Math.floor(m), tickets: clampInt(k, 1, 100, 1) });
      });
      tiers.sort(function (a, b) { return a.min_score - b.min_score; });
      if (!tiers.length) { out.notes.push('no tiers for ' + slug); return; }
      out.games[slug] = {
        slug: slug,
        label: typeof r.label === 'string' && !BANNED.test(r.label) ? r.label.slice(0, 80) : slug,
        how: typeof r.how === 'string' && !BANNED.test(r.how) ? r.how.slice(0, 200) : '',
        tiers: tiers,
        per_play_cap: clampInt(r.per_play_cap, 0, 100, out.defaults.per_play_cap),
        per_game_daily_cap: clampInt(r.per_game_daily_cap, 0, 1000, out.defaults.per_game_daily_cap),
        min_seconds: clampInt(r.min_seconds, 0, 600, out.defaults.min_seconds)
      };
    });
    return out;
  }

  function ticketsForScore(rule, score) {
    var t = 0;
    for (var i = 0; i < rule.tiers.length; i++) { if (score >= rule.tiers[i].min_score) { t = rule.tiers[i].tickets; } }
    return t;
  }

  /* ---------- storage ---------- */
  function memoryStorage() {
    var m = {};
    return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } };
  }
  function dayKey(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function sanitizeState(raw, today) {
    var s = { balance: 0, lifetime: 0, day: today, dayTotal: 0, dayGames: dict(), history: [], lastAwardAt: 0 };
    if (!isObj(raw)) { return s; }
    s.balance = clampInt(raw.balance, 0, MAX_BALANCE, 0);
    s.lifetime = clampInt(raw.lifetime, 0, 10000000, 0);
    s.lastAwardAt = clampInt(raw.lastAwardAt, 0, 8.64e15, 0);
    if (raw.day === today) {
      s.dayTotal = clampInt(raw.dayTotal, 0, 100000, 0);
      if (isObj(raw.dayGames)) {
        Object.keys(raw.dayGames).forEach(function (k) { if (SLUG_RE.test(k) && hasOwn(raw.dayGames, k)) { s.dayGames[k] = clampInt(raw.dayGames[k], 0, 100000, 0); } });
      }
    }
    if (Array.isArray(raw.history)) {
      raw.history.slice(-MAX_HISTORY).forEach(function (h) {
        if (isObj(h) && SLUG_RE.test(String(h.slug)) && isFinite(Number(h.n)) && isFinite(Number(h.t))) {
          s.history.push({ slug: String(h.slug), n: clampInt(h.n, 0, 100, 0), t: clampInt(h.t, 0, 8.64e15, 0) });
        }
      });
    }
    return s;
  }

  /* ---------- engine ---------- */
  function create(opts) {
    opts = opts || {};
    var enabled = opts.enabled === true;
    var rules = parseRules(opts.rules);
    var storage = opts.storage || memoryStorage();
    var now = opts.now || function () { return new Date(); };
    var state;

    function load() {
      var raw = null;
      try { raw = JSON.parse(storage.getItem(KEY)); } catch (e) { raw = null; }
      state = sanitizeState(raw, dayKey(now()));
    }
    function save() { try { storage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* local only */ } }
    load();

    function res(awarded, reason, extra) {
      var r = { awarded: awarded, reason: reason, balance: state.balance };
      if (extra) { Object.keys(extra).forEach(function (k) { r[k] = extra[k]; }); }
      return r;
    }

    // earn(slug, score, playSeconds): returns {awarded, reason, balance, ...}. Never throws.
    function earn(slug, score, playSeconds) {
      if (!enabled) { return res(0, 'disabled'); }
      load(); // pick up day rollover and other tabs
      if (typeof slug !== 'string' || !SLUG_RE.test(slug)) { return res(0, 'bad-slug'); }
      if (!hasOwn(rules.games, slug)) { return res(0, 'no-rule'); }
      var rule = rules.games[slug];
      if (typeof score !== 'number' || !isFinite(score) || score < 0 || score > MAX_SCORE) { return res(0, 'bad-score'); }
      score = Math.floor(score);
      var secs = Number(playSeconds);
      if (!isFinite(secs)) { secs = 0; }
      if (secs < rule.min_seconds) { return res(0, 'too-quick'); }
      var t = ticketsForScore(rule, score);
      if (t < 1) { return res(0, 'below-min'); }
      t = Math.min(t, rule.per_play_cap);
      var gameLeft = Math.max(0, rule.per_game_daily_cap - (hasOwn(state.dayGames, slug) ? state.dayGames[slug] : 0));
      var totalLeft = Math.max(0, rules.daily_cap_total - state.dayTotal);
      if (gameLeft < 1) { return res(0, 'capped-game'); }
      if (totalLeft < 1) { return res(0, 'capped-total'); }
      t = Math.min(t, gameLeft, totalLeft);
      if (state.balance + t > MAX_BALANCE) { t = Math.max(0, MAX_BALANCE - state.balance); }
      if (t < 1) { return res(0, 'capped-total'); }
      state.balance += t;
      state.lifetime += t;
      state.dayTotal += t;
      state.dayGames[slug] = (hasOwn(state.dayGames, slug) ? state.dayGames[slug] : 0) + t;
      state.lastAwardAt = now().getTime();
      state.history.push({ slug: slug, n: t, t: state.lastAwardAt });
      if (state.history.length > MAX_HISTORY) { state.history = state.history.slice(-MAX_HISTORY); }
      save();
      return res(t, 'ok');
    }

    return {
      enabled: function () { return enabled; },
      rules: function () { return rules; },
      earn: earn,
      balance: function () { load(); return state.balance; },
      lifetime: function () { load(); return state.lifetime; },
      history: function () { load(); return state.history.slice(); },
      todayTotal: function () { load(); return state.dayTotal; },
      todayLeft: function () { load(); return Math.max(0, rules.daily_cap_total - state.dayTotal); },
      gameToday: function (slug) { load(); return (typeof slug === 'string' && hasOwn(state.dayGames, slug)) ? state.dayGames[slug] : 0; },
      ticketsFor: function (slug, score) { var r = (typeof slug === 'string' && hasOwn(rules.games, slug)) ? rules.games[slug] : null; return r ? ticketsForScore(r, Math.floor(Number(score) || 0)) : 0; },
      reset: function () { state = sanitizeState(null, dayKey(now())); save(); }
    };
  }

  /* ---------- browser glue (only runs on the site, only when tickets are on) ---------- */
  function boot(win) {
    var doc = win.document;
    if (!doc.body) { return; }
    var rootPath = doc.body.getAttribute('data-root') || '';
    var page = doc.body.getAttribute('data-page') || '';

    function getJSON(path) {
      return win.fetch(rootPath + path, { cache: 'no-cache' }).then(function (r) { if (!r.ok) { throw new Error(path); } return r.json(); });
    }
    function flag() {
      if (win.KA && typeof win.KA.ticketsEnabled === 'boolean') { return Promise.resolve(win.KA.ticketsEnabled); }
      return getJSON('config.json').then(function (c) { return !!(c && c.tickets_enabled === true); }, function () { return false; });
    }
    function store() { try { var s = win.localStorage; s.getItem(KEY); return s; } catch (e) { return null; } }
    function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }

    flag().then(function (on) {
      if (!on) { return; }
      return getJSON('data/tickets.json').catch(function () { return {}; }).then(function (rules) { run(rules); });
    });

    // Asset cache-bust token, stamped from VERSION by scripts/release.sh. Do not edit by hand.
    // Used when this file loads CSS; falls back to KA.assetUrl when common.js has already set it.
    var AA_ASSET_VERSION = '0.1.3'; // stamped-by-release.sh
    function assetUrl(url) {
      if (win.KA && typeof win.KA.assetUrl === 'function') { return win.KA.assetUrl(url); }
      if (!url || /(?:\?|&)v=/.test(url)) { return url; }
      return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(AA_ASSET_VERSION);
    }

    function run(rulesJson) {
      var link = doc.createElement('link'); link.rel = 'stylesheet'; link.href = assetUrl(rootPath + 'css/tickets.css'); doc.head.appendChild(link);
      var link2 = doc.createElement('link'); link2.rel = 'stylesheet'; link2.href = assetUrl(rootPath + 'css/tickets-on.css'); doc.head.appendChild(link2); // counter look, only loaded when tickets are on
      var eng = create({ enabled: true, rules: rulesJson, storage: store() || undefined });
      win.KT.engine = eng;

      function paintCount() {
        var c = doc.getElementById('ticket-count');
        if (c) { c.textContent = String(eng.balance()); }
        var slot = doc.getElementById('ticket-slot');
        if (slot) { slot.removeAttribute('hidden'); if (slot.classList) { slot.classList.add('is-on'); } }
      }
      paintCount();
      win.addEventListener('storage', function (e) { if (e.key === KEY) { paintCount(); } });

      function earnAnim() {
        var slot = doc.getElementById('ticket-slot'); if (!slot || !slot.classList) { return; }
        slot.classList.remove('is-earning'); void slot.offsetWidth; slot.classList.add('is-earning');
        win.setTimeout(function () { slot.classList.remove('is-earning'); }, 1700);
      }
      var toastBox = null, toastTimer = null;
      function toast(msg, good) {
        if (!toastBox) {
          toastBox = el('div', 'kt-toast'); toastBox.id = 'ticket-toast';
          toastBox.setAttribute('role', 'status'); toastBox.setAttribute('aria-live', 'polite');
          doc.body.appendChild(toastBox);
        }
        toastBox.textContent = '';
        var ic = el('img', 'kt-ico'); ic.src = rootPath + 'img/ticket.svg'; ic.alt = ''; ic.width = 28; ic.height = 28;
        toastBox.appendChild(ic); toastBox.appendChild(doc.createTextNode(' ' + msg));
        toastBox.className = 'kt-toast show' + (good ? ' good' : '');
        if (toastTimer) { win.clearTimeout(toastTimer); }
        toastTimer = win.setTimeout(function () { toastBox.className = 'kt-toast' + (good ? ' good' : ''); }, 5000);
      }

      if (page === 'play') { playPage(); }

      function playPage() {
        var frame = doc.getElementById('frame');
        if (!frame) { return; }
        var slug = new win.URLSearchParams(win.location.search).get('g') || '';
        if (!SLUG_RE.test(slug) || !hasOwn(eng.rules().games, slug)) { return; }
        var startedAt = Date.now();
        frame.addEventListener('load', function () { startedAt = Date.now(); });
        var rule = eng.rules().games[slug];
        var hint = el('p', 'kt-hint', 'Tickets for this game: ' + rule.how);
        if (rule.how) { var lic = doc.getElementById('licline'); if (lic && lic.parentNode) { lic.parentNode.insertBefore(hint, lic); } }
        var lastOverAt = 0;
        win.addEventListener('message', function (ev) {
          if (ev.source !== frame.contentWindow) { return; }
          if (ev.origin !== 'null') { return; } // a sandboxed game frame always has origin "null"
          var d = ev.data;
          // 'kg-gameover' {slug,score} is the standard. 'ka-score' {game,score} (sent once at the end of a game by the
          // built-in Kadlec games) is accepted as game over too. 'kg-score' is progress only and never awards.
          if (!isObj(d)) { return; }
          var isOver = (d.type === 'kg-gameover' && d.slug === slug) || (d.type === 'ka-score' && d.game === slug);
          if (!isOver) { return; }
          var nowMs = Date.now(); if (nowMs - lastOverAt < 500) { return; } lastOverAt = nowMs; // rate limit
          var secs = (Date.now() - startedAt) / 1000;
          var r = eng.earn(slug, d.score, secs);
          startedAt = Date.now(); // a restart inside the game counts as a new play
          paintCount();
          if (r.awarded > 0) { earnAnim(); }
          if (r.awarded > 0) { toast('+' + r.awarded + (r.awarded === 1 ? ' ticket' : ' tickets') + '! Great playing. You now have ' + r.balance + '.', true); }
          else if (r.reason === 'capped-game') { toast('You have all the tickets this game gives today. Try another game or come back tomorrow!', false); }
          else if (r.reason === 'capped-total') { toast('That is all the tickets for today. See you tomorrow!', false); }
          else if (r.reason === 'below-min') { toast('Nice try! Reach a higher score to earn a ticket.', false); }
        });
      }
    }
  }

  return { KEY: KEY, SLUG_RE: SLUG_RE, parseRules: parseRules, ticketsForScore: ticketsForScore, create: create, sanitizeState: sanitizeState, dayKey: dayKey, boot: boot };
}));
