/* Alex's Arcade (formerly Kadlec Arcade) shared code. No network calls except our own JSON files. */
(function () {
  'use strict';
  var root = document.body.getAttribute('data-root') || '';
  var KA = window.KA = { root: root };

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* local only; ignore */ } }

  KA.getSkin = function () { var s = lsGet('ka_skin'); return s === 'classic' ? 'classic' : 'bible'; };
  KA.setSkin = function (s) {
    lsSet('ka_skin', s === 'classic' ? 'classic' : 'bible');
    document.dispatchEvent(new CustomEvent('ka-skin'));
  };
  // Which skin to use for a game, given the visitor's preference.
  KA.skinFor = function (g) {
    var skins = g.skins || [];
    var pref = KA.getSkin();
    if (skins.indexOf(pref) >= 0) { return pref; }
    if (g.default_skin) { return g.default_skin; }
    return skins.length ? skins[0] : '';
  };
  KA.hasBible = function (g) { return (g.skins || []).indexOf('bible') >= 0; };
  KA.getJSON = function (path) {
    return fetch(root + path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) { throw new Error(path + ' ' + r.status); }
      return r.json();
    });
  };
  KA.el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') { e.textContent = attrs[k]; } else { e.setAttribute(k, attrs[k]); }
    });
    (kids || []).forEach(function (c) { if (c) { e.appendChild(c); } });
    return e;
  };
  KA.leavingHref = function (url) { return root + 'leaving/?to=' + encodeURIComponent(url); };
  KA.isHttp = function (u) { return /^https?:\/\//i.test(u || ''); };
  KA.params = function () { return new URLSearchParams(window.location.search); };

  // The header and footer are plain HTML in every page (written by tools/build_shell.py), so navigation works
  // without JavaScript. Here we only wire up the Bible/Classic skin toggle (setting saved in localStorage).
  var tog = document.querySelector('.skin-toggle');
  function sync() {
    var cur = KA.getSkin();
    if (!tog) { return; }
    Array.prototype.forEach.call(tog.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-skin') === cur ? 'true' : 'false');
    });
  }
  if (tog) {
    tog.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (b) { KA.setSkin(b.getAttribute('data-skin')); }
    });
    document.addEventListener('ka-skin', sync);
    sync();
  }
  // Skip link: move focus to <main> too, so the next Tab starts inside the page content.
  var skip = document.querySelector('.skip-link');
  var main = document.getElementById('main');
  if (skip && main) {
    skip.addEventListener('click', function () { setTimeout(function () { main.focus({ preventScroll: false }); }, 0); });
  }


  // ---- Player name and grade (Alex's Arcade). Saved ONLY in this browser's localStorage. ----
  // Never sent anywhere: no fetch, no cookie, no URL query. Games get the grade only in the #hash of the
  // game frame address, which browsers do not send to the server.
  var GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8'];
  function cleanName(v) {
    v = String(v || '').replace(/[^A-Za-z0-9\u00C0-\u024F '\-.]/g, '').replace(/\s+/g, ' ').trim();
    return v.slice(0, 20);
  }
  function cleanGrade(v) { v = String(v || '').toUpperCase(); return GRADES.indexOf(v) >= 0 ? v : ''; }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  KA.player = {
    name: function () { return cleanName(lsGet('aa_name')); },
    grade: function () { return cleanGrade(lsGet('aa_grade')); },
    asked: function () { return !!lsGet('aa_asked'); },
    // Name to show: the saved name, or "Player" once they chose "Not now" (or saved without a name).
    display: function () { return KA.player.name() || (KA.player.asked() ? 'Player' : ''); },
    gradeLabel: function (g) { g = g || KA.player.grade(); return g === 'K' ? 'Kindergarten' : (g ? 'Grade ' + g : ''); }
  };
  var NOTE = "We don't store any of your info. Your name stays only on this device.";
  var dlg = null, pbtn = null, onDone = null;
  function refreshBtn() {
    if (!pbtn) { return; }
    var n = KA.player.display();
    pbtn.textContent = n ? 'Hi, ' + n + '!' : 'Who\u2019s playing?';
    pbtn.setAttribute('aria-label', (n ? 'Hi, ' + n + '. ' : '') + 'Change your name or grade');
  }
  function buildDialog() {
    dlg = KA.el('dialog', { 'class': 'player-dlg', id: 'player-dlg', 'aria-labelledby': 'player-dlg-title' });
    var f = KA.el('form', { method: 'dialog', 'class': 'player-form' });
    f.appendChild(KA.el('h2', { id: 'player-dlg-title', text: 'Who\u2019s playing?' }));
    f.appendChild(KA.el('label', { 'for': 'player-name', text: 'Your first name' }));
    f.appendChild(KA.el('input', { id: 'player-name', type: 'text', maxlength: '20', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' }));
    f.appendChild(KA.el('label', { 'for': 'player-grade', text: 'Your grade (for the math games)' }));
    var sel = KA.el('select', { id: 'player-grade' });
    sel.appendChild(KA.el('option', { value: '', text: 'Pick a grade' }));
    GRADES.forEach(function (g) { sel.appendChild(KA.el('option', { value: g, text: g === 'K' ? 'Kindergarten' : 'Grade ' + g })); });
    f.appendChild(sel);
    f.appendChild(KA.el('p', { 'class': 'player-err', id: 'player-err', role: 'alert', hidden: '' }));
    f.appendChild(KA.el('p', { 'class': 'player-note', text: NOTE }));
    var row = KA.el('div', { 'class': 'btn-row' });
    row.appendChild(KA.el('button', { type: 'submit', 'class': 'btn btn-sm', value: 'save', id: 'player-save', text: 'Save' }));
    row.appendChild(KA.el('button', { type: 'submit', 'class': 'btn-secondary btn-sm', value: 'skip', id: 'player-skip', text: 'Not now' }));
    row.appendChild(KA.el('button', { type: 'submit', 'class': 'btn-secondary btn-sm', value: 'forget', id: 'player-forget', text: 'Forget me' }));
    f.appendChild(row);
    dlg.appendChild(f);
    document.body.appendChild(dlg);
    f.addEventListener('submit', function (ev) {
      var act = ev.submitter ? ev.submitter.value : 'save';
      var err = document.getElementById('player-err');
      if (act === 'save' && dlg.getAttribute('data-need-grade') === '1' && !cleanGrade(sel.value)) {
        ev.preventDefault(); err.textContent = 'Please pick your grade so the problems fit you.'; err.hidden = false; sel.focus(); return;
      }
      if (act === 'save') {
        var n = cleanName(document.getElementById('player-name').value), g = cleanGrade(sel.value);
        if (n) { lsSet('aa_name', n); } else { lsDel('aa_name'); }
        if (g) { lsSet('aa_grade', g); } else { lsDel('aa_grade'); }
      } else if (act === 'forget') { lsDel('aa_name'); lsDel('aa_grade'); }
      lsSet('aa_asked', '1');
    });
    dlg.addEventListener('cancel', function () { lsSet('aa_asked', '1'); });   // Esc = "Not now"
    dlg.addEventListener('close', function () {
      refreshBtn(); document.dispatchEvent(new CustomEvent('ka-player'));
      var cb = onDone; onDone = null; if (cb) { cb(); }
    });
  }
  // KA.openPlayer({ needGrade: true, then: fn }) shows the name and grade box.
  KA.openPlayer = function (opts) {
    opts = opts || {};
    if (!dlg) { buildDialog(); }
    if (dlg.open) { return; }
    onDone = opts.then || null;
    dlg.setAttribute('data-need-grade', opts.needGrade ? '1' : '0');
    document.getElementById('player-name').value = KA.player.name();
    document.getElementById('player-grade').value = KA.player.grade();
    document.getElementById('player-err').hidden = true;
    document.getElementById('player-forget').hidden = !(KA.player.name() || KA.player.grade());
    document.getElementById('player-skip').textContent = opts.needGrade ? 'Cancel' : 'Not now';
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    var first = opts.needGrade && KA.player.name() ? 'player-grade' : 'player-name';
    setTimeout(function () { document.getElementById(first).focus(); }, 0);
  };
  var hwrap = document.querySelector('.site-header .wrap');
  if (hwrap) {
    pbtn = KA.el('button', { type: 'button', 'class': 'player-btn', id: 'player-btn' });
    var navEl = hwrap.querySelector('nav');
    if (navEl && navEl.nextSibling) { hwrap.insertBefore(pbtn, navEl.nextSibling); } else { hwrap.appendChild(pbtn); }
    pbtn.addEventListener('click', function () { KA.openPlayer(); });
    refreshBtn();
  }
  // First visit: ask once. "Not now" also counts as asked (shown as "Player"); the header button can change it any time.
  if (!lsGet('aa_asked') && document.body.getAttribute('data-page') !== 'play' && document.body.getAttribute('data-page') !== 'leaving') {
    KA.openPlayer();
  }

  // Ticket counter slot: hidden unless config.json says tickets are on.
  KA.config = KA.getJSON('config.json').catch(function () { return { tickets_enabled: false }; }).then(function (c) {
    KA.ticketsEnabled = !!(c && c.tickets_enabled === true);
    var slot = document.getElementById('ticket-slot');
    if (slot && KA.ticketsEnabled) {
      slot.removeAttribute('hidden'); slot.classList.add('is-on');
      var s = document.createElement('script'); s.src = root + 'js/tickets.js'; s.defer = true; document.body.appendChild(s);
    }
    // Contact addresses live only in config.json: contact_email (site-wide) and schools_email.
    // <a data-contact> gets contact_email; <a data-contact="schools"> gets schools_email.
    var okMail = function (v) { return typeof v === 'string' && /^[^@\s]+@[^@\s]+$/.test(v) ? v : ''; };
    Array.prototype.forEach.call(document.querySelectorAll('a[data-contact]'), function (a) {
      var mail = okMail(c && (a.getAttribute('data-contact') === 'schools' ? c.schools_email : c.contact_email));
      if (mail) { a.href = 'mailto:' + mail; a.textContent = mail; } else { a.hidden = true; }
    });
    document.dispatchEvent(new CustomEvent('ka-config'));
    return c;
  });
})();
