(function () {
  var scrollLinks = document.querySelectorAll("[data-brand-scroll]");
  scrollLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("data-brand-scroll");
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (history.replaceState) {
        history.replaceState(null, "", "#" + targetId);
      }
    });
  });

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