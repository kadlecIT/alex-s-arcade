/* Alex's Arcade: "Clear animal and grades" on the parents page.
 * Uses AALevelsCore.store.forget() after an in-page confirm. No network, no new art, no inline styles.
 * Adam can edit the wording on the parents page later; this file only wires the buttons. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); } else { root.AAClear = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function mount(root, store) {
    if (!root || !store || typeof root.querySelector !== 'function') { return null; }
    var ask = root.querySelector('[data-aa=clear]');
    var box = root.querySelector('[data-aa=clear-confirm]');
    var yes = root.querySelector('[data-aa=clear-yes]');
    var no = root.querySelector('[data-aa=clear-no]');
    var done = root.querySelector('[data-aa=clear-done]');
    if (!ask || !box || !yes || !no) { return null; }

    function showConfirm(on) {
      box.hidden = !on;
      ask.hidden = !!on;
      if (on && typeof yes.focus === 'function') { try { yes.focus(); } catch (e) { /* not in a document */ } }
    }

    ask.addEventListener('click', function () { showConfirm(true); });
    no.addEventListener('click', function () {
      showConfirm(false);
      if (typeof ask.focus === 'function') { try { ask.focus(); } catch (e) { /* not in a document */ } }
    });
    yes.addEventListener('click', function () {
      store.forget();
      showConfirm(false);
      ask.hidden = true;
      if (done) { done.hidden = false; }
    });
    return { showConfirm: showConfirm };
  }

  function start() {
    if (typeof document === 'undefined' || !rootStore()) { return; }
    mount(document.getElementById('aa-clear-panel') || document, rootStore());
  }
  function rootStore() {
    var C = (typeof window !== 'undefined' && window.AALevelsCore) || (typeof self !== 'undefined' && self.AALevelsCore);
    if (!C || !C.createStore) { return null; }
    try { return C.createStore(window.localStorage); } catch (e) { return C.createStore(null); }
  }

  if (typeof document !== 'undefined' && typeof module !== 'object') {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
  }

  return { mount: mount };
}));
