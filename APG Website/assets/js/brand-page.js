(function () {
  var brandHeader = document.querySelector("[data-brand-header]");
  var brandToggle = document.querySelector("[data-brand-nav-toggle]");
  var brandNav = document.querySelector("[data-brand-nav]");

  function setBrandNavOpen(open) {
    if (!brandHeader || !brandToggle) return;
    brandHeader.classList.toggle("is-nav-open", open);
    brandToggle.setAttribute("aria-expanded", open ? "true" : "false");
    brandToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function syncBrandHeaderScroll() {
    if (!brandHeader) return;
    brandHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  if (brandHeader) {
    syncBrandHeaderScroll();
    window.addEventListener("scroll", syncBrandHeaderScroll, { passive: true });
  }

  if (brandToggle) {
    brandToggle.addEventListener("click", function () {
      setBrandNavOpen(!brandHeader.classList.contains("is-nav-open"));
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setBrandNavOpen(false);
  });

  var scrollLinks = document.querySelectorAll("[data-brand-scroll]");
  scrollLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("data-brand-scroll");
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (!target) return;
      event.preventDefault();
      setBrandNavOpen(false);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (history.replaceState) {
        history.replaceState(null, "", "#" + targetId);
      }
    });
  });

  if (brandNav) {
    brandNav.querySelectorAll("a").forEach(function (link) {
      if (link.hasAttribute("data-brand-scroll")) return;
      link.addEventListener("click", function () {
        setBrandNavOpen(false);
      });
    });
  }
})();

(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  if (
    !document.body.classList.contains("brand-agt-page") &&
    !document.body.classList.contains("brand-maa-page")
  ) {
    return;
  }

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

  document
    .querySelectorAll(".brand-section, .brand-close, .maa-quote")
    .forEach(function (el) {
      el.classList.add("is-reveal");
      observer.observe(el);
    });
})();

(function () {
  var video = document.querySelector(".brand-hero__video");
  if (!video) return;
  var source = video.querySelector("source");
  var sourceSrc = source && (source.getAttribute("src") || "").trim();
  if (!sourceSrc) return;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.autoplay = false;
  video.pause();
  try {
    video.currentTime = 0;
  } catch (err) {}
  video.addEventListener("playing", function () {
    video.classList.add("is-playing");
  });

  var minHoldMs = 1500;
  var minHoldDone = false;
  var videoReady = false;
  var videoFailed = false;
  var revealed = false;

  function videoCanPlay() {
    return video.readyState >= 3;
  }

  function startHeroPlayback() {
    try {
      video.currentTime = 0;
    } catch (err) {}
    var playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(function () {});
    }
  }

  function tryRevealHeroVideo() {
    if (revealed || videoFailed || !minHoldDone || !videoReady) return;
    revealed = true;
    startHeroPlayback();
    video.classList.add("is-ready");
  }

  function markVideoReady() {
    if (videoFailed || !videoCanPlay()) return;
    videoReady = true;
    if (!revealed) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch (err) {}
    }
    tryRevealHeroVideo();
  }

  function markVideoFailed() {
    videoFailed = true;
    video.pause();
  }

  window.setTimeout(function () {
    minHoldDone = true;
    tryRevealHeroVideo();
  }, minHoldMs);

  video.addEventListener("error", markVideoFailed);
  video.addEventListener("loadeddata", markVideoReady);
  video.addEventListener("canplay", markVideoReady);
  video.addEventListener("canplaythrough", markVideoReady);
  if (videoCanPlay()) {
    markVideoReady();
  }

  if (video.getAttribute("preload") === "none") {
    video.setAttribute("preload", "auto");
    try {
      video.load();
    } catch (err) {}
  }
})();

/* Subtle transform parallax for MAA hero media only (not shade/copy). */
(function () {
  if (!document.body.classList.contains("brand-maa-page")) return;

  var hero = document.querySelector(".brand-hero");
  var media = hero && hero.querySelector(".brand-hero__media");
  if (!hero || !media) return;

  var reduceMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ticking = false;
  var active = false;

  function parallaxFactor() {
    /* Softer on narrow viewports to stay smooth on iOS. */
    return window.innerWidth <= 640 ? 0.16 : 0.28;
  }

  function clearTransform() {
    media.style.transform = "";
  }

  function disableParallax() {
    active = false;
    hero.classList.remove("is-parallax");
    clearTransform();
  }

  function updateParallax() {
    if (!active) return;

    var rect = hero.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
      media.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    var offset = -rect.top * parallaxFactor();
    var maxShift = hero.offsetHeight * 0.12;
    if (offset > maxShift) offset = maxShift;
    if (offset < -maxShift) offset = -maxShift;
    media.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
  }

  function requestUpdate() {
    if (!active || ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateParallax();
    });
  }

  function enableParallax() {
    if (reduceMotionMq.matches) {
      disableParallax();
      return;
    }
    active = true;
    hero.classList.add("is-parallax");
    updateParallax();
  }

  function onReduceMotionChange() {
    if (reduceMotionMq.matches) disableParallax();
    else enableParallax();
  }

  enableParallax();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });

  if (typeof reduceMotionMq.addEventListener === "function") {
    reduceMotionMq.addEventListener("change", onReduceMotionChange);
  } else if (typeof reduceMotionMq.addListener === "function") {
    reduceMotionMq.addListener(onReduceMotionChange);
  }
})();
