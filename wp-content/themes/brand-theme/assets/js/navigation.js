/* ==========================================================================
   navigation.js — Sticky header, mobile menu, Services dropdown

   Expected markup (built in Stage 4):
   <header class="site-header" data-header>
     <button class="nav-toggle" aria-controls="site-nav" aria-expanded="false">…</button>
     <nav id="site-nav" class="site-nav" data-nav aria-label="Main">
       <button class="nav-dropdown__toggle" aria-expanded="false"
               aria-controls="services-menu">Services</button>
       <ul id="services-menu" class="nav-dropdown__menu">…</ul>
     </nav>
   </header>
   ========================================================================== */

(function () {
  "use strict";

  const header = document.querySelector("[data-header]");
  if (!header) return;

  const DESKTOP = window.matchMedia("(min-width: 1024px)");

  /* ---------- Sticky header shadow on scroll ---------- */
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = header.querySelector(".nav-toggle");
  const nav = document.getElementById(toggle ? toggle.getAttribute("aria-controls") : "");

  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link (same-page anchors included)
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a") && !DESKTOP.matches) setMenu(false);
    });

    // Reset when resizing up to desktop
    DESKTOP.addEventListener("change", (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------- Dropdowns ---------- */
  const dropdownToggles = header.querySelectorAll(".nav-dropdown__toggle");

  const closeDropdowns = (except) => {
    dropdownToggles.forEach((btn) => {
      if (btn !== except) btn.setAttribute("aria-expanded", "false");
    });
  };

  dropdownToggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      closeDropdowns(btn);
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  // Click outside closes dropdowns (desktop)
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown")) closeDropdowns();
  });

  // Keyboard focus leaving a dropdown closes it
  header.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
    dropdown.addEventListener("focusout", (e) => {
      if (DESKTOP.matches && !dropdown.contains(e.relatedTarget)) closeDropdowns();
    });
  });

  /* ---------- Escape key ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    const openDropdown = header.querySelector('.nav-dropdown__toggle[aria-expanded="true"]');
    if (openDropdown) {
      closeDropdowns();
      openDropdown.focus();
      return;
    }

    if (toggle && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Mark current page link ---------- */
  const here = location.pathname.replace(/index\.html$/, "").replace(/\/$/, "") || "/";
  header.querySelectorAll(".site-nav__link[href], .nav-dropdown__link[href]").forEach((link) => {
    const path = new URL(link.href, location.href).pathname
      .replace(/index\.html$/, "")
      .replace(/\/$/, "") || "/";
    if (path === here) link.setAttribute("aria-current", "page");
  });
})();
