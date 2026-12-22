(function () {
  var STORAGE_KEY = "apgCreateExperienceInquiry";
  var CALENDLY_URL = "https://calendly.com/casey-lazar-ascentperformancegroup/30min";
  var screens = Array.prototype.slice.call(document.querySelectorAll("[data-screen]"));
  var progress = document.getElementById("inq-progress");
  var progressStep = document.getElementById("inq-progress-step");
  var progressPct = document.getElementById("inq-progress-pct");
  var progressBar = document.getElementById("inq-progress-bar");
  var backBtn = document.getElementById("inq-back");
  var form = document.getElementById("inq-form");
  var calendlyMount = document.getElementById("inq-calendly");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var advancing = false;

  var state = loadState();

  var BRAND_LABELS = {
    maa: "Media Ascent Associates",
    agt: "Away Games Travel",
    apg: "Ascent Performance Group"
  };

  var BRAND_CHROME = {
    agt: {
      logo: "../assets/img/brands/agt-logo.png?v=20261221agt1",
      alt: "Away Games Travel",
      width: 1021,
      height: 219,
      href: "../away-games-travel/"
    },
    maa: {
      logo: "../assets/img/brands/maa-logo.png?v=20261221maa1",
      alt: "Media Ascent Associates",
      width: 1022,
      height: 178,
      href: "../media-ascent-associates/"
    }
  };

  var DEFAULT_CHROME = {
    logo: "../assets/img/apg_logo_transparent.png",
    alt: "Ascent Performance Group",
    width: 220,
    height: 80,
    href: "../"
  };

  function readBrandParam() {
    try {
      var brand = new URLSearchParams(window.location.search).get("brand");
      if (brand === "maa" || brand === "agt") return brand;
    } catch (err) {}
    return "";
  }

  function defaultState() {
    return {
      screen: "intro",
      submitted: false,
      originBrand: readBrandParam(),
      answers: {
        intent: "",
        groupSize: "",
        timing: "",
        budget: "",
        name: "",
        company: "",
        email: "",
        phone: "",
        details: "",
        originBrand: readBrandParam()
      }
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var next = defaultState();
      next.screen = parsed.screen || "intro";
      next.submitted = !!parsed.submitted;
      next.answers = Object.assign(next.answers, parsed.answers || {});
      if (!next.originBrand && parsed.originBrand) next.originBrand = parsed.originBrand;
      if (!next.answers.originBrand && next.originBrand) next.answers.originBrand = next.originBrand;
      if (!next.originBrand && next.answers.originBrand) next.originBrand = next.answers.originBrand;
      if (!next.originBrand) next.originBrand = readBrandParam();
      if (next.originBrand && !next.answers.originBrand) next.answers.originBrand = next.originBrand;
      if (next.submitted) next.screen = "done";
      return next;
    } catch (err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {}
  }

  function currentScreen() {
    return screens.filter(function (screen) {
      return screen.getAttribute("data-screen") === String(state.screen);
    })[0];
  }

  function setProgress() {
    var step = Number(state.screen);
    var show = step >= 1 && step <= 5;
    progress.hidden = !show;
    if (!show) return;
    var pct = step * 20;
    progressStep.textContent = "Step " + step + " of 5";
    progressPct.textContent = pct + "%";
    progressBar.style.width = pct + "%";
  }

  function syncSelections() {
    document.querySelectorAll(".inq-option").forEach(function (button) {
      var field = button.getAttribute("data-field");
      var value = button.getAttribute("data-value");
      button.classList.toggle("is-selected", state.answers[field] === value);
    });
  }

  function brandLabel(code) {
    return (code && BRAND_LABELS[code]) || "";
  }

  function isLegacyBrandPrefill(details) {
    if (!details) return false;
    return /^Referred from .+ website\.$/.test(String(details).trim());
  }

  function syncBrandField() {
    if (!form || !form.brand) return;
    form.brand.value = brandLabel(state.originBrand || state.answers.originBrand || "");
  }

  function applyBrandChrome(brand) {
    var chrome = (brand && BRAND_CHROME[brand]) || DEFAULT_CHROME;
    var header = document.querySelector("[data-inq-header]");
    var logoLink = document.querySelector("[data-inq-logo-link]");
    var logo = document.querySelector("[data-inq-logo]");
    var label = document.querySelector("[data-inq-brand-label]");
    var returnLink = document.querySelector("[data-inq-return]");

    if (header) {
      header.classList.toggle("is-branded", !!brand);
      header.setAttribute("data-brand", brand || "");
    }

    if (logoLink) logoLink.href = chrome.href;
    if (logo) {
      logo.src = chrome.logo;
      logo.alt = chrome.alt;
      logo.width = chrome.width;
      logo.height = chrome.height;
    }
    if (label) label.hidden = !brand;
    if (returnLink) returnLink.href = chrome.href;
  }

  function applyBrandContext() {
    // URL is the source of truth so a plain visit leaves brand empty.
    var brand = readBrandParam();
    state.originBrand = brand;
    state.answers.originBrand = brand;

    applyBrandChrome(brand);

    // Remove any previously injected visible brand note.
    document.querySelectorAll(".inq-brand-note").forEach(function (note) {
      note.parentNode.removeChild(note);
    });

    // Clear older message-body brand boilerplate if it was auto-injected.
    if (isLegacyBrandPrefill(state.answers.details)) {
      state.answers.details = "";
      if (form && form.details) form.details.value = "";
    }

    syncBrandField();
    saveState();
  }

  function fillForm() {
    if (!form) return;
    form.name.value = state.answers.name || "";
    form.company.value = state.answers.company || "";
    form.email.value = state.answers.email || "";
    form.phone.value = state.answers.phone || "";
    form.details.value = isLegacyBrandPrefill(state.answers.details)
      ? ""
      : (state.answers.details || "");
    if (isLegacyBrandPrefill(state.answers.details)) state.answers.details = "";
    syncBrandField();
  }

  function showScreen(next, focusHeading) {
    state.screen = next;
    screens.forEach(function (screen) {
      var active = screen.getAttribute("data-screen") === String(next);
      screen.hidden = !active;
      screen.classList.toggle("is-active", active);
      screen.classList.remove("is-entering");
      if (active && !reduceMotion) {
        void screen.offsetWidth;
        screen.classList.add("is-entering");
      }
    });
    setProgress();
    syncSelections();
    backBtn.hidden = next === "intro" || next === "done";
    saveState();
    if (next === "done") mountCalendly();
    if (focusHeading) {
      var heading = currentScreen() && currentScreen().querySelector("h1");
      if (heading) heading.setAttribute("tabindex", "-1");
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  function goNext() {
    if (state.screen === "intro") {
      showScreen("1", true);
      return;
    }
    var step = Number(state.screen);
    if (step >= 1 && step < 5) showScreen(String(step + 1), true);
  }

  function goBack() {
    if (state.submitted) return;
    if (state.screen === "1") {
      showScreen("intro", true);
      return;
    }
    var step = Number(state.screen);
    if (step > 1) showScreen(String(step - 1), true);
  }

  function selectOption(button) {
    if (advancing || state.submitted) return;
    var field = button.getAttribute("data-field");
    var value = button.getAttribute("data-value");
    state.answers[field] = value;
    syncSelections();
    saveState();
    advancing = true;
    window.setTimeout(function () {
      advancing = false;
      goNext();
    }, reduceMotion ? 0 : 280);
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setFieldError(name, show) {
    var input = form.elements[name];
    var field = input && input.closest(".inq-field");
    var error = form.querySelector('[data-error-for="' + name + '"]');
    if (field) field.classList.toggle("is-invalid", show);
    if (error) error.hidden = !show;
  }

  function calendlyHref() {
    var params = [];
    if (state.answers.name) params.push("name=" + encodeURIComponent(state.answers.name));
    if (state.answers.email) params.push("email=" + encodeURIComponent(state.answers.email));
    return params.length ? CALENDLY_URL + "?" + params.join("&") : CALENDLY_URL;
  }

  function mountCalendly() {
    var schedule = document.getElementById("inq-schedule");
    if (schedule) schedule.href = calendlyHref();
    if (!calendlyMount) return;
    calendlyMount.hidden = false;
    if (calendlyMount.getAttribute("data-ready") === "true") return;

    function initWidget() {
      if (!window.Calendly || calendlyMount.getAttribute("data-ready") === "true") return;
      calendlyMount.innerHTML = "";
      window.Calendly.initInlineWidget({
        url: calendlyHref(),
        parentElement: calendlyMount,
        resize: true
      });
      calendlyMount.setAttribute("data-ready", "true");
    }

    if (window.Calendly) {
      initWidget();
      return;
    }

    if (!document.getElementById("inq-calendly-css")) {
      var css = document.createElement("link");
      css.id = "inq-calendly-css";
      css.rel = "stylesheet";
      css.href = "https://assets.calendly.com/assets/external/widget.css";
      document.head.appendChild(css);
    }

    var existing = document.getElementById("inq-calendly-js");
    if (existing) {
      existing.addEventListener("load", initWidget);
      return;
    }

    var script = document.createElement("script");
    script.id = "inq-calendly-js";
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    script.onload = initWidget;
    document.body.appendChild(script);
  }

  document.querySelector("[data-start]").addEventListener("click", function () {
    showScreen("1", true);
  });

  document.querySelectorAll(".inq-option").forEach(function (button) {
    button.addEventListener("click", function () {
      selectOption(button);
    });
  });

  document.querySelector("[data-skip-budget]").addEventListener("click", function () {
    state.answers.budget = "Skipped";
    saveState();
    showScreen("5", true);
  });

  backBtn.addEventListener("click", goBack);

  form.addEventListener("input", function () {
    state.answers.name = form.name.value.trim();
    state.answers.company = form.company.value.trim();
    state.answers.email = form.email.value.trim();
    state.answers.phone = form.phone.value.trim();
    state.answers.details = form.details.value.trim();
    saveState();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.name.value.trim();
    var company = form.company.value.trim();
    var email = form.email.value.trim();
    var nameOk = name.length > 0;
    var companyOk = company.length > 0;
    var emailOk = validEmail(email);
    setFieldError("name", !nameOk);
    setFieldError("company", !companyOk);
    setFieldError("email", !emailOk);
    if (!nameOk) {
      form.name.focus();
      return;
    }
    if (!companyOk) {
      form.company.focus();
      return;
    }
    if (!emailOk) {
      form.email.focus();
      return;
    }
    state.answers.name = name;
    state.answers.company = company;
    state.answers.email = email;
    state.answers.phone = form.phone.value.trim();
    state.answers.details = form.details.value.trim();
    state.submitted = true;
    saveState();
    showScreen("done", true);
  });

  document.querySelector("[data-reset]").addEventListener("click", function () {
    state = defaultState();
    saveState();
    if (calendlyMount) {
      calendlyMount.hidden = true;
      calendlyMount.innerHTML = "";
      calendlyMount.removeAttribute("data-ready");
    }
    fillForm();
    showScreen("intro", true);
  });

  fillForm();
  applyBrandContext();
  showScreen(state.submitted ? "done" : state.screen, false);
})();
