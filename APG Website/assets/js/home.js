(function () {
  var root = document.querySelector("[data-home-slideshow]");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll(".home-slideshow__slide"));
  var dotsWrap = root.querySelector(".home-slideshow__dots");
  var live = root.querySelector(".home-slideshow__status");
  var stage = root.querySelector(".home-slideshow__stage");
  if (!slides.length || !dotsWrap) return;

  var INTERVAL = 6500;
  var FADE_MS = 1200;
  var index = 0;
  var timer = null;
  var fadeTimer = null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  slides.forEach(function (slide, i) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "home-slideshow__dot" + (i === 0 ? " is-active" : "");
    button.setAttribute("role", "tab");
    button.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + slides.length);
    button.setAttribute("aria-selected", i === 0 ? "true" : "false");
    if (i === 0) button.setAttribute("aria-current", "true");
    button.addEventListener("click", function () {
      show(i, true);
      start();
    });
    dotsWrap.appendChild(button);
  });

  var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll(".home-slideshow__dot"));

  function caption(i) {
    var img = slides[i].querySelector("img");
    var text = img && img.alt ? img.alt : "Incentive travel photo";
    return "Photo " + (i + 1) + " of " + slides.length + ". " + text;
  }

  function show(next, announce) {
    var prev = index;
    index = (next + slides.length) % slides.length;

    slides.forEach(function (slide, i) {
      var active = i === index;
      slide.classList.toggle("is-active", active);
      slide.classList.toggle("is-leaving", i === prev && i !== index);
      if (active) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
    });

    dots.forEach(function (dot, i) {
      var active = i === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    if (announce && live) live.textContent = caption(index);

    if (fadeTimer) window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(function () {
      slides.forEach(function (slide, i) {
        if (i !== index) slide.classList.remove("is-leaving");
      });
    }, FADE_MS);
  }

  function start() {
    stop();
    if (reduceMotion || slides.length < 2) return;
    timer = window.setInterval(function () {
      show(index + 1, false);
    }, INTERVAL);
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", function (event) {
    if (!root.contains(event.relatedTarget)) start();
  });

  if (stage) {
    stage.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1, true);
        start();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1, true);
        start();
      }
    });
  }

  show(0, false);
  start();
})();

(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
  );

  document.querySelectorAll(".home-experience, [data-animate]").forEach(function (el) {
    el.classList.add("is-reveal");
    observer.observe(el);
  });
})();
