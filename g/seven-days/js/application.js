// Wait till the browser is ready to render the game (avoids glitches)
window.requestAnimationFrame(function () {
  new GameManager(4, KeyboardInputManager, HTMLActuator, LocalStorageManager);
});

// Kadlec Arcade: skin text (Seven Days / classic 2048).
KG.ready(function () {
  function set(id, key) { var el = document.getElementById(id); var t = KG.t(key, ''); if (el && t) { el.innerHTML = t; } }
  set('t-title', 'title'); set('t-intro', 'intro'); set('t-how', 'how'); set('t-credit', 'credit');
  set('t-restart', 'restart'); set('t-keep', 'keep'); set('t-retry', 'retry');
  document.title = KG.t('title', '2048');
});
