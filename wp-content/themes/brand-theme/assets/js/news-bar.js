/* Notification bar: endless slide, pause, close. */
(function () {
  "use strict";
  const bar = document.querySelector("[data-news]");
  if (!bar) return;

  const view = bar.querySelector(".news__view");
  const track = bar.querySelector(".news__track");
  const group = bar.querySelector(".news__group");
  const originals = Array.from(group.children);
  const pause = bar.querySelector(".news__pause");
  const close = bar.querySelector(".news__close");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const speed = { slow: 30, normal: 50, fast: 85 }[bar.dataset.speed] || 50; // pixels a second
  let width = 0;

  const copy = (node) => {
    const c = node.cloneNode(true);
    c.setAttribute("aria-hidden", "true"); // read once by screen readers
    c.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
    return c;
  };

  // Two equal halves, each at least as wide as the bar: when one leaves, the other is in its place.
  const build = () => {
    width = view.clientWidth;
    group.replaceChildren(...originals);
    track.replaceChildren(group);
    bar.classList.toggle("is-moving", !still.matches);
    pause.hidden = still.matches;
    if (still.matches) return;
    const times = Math.max(1, Math.ceil(width / group.offsetWidth));
    for (let i = 1; i < times; i++) originals.forEach((item) => group.append(copy(item)));
    track.append(copy(group));
    track.style.animationDuration = group.offsetWidth / speed + "s";
  };

  close.hidden = false;
  build();
  if (document.fonts) document.fonts.ready.then(build);
  still.addEventListener("change", build);
  window.addEventListener("resize", () => { if (view.clientWidth !== width) build(); });

  pause.addEventListener("click", () => {
    const paused = bar.classList.toggle("is-paused");
    pause.setAttribute("aria-label", paused ? "Play messages" : "Pause messages");
  });
  close.addEventListener("click", () => {
    try { sessionStorage.setItem("tp-news", bar.dataset.news); } catch (e) { /* storage blocked: closes for this page only */ }
    bar.remove();
    document.body.classList.remove("has-news");
  });
})();
