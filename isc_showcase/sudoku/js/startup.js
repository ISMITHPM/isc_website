// Dispatch startup after the game has registered its splash listener.
(function () {
  var splash = document.getElementById("splash");
  var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (!native && splash) { splash.hidden = true; }
  window.setTimeout(function () {
    if (splash) { splash.remove(); }
    window.dispatchEvent(new Event("sudokuSplashFinished"));
  }, native ? 1500 : 0);
})();
