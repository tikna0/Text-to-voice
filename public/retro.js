/* =====================================================================
   Voice Agent — retro 1980s desktop shell
   Page-level interactions that sit alongside the studio logic in app.js:
   menu highlighting, the Notes desktop, quick links and demo links.
   ===================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  /* ------------------------------------------------------------------
     Toast (uses the same element as the studio)
     ------------------------------------------------------------------ */
  var toastEl = $("#toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.classList.remove("is-error");
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------
     Placeholder / demo links
     ------------------------------------------------------------------ */
  $$("[data-demo-link]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      showToast(link.getAttribute("data-demo-message") || "This is a placeholder link.");
    });
  });

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  var yearEl = $("#year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------
     Hero button — jump to the script editor and focus it
     ------------------------------------------------------------------ */
  var heroStart = $("#heroStartBtn");
  if (heroStart) {
    heroStart.addEventListener("click", function () {
      var composer = $("#composerCard");
      var input = $("#scriptInput");
      if (composer) {
        composer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
      if (input) {
        window.setTimeout(function () {
          input.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 420);
      }
    });
  }

  /* ------------------------------------------------------------------
     Notes desktop — overlapping windows, click to bring to front
     ------------------------------------------------------------------ */
  var desk = $("#notesDesk");
  if (desk) {
    var windows = $$(".note-window", desk);
    var topZ = windows.length;

    function bringToFront(win) {
      if (!win || win.classList.contains("is-front")) return;
      windows.forEach(function (other) {
        other.classList.remove("is-front");
      });
      topZ += 1;
      win.style.zIndex = String(topZ);
      win.classList.add("is-front");
    }

    windows.forEach(function (win, index) {
      win.style.zIndex = String(index + 1);
      win.addEventListener("click", function () {
        bringToFront(win);
      });
      win.addEventListener("focus", function () {
        bringToFront(win);
      });
      win.addEventListener("keydown", function (event) {
        if (event.target !== win) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          bringToFront(win);
        }
      });
    });

    var initialFront = $(".note-window.is-front", desk);
    if (initialFront) {
      topZ = windows.length + 1;
      initialFront.style.zIndex = String(topZ);
    }
  }

  /* ------------------------------------------------------------------
     Notes buttons — open the studio notes dialog via the existing button
     ------------------------------------------------------------------ */
  $$("[data-open-info]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      var opener = $("#shortcutsBtn");
      if (opener) opener.click();
    });
  });

  /* ------------------------------------------------------------------
     Menu — highlight the section currently in view
     ------------------------------------------------------------------ */
  var menuLinks = $$(".menu-links a");
  var trackedSections = menuLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return null;
      var section = document.getElementById(id.slice(1));
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  function updateActiveLink() {
    if (!trackedSections.length) return;
    var menu = $(".menu-bar");
    var offset = (menu ? menu.offsetHeight : 0) + window.innerHeight * 0.32;
    var active = null;
    trackedSections.forEach(function (item) {
      if (item.section.getBoundingClientRect().top <= offset) {
        active = item.link;
      }
    });
    // Until the studio cards are reached, keep "Studio" lit.
    if (!active) active = trackedSections[0].link;
    menuLinks.forEach(function (link) {
      link.classList.toggle("is-active", link === active);
    });
  }

  var activeTick = false;
  window.addEventListener(
    "scroll",
    function () {
      if (activeTick) return;
      activeTick = true;
      window.requestAnimationFrame(function () {
        activeTick = false;
        updateActiveLink();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", updateActiveLink);
  updateActiveLink();

  /* ------------------------------------------------------------------
     Quick links — tiny press state for pointer feedback
     ------------------------------------------------------------------ */
  $$(".quick-link").forEach(function (link) {
    link.addEventListener("pointerdown", function () {
      link.classList.add("is-pressed");
    });
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(function (name) {
      link.addEventListener(name, function () {
        link.classList.remove("is-pressed");
      });
    });
  });
})();
