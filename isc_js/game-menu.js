(function () {
  const overlay = document.getElementById("navoverlay");
  const menu = document.getElementById("navmenu");
  const toggle = document.getElementById("navhamburger");

  if (!overlay || !menu || !toggle) {
    return;
  }

  function setGameMenuOpen(isOpen) {
    overlay.style.display = isOpen ? "block" : "none";
    menu.style.display = isOpen ? "block" : "none";
    overlay.setAttribute("aria-hidden", String(!isOpen));
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    toggle.classList.toggle("change", isOpen);
  }

  window.setGameMenuOpen = setGameMenuOpen;
  window.menutoggle = function () {
    setGameMenuOpen(overlay.style.display === "none");
  };
  window.menushow = function () {
    setGameMenuOpen(true);
  };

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
    event.stopPropagation();
  });

  setGameMenuOpen(
    overlay.style.display !== "none" && menu.style.display !== "none",
  );
})();
