// Initialise the board after the game and its drawing library have loaded.
boardCanvas = d3.select("#checkersBoard");
initializeCheckersBoardInput(boardCanvas);

var checkersActions = {
  newGame: function () { startGame(boardCanvas); },
  demo: function () { startGame(boardCanvas, true); },
  about: function () { document.getElementById("about").showModal(); },
  replay: function () { replayAll(boardCanvas); },
  undo: function () { undo(1); },
  endDemo: endDemo,
  resumeReplay: resumeAfterReplay,
  stopDemo: stopDemo,
  resumeDemo: resumeDemo,
  pauseReplay: toggleReplayPause,
  closeReplay: closeReplay
};
document.querySelectorAll("[data-checkers-action]").forEach(function (button) {
  button.addEventListener("click", function () {
    checkersActions[button.dataset.checkersAction]();
  });
});

if (window.ResizeObserver) {
  var boardResizeFrame;
  new ResizeObserver(function () {
    cancelAnimationFrame(boardResizeFrame);
    boardResizeFrame = requestAnimationFrame(function () {
      if (typeof document.body.onresize === "function") { document.body.onresize(); }
    });
  }).observe(document.getElementById("mainboard"));
}

if (!restoreCurrentGame(boardCanvas)) {
  window.addEventListener("CheckersSplashFinished", function () {
    if (typeof window.setGameMenuOpen === "function") { window.setGameMenuOpen(true); }
  }, { once: true });
}

// Dispatch startup after the game has registered its splash listener.
(function () {
  var splash = document.getElementById("splash");
  var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (!native && splash) { splash.hidden = true; }
  window.setTimeout(function () {
    if (splash) { splash.remove(); }
    window.dispatchEvent(new Event("CheckersSplashFinished"));
  }, native ? 1500 : 0);
})();
