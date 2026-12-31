/* ==========================================================================
   interactions.js — Scroll reveal + back-to-top
   Smooth anchor scrolling is handled by CSS (scroll-behavior) and is
   disabled automatically for users who prefer reduced motion.
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal: add data-reveal to any element ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");

  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Back to top: <a href="#top" class="back-to-top" data-back-to-top> ---------- */
  const backToTop = document.querySelector("[data-back-to-top]");

  if (backToTop) {
    const update = () =>
      backToTop.classList.toggle("is-visible", window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }
})();

/* Hero lens: each blade takes a turn; the ring and centre word follow.
   Pointing at or focusing a blade selects it and stops the turns. They also
   stop off screen, and never start when the visitor prefers reduced motion. */
(function () {
  "use strict";

  const lens = document.querySelector("[data-lens]");
  if (!lens) return;

  const blades = Array.from(lens.querySelectorAll(".lens__blade")); // web, seo, marketing, shop
  const clockwise = [blades[1], blades[3], blades[2], blades[0]]; // the ring starts at the top
  const word = lens.querySelector("[data-lens-word]");
  const TURN_MS = 2600;
  let turn = 3; // whole number that only grows, so the ring always moves forward
  let visible = true;
  let held = false;

  const show = (index) => {
    turn += (index - (turn % 4) + 4) % 4;
    const active = clockwise[index];
    blades.forEach((blade) => blade.classList.toggle("is-active", blade === active));
    lens.style.setProperty("--turn", turn);
    if (word.textContent === active.dataset.word) return;
    word.textContent = active.dataset.word;
    word.classList.remove("is-new");
    word.getBoundingClientRect(); // restart the animation
    word.classList.add("is-new");
  };
  show(3);

  clockwise.forEach((blade, index) => {
    blade.addEventListener("pointerenter", () => { held = true; show(index); });
    blade.addEventListener("focus", () => { held = true; show(index); });
    blade.addEventListener("blur", () => { held = false; });
  });
  lens.addEventListener("pointerleave", () => { held = false; });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
    }).observe(lens);
  }
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const hero = lens.closest(".hero");
    const shift = (x, y) => {
      lens.style.setProperty("--px", x.toFixed(2));
      lens.style.setProperty("--py", y.toFixed(2));
    };
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      shift(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
    });
    hero.addEventListener("pointerleave", () => shift(0, 0));
  }
  setInterval(() => {
    if (visible && !held && !document.hidden) show((turn + 1) % 4);
  }, TURN_MS);
})();

/* Businesses we help: choosing a photo shows its details. */
(function () {
  "use strict";

  const street = document.querySelector("[data-street]");
  if (!street) return;

  const shops = Array.from(street.querySelectorAll(".street__shop"));
  const details = street.querySelectorAll(".street__detail");

  shops.forEach((shop) => {
    shop.addEventListener("click", () => {
      const id = shop.getAttribute("aria-controls");
      shops.forEach((item) => item.setAttribute("aria-pressed", String(item === shop)));
      details.forEach((detail) => detail.classList.toggle("is-active", detail.id === id));
    });
  });
})();
