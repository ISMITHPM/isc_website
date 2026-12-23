/* Shared game menu (hamburger + overlay). */
(function () {
  "use strict";
  const overlay = document.getElementById("navoverlay");
  const menu = document.getElementById("navmenu");
  const toggle = document.getElementById("navhamburger");
  if (!overlay || !menu || !toggle) { return; }
  const header = document.getElementById("top_bar") || toggle.parentElement;
  // The native app has no website navigation destination for the logo.
  const logo = document.getElementById("navlogo");
  if (logo && window.NativeApp) {
    logo.removeAttribute("href");
    logo.removeAttribute("aria-label");
  }
  let isOpen = false;
  let inerted = [];
  function inertBackground() {
    inerted = Array.from(overlay.parentElement.children).filter(function (el) {
      return el !== overlay && el !== header && el.tagName !== "SCRIPT" && !el.matches("dialog") && !el.hasAttribute("inert");
    });
    inerted.forEach(function (el) { el.setAttribute("inert", ""); });
  }
  function restoreBackground() {
    inerted.forEach(function (el) { el.removeAttribute("inert"); });
    inerted = [];
  }
  function firstFocusable() {
    return menu.querySelector('button:not([disabled]):not([hidden]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])');
  }
  function setGameMenuOpen(open, options) {
    open = Boolean(open);
    const manageFocus = !options || options.focus !== false;
    const focusWasInMenu = menu.contains(document.activeElement);
    overlay.style.display = open ? "block" : "none";
    menu.style.display = open ? "flex" : "none";
    overlay.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.classList.toggle("change", open);
    if (open === isOpen) { return; }
    isOpen = open;
    if (open) {
      inertBackground();
      const first = firstFocusable();
      if (manageFocus && first) { first.focus(); }
    } else {
      restoreBackground();
      if (manageFocus && focusWasInMenu) { toggle.focus(); }
      else if (!manageFocus && focusWasInMenu && document.activeElement) { document.activeElement.blur(); }
    }
  }
  window.setGameMenuOpen = setGameMenuOpen;
  window.menutoggle = function () { setGameMenuOpen(!isOpen); };
  window.menushow = function () { setGameMenuOpen(true); };
  toggle.addEventListener("click", window.menutoggle);
  const exitButton = menu.querySelector("#menu-exit-app");
  const closeButton = menu.querySelector("#menu-close-app");
  if (closeButton && exitButton) {
    closeButton.addEventListener("click", function () { exitButton.click(); });
  }
  if (exitButton) {
    exitButton.hidden = false;
    exitButton.addEventListener("click", function () {
      const nativeApp = window.NativeApp;
      if (nativeApp && typeof nativeApp.exitApp === "function") {
        if (window.confirm("Exit this app?")) {
          setGameMenuOpen(false);
          nativeApp.exitApp();
        }
      } else {
        if (window.confirm("Leave the game and return to My Showcase?")) { window.location.href = "../../my-showcase.html"; }
      }
    });
  }
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) { setGameMenuOpen(false); }
  });
  menu.addEventListener("click", function (event) {
    if (event.target.closest('[data-action]:not([data-action="about"]), #about a')) {
      setGameMenuOpen(false);
    }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen) { setGameMenuOpen(false); }
  });
  setGameMenuOpen(toggle.getAttribute("aria-expanded") === "true", { focus: false });
})();
