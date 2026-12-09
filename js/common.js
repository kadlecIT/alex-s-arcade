/* Alex's Arcade (formerly Kadlec Arcade) shared code. No network calls except our own JSON files. */
(function () {
  'use strict';
  var root = document.body.getAttribute('data-root') || '';
  var KA = window.KA = { root: root };
  // Asset cache-bust token, stamped from VERSION by scripts/release.sh. Do not edit by hand.
  var AA_ASSET_VERSION = '0.1.3'; // stamped-by-release.sh
  KA.assetVersion = AA_ASSET_VERSION;
  // Append ?v=<version> so a new release is fetched instead of a cached CSS or JS file.
  KA.assetUrl = function (url) {
    if (!url) { return url; }
    if (/(?:\?|&)v=/.test(url)) { return url; }
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(AA_ASSET_VERSION);
  };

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


  // ---- Player animal and grade (Alex's Arcade). Saved ONLY in this browser's localStorage. ----
  // v1.1 asked for a first name here. That box is gone: the player picks one of 10 Noah's Ark animals (aa_animal, one global icon) and a grade for
  // each graded game (aa_grade:<slug>) on the play page (js/aa-levels.js). Never sent anywhere: no fetch, no cookie, no URL query.
  // Games get the grade only in the #hash of the game frame address, which browsers do not send to the server.
  var ANIMAL_IDS = ['lion', 'elephant', 'giraffe', 'zebra', 'sheep', 'bear', 'monkey', 'rabbit', 'turtle', 'dove'];
  var GRADE_IDS = ['PK', 'K', '1', '2', '3', '4', '5', '6', '7', '8'];
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  // Old v1.1 values are dropped on sight: the typed first name is never read, shown or kept, and the old "asked" flag is not used any more.
  lsDel('aa_name'); lsDel('aa_asked');
  KA.player = {
    animal: function () { var v = String(lsGet('aa_animal') || ''); return ANIMAL_IDS.indexOf(v) >= 0 ? v : ''; },
    // The grade saved for one game (home page cards use it for title_by_grade). '' when the player has not picked one there.
    gradeFor: function (slug) { var v = String(lsGet('aa_grade:' + String(slug || '')) || '').toUpperCase(); return /^[a-z0-9-]{1,32}$/.test(String(slug || '')) && GRADE_IDS.indexOf(v) >= 0 ? v : ''; }
  };

  // Ticket counter slot: hidden unless config.json says tickets are on.
  KA.config = KA.getJSON('config.json').catch(function () { return { tickets_enabled: false }; }).then(function (c) {
    KA.ticketsEnabled = !!(c && c.tickets_enabled === true);
    var slot = document.getElementById('ticket-slot');
    if (slot && KA.ticketsEnabled) {
      slot.removeAttribute('hidden'); slot.classList.add('is-on');
      var s = document.createElement('script'); s.src = KA.assetUrl(root + 'js/tickets.js'); s.defer = true; document.body.appendChild(s);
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
