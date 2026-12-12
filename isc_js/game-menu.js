/* Shared game menu (hamburger + overlay).
   Markup: #navhamburger (button), #navoverlay > #navmenu.
   Public API kept for existing pages: setGameMenuOpen(bool), menutoggle(), menushow().
   Add data-action to any menu item that should close the menu when used. */
(function () {
  "use strict";

  const overlay = document.getElementById("navoverlay");
  const menu = document.getElementById("navmenu");
  const toggle = document.getElementById("navhamburger");

  if (!overlay || !menu || !toggle) {
    return;
  }

  const header = document.getElementById("top_bar") || toggle.parentElement;
  let isOpen = false;
  let inerted = [];

  // Everything beside the header and overlay is made inert while the menu is open,
  // so keyboard and screen-reader users can't wander into the page behind it.
  function inertBackground() {
    inerted = Array.from(overlay.parentElement.children).filter(function (el) {
      return (
        el !== overlay &&
        el !== header &&
        el.tagName !== "SCRIPT" &&
        !el.hasAttribute("inert")
      );
    });
    inerted.forEach(function (el) { el.setAttribute("inert", ""); });
  }

  function restoreBackground() {
    inerted.forEach(function (el) { el.removeAttribute("inert"); });
    inerted = [];
  }

  function firstFocusable() {
    return menu.querySelector(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
  }

  function setGameMenuOpen(open, options) {
    open = Boolean(open);
    const manageFocus = !options || options.focus !== false;
    const focusWasInMenu = menu.contains(document.activeElement);

    overlay.style.display = open ? "block" : "none";
    menu.style.display = open ? "block" : "none";
    overlay.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.classList.toggle("change", open);

    if (open === isOpen) {
      return;
    }
    isOpen = open;

    if (open) {
      inertBackground();
      const first = firstFocusable();
      if (manageFocus && first) { first.focus(); }
    } else {
      restoreBackground();
      if (manageFocus && focusWasInMenu) { toggle.focus(); }
    }
  }

  window.setGameMenuOpen = setGameMenuOpen;
  window.menutoggle = function () { setGameMenuOpen(!isOpen); };
  window.menushow = function () { setGameMenuOpen(true); };

  toggle.addEventListener("click", window.menutoggle);

  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) {
      setGameMenuOpen(false);
    }
  });

  menu.addEventListener("click", function (event) {
    if (event.target.closest("[data-action], #about a")) {
      setGameMenuOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen) {
      setGameMenuOpen(false);
    }
  });

  // Start closed unless the markup says otherwise.
  setGameMenuOpen(toggle.getAttribute("aria-expanded") === "true", { focus: false });
})();
