/* Trip Cost Calculator. Ported from live OTO apg-tcc form. */
(function () {
  "use strict";

  var PORTAL = "https://portal.ontheoutskirt.com";
  var FORM_SLUG = "apg-tcc";

  var DEFAULT_PRICING = {
    nightly: { prem: 550, ai: 750, lux: 750 },
    activityCost: 350,
    activityCutoffNights: 6,
    activitiesLow: 2,
    activitiesHigh: 3,
    dinner: { prem: 800, ai: 400, lux: 1000 },
    airfare: { us: 650, mx: 1000, eu: 2000 },
    staffTier: { t1: 30, n1: 1, t2: 75, n2: 2, n3: 3 },
    staffDayRate: 550,
    staffNightly: { prem: 400, ai: 450, lux: 650 },
    managementPct: 22,
    spreadPct: 5,
    spreadMode: "nightly"
  };

  var cfg = {
    slug: FORM_SLUG,
    formName: "Ascent Performance Group - Trip Cost Calculator",
    submitUrl: PORTAL + "/api/public/client-forms/" + FORM_SLUG + "/submit",
    feedbackUrl: PORTAL + "/api/public/client-forms/" + FORM_SLUG + "/feedback",
    calendlyUrl: "https://calendly.com/casey-lazar-ascentperformancegroup/30min",
    phoneNumber: "",
    resultCtaText: "Schedule My Strategy Call",
    embedVariant: "",
    pricing: DEFAULT_PRICING,
    consentLabel:
      "I agree to receive emails about my estimate and related program information from Ascent Performance Group.",
    preview: false,
    redirectUrl: "",
    recaptchaSiteKey: "6LcvWjQtAAAAAMCRqfgTVy6mD0NZbPzHfGAZHGa_"
  };

  var estUnlocked = false;
  var CALENDLY_BASE = cfg.calendlyUrl;
  var calendlyWarmed = false;
  var REVEAL_LOAD_MS = 3400;
  var REVEAL_LOAD_STEPS = [
    { at: 0, msg: "Analyzing your trip details...", pct: 18 },
    { at: 950, msg: "Calculating program costs...", pct: 52 },
    { at: 1900, msg: "Finalizing your custom estimate...", pct: 84 },
    { at: 2850, msg: "Almost there...", pct: 100 }
  ];

  var CAL_COPY = {
    expecting: {
      title: "Pick a time that works for you",
      sub: "Book a quick call and we'll turn your estimate into a detailed proposal with recommended destinations."
    },
    expensive: {
      title: "Let's find the right fit for your budget",
      sub: "Book a quick call and we'll show you ways to right-size the program without losing the impact."
    }
  };

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function mergePricing(raw) {
    var p = raw && typeof raw === "object" ? raw : {};
    return {
      nightly: Object.assign({}, DEFAULT_PRICING.nightly, p.nightly || {}),
      activityCost: num(p.activityCost, DEFAULT_PRICING.activityCost),
      activityCutoffNights: num(p.activityCutoffNights, DEFAULT_PRICING.activityCutoffNights),
      activitiesLow: num(p.activitiesLow, DEFAULT_PRICING.activitiesLow),
      activitiesHigh: num(p.activitiesHigh, DEFAULT_PRICING.activitiesHigh),
      dinner: Object.assign({}, DEFAULT_PRICING.dinner, p.dinner || {}),
      airfare: Object.assign({}, DEFAULT_PRICING.airfare, p.airfare || {}),
      staffTier: Object.assign({}, DEFAULT_PRICING.staffTier, p.staffTier || {}),
      staffDayRate: num(p.staffDayRate, DEFAULT_PRICING.staffDayRate),
      staffNightly: Object.assign({}, DEFAULT_PRICING.staffNightly, p.staffNightly || {}),
      managementPct: num(p.managementPct, DEFAULT_PRICING.managementPct),
      spreadPct: num(p.spreadPct, DEFAULT_PRICING.spreadPct),
      spreadMode: p.spreadMode === "overall" ? "overall" : "nightly"
    };
  }

  function applyConfig(next) {
    if (!next || typeof next !== "object") return;
    cfg = Object.assign({}, cfg, next, {
      pricing: mergePricing(next.pricing || next.pricingConfig || cfg.pricing)
    });
    if (cfg.calendlyUrl) CALENDLY_BASE = cfg.calendlyUrl;
    var consent = document.querySelector("#revealForm .tcc-consent span");
    if (consent && cfg.consentLabel) consent.textContent = cfg.consentLabel;
    calc();
  }

  function fmtK(n) {
    if (n >= 1e6) {
      var m = Math.round(n / 1e4) / 100;
      var str = Number.isInteger(m) ? String(m) : m.toFixed(2).replace(/\.?0+$/, "");
      return "$" + str + "M";
    }
    return "$" + Math.round(n / 1000) + "K";
  }

  function fmt$(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function setHidden(el, hidden) {
    if (!el) return;
    el.hidden = !!hidden;
    if (hidden) el.style.display = "none";
    else el.style.display = "";
  }

  function showRevealError(msg) {
    var err = document.getElementById("revealError");
    if (!err) return;
    if (!msg) {
      err.hidden = true;
      err.textContent = "";
      return;
    }
    err.hidden = false;
    err.textContent = msg;
  }

  async function attachRecaptcha(payload) {
    var token = "";
    if (window.OTOClientFormRecaptcha && window.OTOClientFormRecaptcha.execute) {
      try {
        token = await window.OTOClientFormRecaptcha.execute(cfg.recaptchaSiteKey);
      } catch (err) {
        token = "";
      }
    }
    return Object.assign({}, payload, { recaptchaToken: token });
  }

  function redirectAfterSubmit(url) {
    var target = String(url || "").trim();
    if (!target) return false;
    window.location.href = target;
    return true;
  }

  function getLeadData() {
    var firstName = document.getElementById("rfFirstName").value.trim();
    var lastName = document.getElementById("rfLastName").value.trim();
    var email = document.getElementById("rfEmail").value.trim();
    var company = document.getElementById("rfCompany").value.trim();
    var revenue = document.getElementById("rfRevenue").value;
    return {
      name: [firstName, lastName].filter(Boolean).join(" "),
      email: email,
      company: company,
      revenue: revenue,
      firstName: firstName,
      lastName: lastName,
      companyNote: company ? "Business Name: " + company : ""
    };
  }

  function staffCountFor(travelers) {
    var t = cfg.pricing.staffTier;
    if (travelers < t.t1) return t.n1;
    if (travelers < t.t2) return t.n2;
    return t.n3;
  }

  function programBreakdown(travelers, nights, luxKey, airPP, staffN, staffDays, travelerNightly, staffNightly) {
    var p = cfg.pricing;
    var actNum = nights <= p.activityCutoffNights ? p.activitiesLow : p.activitiesHigh;
    var lodging = travelers * nights * travelerNightly;
    var activities = travelers * actNum * p.activityCost;
    var dinners = travelers * p.dinner[luxKey];
    var airfare = travelers * airPP;
    var staffAir = staffN * airPP;
    var staffLodge = staffN * nights * staffNightly;
    var staffRate = staffN * staffDays * p.staffDayRate;
    var subtotal = lodging + activities + dinners + airfare + staffAir + staffLodge + staffRate;
    var total = subtotal + subtotal * (p.managementPct / 100);
    return { actNum: actNum, total: total };
  }

  function programTotal(travelers, nights, luxKey, airPP, staffN, staffDays, travelerNightly, staffNightly) {
    return programBreakdown(
      travelers,
      nights,
      luxKey,
      airPP,
      staffN,
      staffDays,
      travelerNightly,
      staffNightly
    ).total;
  }

  function calc() {
    var travelers = +document.getElementById("sWin").value;
    var nights = +document.getElementById("sNights").value;
    var destBtn = document.querySelector("#segDest .on");
    var luxBtn = document.querySelector("#segLux .on");
    if (!destBtn || !luxBtn) return;

    var luxKey = luxBtn.dataset.key;
    var destKey = destBtn.dataset.key;
    var p = cfg.pricing;
    var actCount = nights <= p.activityCutoffNights ? p.activitiesLow : p.activitiesHigh;
    var staffN = staffCountFor(travelers);
    var staffDays = nights + 1;
    var airPP = p.airfare[destKey];
    var baseTravelerNightly = p.nightly[luxKey];
    var baseStaffNightly = p.staffNightly[luxKey];

    document.getElementById("vWin").value = travelers;
    document.getElementById("vNights").value = nights;
    document.getElementById("sumTotal").textContent = travelers;
    document.getElementById("sumNights").textContent = nights + (nights === 1 ? " Night" : " Nights");
    document.getElementById("sumDest").textContent = destBtn.textContent;
    document.getElementById("sumLux").textContent = luxBtn.textContent;
    document.getElementById("inclActsLi").innerHTML =
      '<span class="tcc-ck" aria-hidden="true">✓</span> Includes ' +
      actCount +
      " Activit" +
      (actCount === 1 ? "y" : "ies");

    if (!estUnlocked) return;

    var serverEst = window.__OTO_LAST_ESTIMATE__;
    if (serverEst && serverEst.displayText) {
      document.getElementById("estRange").textContent = serverEst.displayText;
      if (serverEst.perPersonText) {
        document.getElementById("perPerson").textContent = String(serverEst.perPersonText)
          .replace(/^≈\s*/, "About ")
          .replace(/\sper person,/i, " per person,");
      }
      window.__OTO_LAST_ESTIMATE__ = null;
      return;
    }

    var spread = p.spreadPct / 100;
    var lo;
    var hi;

    if (p.spreadMode === "nightly") {
      lo = programTotal(
        travelers,
        nights,
        luxKey,
        airPP,
        staffN,
        staffDays,
        baseTravelerNightly * (1 - spread),
        baseStaffNightly * (1 - spread)
      );
      hi = programTotal(
        travelers,
        nights,
        luxKey,
        airPP,
        staffN,
        staffDays,
        baseTravelerNightly * (1 + spread),
        baseStaffNightly * (1 + spread)
      );
    } else {
      var mid = programTotal(
        travelers,
        nights,
        luxKey,
        airPP,
        staffN,
        staffDays,
        baseTravelerNightly,
        baseStaffNightly
      );
      lo = mid * (1 - spread);
      hi = mid * (1 + spread);
    }

    document.getElementById("estRange").textContent = fmtK(lo) + " - " + fmtK(hi);
    document.getElementById("perPerson").textContent =
      "About " + fmt$(lo / travelers) + " - " + fmt$(hi / travelers) + " per traveler, all-in";
  }

  function showRevealedEstimate() {
    setHidden(document.getElementById("calcLoading"), true);
    document.getElementById("calcLoading").setAttribute("aria-busy", "false");
    var reveal = document.getElementById("calcReveal");
    setHidden(reveal, false);
    reveal.classList.remove("is-in");
    void reveal.offsetWidth;
    reveal.classList.add("is-in");
    document.querySelectorAll('input[name="fbFeel"]').forEach(function (r) {
      r.checked = false;
      var opt = r.closest(".tcc-feedback-opt");
      if (opt) opt.classList.remove("on");
    });
    setHidden(document.getElementById("fbStep1"), false);
    setHidden(document.getElementById("ctaExpecting"), true);
    setHidden(document.getElementById("ctaExpensive"), true);
    calc();
  }

  async function submitLead() {
    if (cfg.preview || !cfg.submitUrl) {
      return { ok: true, estimate: null };
    }
    var lead = getLeadData();
    var travelers = +document.getElementById("sWin").value;
    var nights = +document.getElementById("sNights").value;
    var destBtn = document.querySelector("#segDest .on");
    var luxBtn = document.querySelector("#segLux .on");
    var payload = await attachRecaptcha({
      contact: {
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: ""
      },
      answers: {
        company: lead.company,
        revenue: lead.revenue,
        travelers: travelers,
        nights: nights,
        destination: destBtn ? destBtn.dataset.key : "us",
        resortStyle: luxBtn ? luxBtn.dataset.key : "lux",
        destinationLabel: destBtn ? destBtn.textContent.trim() : "U.S.",
        resortStyleLabel: luxBtn ? luxBtn.textContent.trim() : "Luxury"
      },
      embedVariant: cfg.embedVariant || undefined,
      sourcePageUrl: window.location.href,
      attribution: window.__OTO_FORM_ATTRIBUTION__ || undefined
    });
    var res = await fetch(cfg.submitUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    var data = await res.json().catch(function () {
      return {};
    });
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Submit failed");
    }
    if (data.submissionId) {
      window.__OTO_SUBMISSION_ID__ = data.submissionId;
    }
    return data;
  }

  function postEstimateFeedback(feedback) {
    if (cfg.preview || !cfg.feedbackUrl) return;
    var submissionId = window.__OTO_SUBMISSION_ID__;
    if (!submissionId) return;
    fetch(cfg.feedbackUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId: submissionId, feedback: feedback }),
      keepalive: true
    }).catch(function () {});
  }

  function bindSeg(id) {
    document.getElementById(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      Array.prototype.forEach.call(e.currentTarget.children, function (x) {
        x.classList.remove("on");
      });
      b.classList.add("on");
      calc();
    });
  }

  function bindNumInput(inputId, sliderId) {
    var input = document.getElementById(inputId);
    var slider = document.getElementById(sliderId);
    var clamp = function () {
      var min = +slider.min;
      var max = +slider.max;
      var v = parseInt(input.value, 10);
      if (isNaN(v)) v = +slider.value;
      v = Math.max(min, Math.min(max, v));
      input.value = v;
      slider.value = v;
      calc();
    };
    input.addEventListener("change", clamp);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      }
    });
    input.addEventListener("blur", clamp);
  }

  function whenCalendlyReady(cb, tries) {
    if (tries == null) tries = 40;
    if (window.Calendly) {
      cb();
      return;
    }
    if (tries <= 0) return;
    setTimeout(function () {
      whenCalendlyReady(cb, tries - 1);
    }, 150);
  }

  function warmCalendlyAssets() {
    if (calendlyWarmed || !CALENDLY_BASE) return;
    whenCalendlyReady(function () {
      if (calendlyWarmed) return;
      var warm = document.getElementById("calendlyWarm");
      if (!warm) {
        warm = document.createElement("div");
        warm.id = "calendlyWarm";
        warm.setAttribute("aria-hidden", "true");
        warm.className = "tcc-calendly-warm";
        document.body.appendChild(warm);
      }
      try {
        warm.innerHTML = "";
        window.Calendly.initInlineWidget({
          url: CALENDLY_BASE,
          parentElement: warm,
          resize: false
        });
        calendlyWarmed = true;
      } catch (err) {}
    });
  }

  function buildCalendlyUrl(path) {
    var lead = getLeadData();
    var params = new URLSearchParams();
    if (lead.name) params.set("name", lead.name);
    if (lead.firstName) params.set("first_name", lead.firstName);
    if (lead.lastName) params.set("last_name", lead.lastName);
    if (lead.email) params.set("email", lead.email);
    if (lead.companyNote) params.set("a1", lead.companyNote);
    if (lead.revenue) params.set("a2", lead.revenue);
    params.set("utm_content", path);
    return CALENDLY_BASE + "?" + params.toString().replace(/\+/g, "%20");
  }

  function initCalendlyWidget(path) {
    var inline = document.getElementById("calendlyInline");
    var lead = getLeadData();
    var url = buildCalendlyUrl(path);
    inline.innerHTML = "";
    inline.classList.add("is-booting");
    var opts = {
      url: url,
      parentElement: inline,
      resize: true,
      prefill: {
        name: lead.name,
        email: lead.email,
        firstName: lead.firstName,
        lastName: lead.lastName,
        customAnswers: {}
      }
    };
    if (lead.companyNote) opts.prefill.customAnswers.a1 = lead.companyNote;
    if (lead.revenue) opts.prefill.customAnswers.a2 = lead.revenue;
    window.Calendly.initInlineWidget(opts);
    var watch = setInterval(function () {
      if (inline.querySelector("iframe")) {
        inline.classList.remove("is-booting");
        clearInterval(watch);
      }
    }, 200);
    setTimeout(function () {
      inline.classList.remove("is-booting");
      clearInterval(watch);
    }, 8000);
  }

  function openCalendly(path, e) {
    if (e) e.preventDefault();
    if (!CALENDLY_BASE) {
      if (cfg.phoneNumber) {
        window.location.href = "tel:" + cfg.phoneNumber.replace(/[^\d+]/g, "");
      }
      return;
    }
    var grid = document.querySelector("#opt3 .calc-grid");
    if (grid) grid.style.display = "none";
    var panel = document.getElementById("calendlyPanel");
    var copy = CAL_COPY[path] || CAL_COPY.expecting;
    var calUrl = buildCalendlyUrl(path);
    document.getElementById("calTitle").textContent = copy.title;
    document.getElementById("calSub").textContent = copy.sub;
    document.getElementById("calendlyOpenBtn").href = calUrl;
    panel.classList.remove("is-fallback");
    setHidden(panel, false);
    panel.classList.add("is-show");

    var load = function () {
      try {
        initCalendlyWidget(path);
      } catch (err) {
        panel.classList.add("is-fallback");
        window.open(calUrl, "_blank", "noopener");
      }
    };

    if (window.Calendly) load();
    else
      whenCalendlyReady(function () {
        if (window.Calendly) load();
        else {
          panel.classList.add("is-fallback");
          window.open(calUrl, "_blank", "noopener");
        }
      }, 50);

    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showThankYou() {
    if (redirectAfterSubmit(cfg.redirectUrl)) return;
    var cal = document.getElementById("calendlyPanel");
    var ty = document.getElementById("thankYouPanel");
    if (cal) {
      cal.classList.remove("is-show");
      setHidden(cal, true);
    }
    if (ty) {
      setHidden(ty, false);
      ty.classList.add("is-show");
      ty.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.getElementById("revealForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    showRevealError("");
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    setHidden(document.getElementById("calcGate"), true);
    var loading = document.getElementById("calcLoading");
    var loadMsg = document.getElementById("revealLoadMsg");
    var loadBar = document.getElementById("revealLoadBar");
    setHidden(loading, false);
    loading.setAttribute("aria-busy", "true");
    loadMsg.textContent = REVEAL_LOAD_STEPS[0].msg;
    loadMsg.classList.remove("is-fade");
    loadBar.style.width = "0%";
    warmCalendlyAssets();

    var timers = REVEAL_LOAD_STEPS.map(function (step) {
      return setTimeout(function () {
        loadMsg.classList.add("is-fade");
        setTimeout(function () {
          loadMsg.textContent = step.msg;
          loadMsg.classList.remove("is-fade");
        }, 120);
        loadBar.style.width = step.pct + "%";
      }, step.at);
    });

    var started = Date.now();
    submitLead()
      .then(function (data) {
        if (data && data.estimate) {
          window.__OTO_LAST_ESTIMATE__ = data.estimate;
        }
        var wait = Math.max(0, REVEAL_LOAD_MS - (Date.now() - started));
        setTimeout(function () {
          timers.forEach(clearTimeout);
          submitBtn.disabled = false;
          estUnlocked = true;
          showRevealedEstimate();
        }, wait);
      })
      .catch(function (err) {
        timers.forEach(clearTimeout);
        submitBtn.disabled = false;
        setHidden(loading, true);
        setHidden(document.getElementById("calcGate"), false);
        showRevealError(err && err.message ? err.message : "Something went wrong. Please try again.");
      });
  });

  document.querySelectorAll('input[name="fbFeel"]').forEach(function (r) {
    r.addEventListener("change", function () {
      document.querySelectorAll(".tcc-feedback-opt").forEach(function (o) {
        o.classList.remove("on");
      });
      r.closest(".tcc-feedback-opt").classList.add("on");
      setHidden(document.getElementById("fbStep1"), true);
      setHidden(document.getElementById("ctaExpecting"), r.value !== "expecting");
      setHidden(document.getElementById("ctaExpensive"), r.value !== "expensive");
      postEstimateFeedback(r.value);
    });
  });

  bindSeg("segDest");
  bindSeg("segLux");
  ["sWin", "sNights"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calc);
  });
  bindNumInput("vWin", "sWin");
  bindNumInput("vNights", "sNights");
  document.getElementById("btnSchedule").addEventListener("click", function (e) {
    openCalendly("expecting", e);
  });
  document.getElementById("btnRightSize").addEventListener("click", function (e) {
    openCalendly("expensive", e);
  });

  window.addEventListener("message", function (e) {
    var data = e.data;
    if (!data) return;
    var eventName =
      typeof data === "string"
        ? (function () {
            try {
              return JSON.parse(data).event;
            } catch (err) {
              return null;
            }
          })()
        : data.event;
    if (eventName === "calendly.event_scheduled") showThankYou();
  });

  if ("requestIdleCallback" in window) {
    requestIdleCallback(function () {
      warmCalendlyAssets();
    }, { timeout: 2000 });
  } else {
    setTimeout(warmCalendlyAssets, 1000);
  }

  fetch(PORTAL + "/api/public/client-forms/" + FORM_SLUG + "/config")
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      if (!data || !data.ok || !data.config) return;
      var c = data.config;
      applyConfig({
        slug: c.slug || FORM_SLUG,
        formName: c.name,
        calendlyUrl: c.calendlyUrl,
        phoneNumber: c.phoneNumber,
        resultCtaText: c.resultCtaText,
        pricing: c.pricing,
        recaptchaSiteKey: c.recaptchaSiteKey || cfg.recaptchaSiteKey,
        submitUrl: PORTAL + "/api/public/client-forms/" + (c.slug || FORM_SLUG) + "/submit",
        feedbackUrl: PORTAL + "/api/public/client-forms/" + (c.slug || FORM_SLUG) + "/feedback"
      });
    })
    .catch(function () {
      calc();
    });

  calc();
})();
