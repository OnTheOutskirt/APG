(function () {
  var video = document.querySelector(".da-hero__video");
  if (video) {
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
  }

  var section = document.querySelector(".da-experiences");
  var rail = document.querySelector("[data-da-rail]");
  if (!section || !rail) return;

  var track = rail.querySelector(".da-experiences__track");
  if (!track) return;

  var prevBtn = section.querySelector("[data-da-prev]");
  var nextBtn = section.querySelector("[data-da-next]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var paused = false;
  var hovering = false;
  var focused = false;
  var index = 0;
  var originalCount = 0;
  var autoTimer = 0;
  var settleTimer = 0;
  var animating = false;
  var pauseMs = 2700;
  var settleMs = 640;
  var scrollTimer = 0;

  function nodePausesAuto(node) {
    if (!node || node === section || node === document.body || node === document.documentElement) return false;
    if (node.closest && (node.closest(".da-exp") || node.closest(".da-experiences__arrow"))) return true;
    return false;
  }

  function pointerPausesAuto() {
    return !!(
      rail.querySelector(".da-exp:hover") ||
      (prevBtn && prevBtn.matches(":hover")) ||
      (nextBtn && nextBtn.matches(":hover"))
    );
  }

  function focusPausesAuto() {
    return nodePausesAuto(document.activeElement);
  }

  function syncPause() {
    hovering = pointerPausesAuto();
    focused = focusPausesAuto();
    paused = hovering || focused;
    if (paused) stopAuto();
    else scheduleAuto();
  }

  function originalCards() {
    return track.querySelectorAll(":scope > li");
  }

  function cardStep() {
    var card = track.querySelector("li");
    if (!card) return 280;
    var styles = window.getComputedStyle(track);
    var gap = parseFloat(styles.columnGap || styles.gap) || 16;
    return card.getBoundingClientRect().width + gap;
  }

  function ensureClone() {
    if (rail.querySelector("[data-da-clone]")) return;
    var clone = track.cloneNode(true);
    clone.setAttribute("data-da-clone", "true");
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach(function (link) {
      link.setAttribute("tabindex", "-1");
    });
    clone.querySelectorAll("li").forEach(function (item) {
      item.setAttribute("aria-hidden", "true");
    });
    rail.appendChild(clone);
  }

  function snapTo(nextIndex, instant) {
    var step = cardStep();
    rail.scrollTo({
      left: Math.max(0, nextIndex) * step,
      behavior: instant || reduceMotion.matches ? "auto" : "smooth"
    });
  }

  function clearSettle() {
    if (settleTimer) window.clearTimeout(settleTimer);
    settleTimer = 0;
  }

  function finishMove(afterIndex, wrapped) {
    clearSettle();
    settleTimer = window.setTimeout(function () {
      if (wrapped === "forward") {
        index = 0;
        snapTo(0, true);
      } else if (wrapped === "back") {
        index = originalCount - 1;
        snapTo(index, true);
      } else {
        index = afterIndex;
        snapTo(index, true);
      }
      animating = false;
      settleTimer = 0;
      if (!paused) scheduleAuto();
    }, reduceMotion.matches ? 0 : settleMs);
  }

  function currentIndexFromScroll() {
    var step = cardStep();
    if (step <= 0 || originalCount < 1) return 0;
    var nearest = Math.round(rail.scrollLeft / step);
    return ((nearest % originalCount) + originalCount) % originalCount;
  }

  function go(direction) {
    if (animating || originalCount < 1) return;
    stopAuto();
    index = currentIndexFromScroll();
    animating = true;
    var next = index + direction;

    if (direction > 0 && next >= originalCount) {
      snapTo(originalCount, false);
      finishMove(0, "forward");
      return;
    }

    if (direction < 0 && next < 0) {
      snapTo(originalCount, true);
      window.requestAnimationFrame(function () {
        snapTo(originalCount - 1, false);
        finishMove(originalCount - 1, false);
      });
      return;
    }

    index = next;
    snapTo(index, false);
    finishMove(index, false);
  }

  function stopAuto() {
    if (autoTimer) window.clearTimeout(autoTimer);
    autoTimer = 0;
  }

  function scheduleAuto() {
    stopAuto();
    if (reduceMotion.matches || paused || animating) return;
    autoTimer = window.setTimeout(function () {
      autoTimer = 0;
      go(1);
    }, pauseMs);
  }

  function alignToNearest() {
    var step = cardStep();
    if (step <= 0) return;
    var nearest = Math.round(rail.scrollLeft / step);
    if (nearest >= originalCount) {
      index = 0;
      snapTo(0, true);
      return;
    }
    if (nearest < 0) nearest = 0;
    index = nearest;
    snapTo(index, true);
  }

  originalCount = originalCards().length;
  ensureClone();
  snapTo(0, true);

  window.addEventListener("resize", function () {
    snapTo(index, true);
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      go(-1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      go(1);
    });
  }

  rail.addEventListener("scrollend", function () {
    if (!animating) alignToNearest();
  });
  rail.addEventListener("scroll", function () {
    if (animating) return;
    if (scrollTimer) window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(function () {
      scrollTimer = 0;
      if (!animating) alignToNearest();
    }, 90);
  });

  section.addEventListener("mouseover", function () {
    syncPause();
  });
  section.addEventListener("mouseout", function () {
    syncPause();
  });
  section.addEventListener("mouseleave", function () {
    hovering = false;
    syncPause();
  });
  section.addEventListener("focusin", function () {
    syncPause();
  });
  section.addEventListener("focusout", function () {
    window.setTimeout(syncPause, 0);
  });

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", function () {
      if (reduceMotion.matches) stopAuto();
      else scheduleAuto();
    });
  }

  scheduleAuto();
})();
