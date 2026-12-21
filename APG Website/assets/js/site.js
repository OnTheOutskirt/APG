(function () {
  const root = document.body.dataset.root || "/";
  const withRoot = (path) => {
    if (!path || path.startsWith("http") || path.startsWith("#")) return path;
    if (path.startsWith("/")) return root.replace(/\/$/, "") + path;
    return root + path;
  };

  const icon = {
    linkedin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.23 8.5H2.5V21h3.73V8.5zM4.36 6.76a2.17 2.17 0 1 0 0-4.34 2.17 2.17 0 0 0 0 4.34zM21.5 21h-3.72v-6.07c0-1.45-.03-3.31-2.02-3.31-2.02 0-2.33 1.58-2.33 3.2V21H9.7V8.5h3.57v1.71h.05c.5-.94 1.71-1.93 3.52-1.93 3.76 0 4.46 2.48 4.46 5.7V21z"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zm5.75-3.25a1.1 1.1 0 1 1-1.1 1.1 1.1 0 0 1 1.1-1.1z"/></svg>`,
  };

  function headerHTML() {
    const isHome = document.body.classList.contains("is-home");
    const isDesignA =
      document.body.classList.contains("is-design-a") || isHome;
    const logoSrc = withRoot(
      isDesignA ? "/assets/img/apg_logo_white.png" : "/assets/img/apg_logo_transparent.png"
    );
    return `
<header class="site-header">
  <nav class="site-nav" aria-label="Primary">
    <div class="site-nav__inner">
      <a class="site-logo" href="${withRoot("/")}">
        <img src="${logoSrc}" alt="Ascent Performance Group" width="220" height="80">
      </a>

      <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false"><span></span></button>

      <div class="site-nav__menus">
        <a class="nav-link" href="${withRoot("/experiences/")}">Experiences</a>
        <a class="nav-link" href="${withRoot("/what-we-do/")}">What We Do</a>
        <div class="nav-item nav-item--brands">
          <button
            class="nav-link nav-trigger"
            type="button"
            id="brands-trigger"
            aria-expanded="false"
            aria-controls="brands-panel"
          >
            Our Brands
            <span class="nav-caret" aria-hidden="true"></span>
          </button>
          <div class="brands-panel" id="brands-panel" role="region" aria-labelledby="brands-trigger">
            <a class="brand-card" href="${withRoot("/media-ascent-associates/")}">
              <span class="brand-logo brand-logo--maa">
                <img src="${withRoot("/assets/img/brands/maa-logo.png")}?v=20261219round2" alt="Media Ascent Associates" width="1022" height="178">
              </span>
              <span class="brand-card__desc">${
                isDesignA
                  ? "Incentive travel for media organizations and their advertising partners."
                  : "Incentive experiences for media organizations."
              }</span>
              <span class="brand-card__cta">${isDesignA ? "Discover More" : "Explore MAA"} <span aria-hidden="true">→</span></span>
            </a>
            <a class="brand-card" href="${withRoot("/away-games-travel/")}">
              <span class="brand-logo brand-logo--agt">
                <img src="${withRoot("/assets/img/brands/agt-logo.png")}?v=20261219round2" alt="Away Games Travel" width="1021" height="219">
              </span>
              <span class="brand-card__desc">${
                isDesignA
                  ? "Exclusive group experiences at the world's most iconic sporting events."
                  : "Extraordinary global sporting experiences."
              }</span>
              <span class="brand-card__cta">${isDesignA ? "Discover More" : "Explore AGT"} <span aria-hidden="true">→</span></span>
            </a>
          </div>
        </div>
        <a class="nav-link" href="${withRoot("/about-us/")}">About</a>
        <a class="nav-cta" href="${withRoot("/create-an-experience/")}">Let's Create an Experience</a>
      </div>
    </div>
  </nav>
</header>`;
  }

  function designAFooterHTML() {
    return `
<footer class="site-footer site-footer--design-a">
  <div class="da-footer">
    <div class="da-footer__brand">
      <a class="da-footer__logo" href="${withRoot("/")}">
        <img src="${withRoot("/assets/img/apg_logo_white.png")}" alt="Ascent Performance Group" width="220" height="80">
      </a>
      <p class="da-footer__tagline">Travel Managed. Performance Delivered.</p>
      <div class="da-footer__socials" aria-label="Social">
        <a href="https://bo.linkedin.com/company/ascent-performance-group" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">${icon.linkedin}</a>
        <a href="https://www.instagram.com/ascentperformancegroup/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">${icon.instagram}</a>
        <a href="https://www.facebook.com/ascentperformancegroup/" aria-label="Facebook" target="_blank" rel="noopener noreferrer">${icon.facebook}</a>
      </div>
    </div>

    <nav class="da-footer__nav" aria-label="Footer">
      <div class="da-footer__col">
        <p class="da-footer__heading">Explore</p>
        <ul class="da-footer__list">
          <li><a href="${withRoot("/experiences/")}">Experiences</a></li>
          <li><a href="${withRoot("/what-we-do/")}">What We Do</a></li>
          <li><a href="${withRoot("/about-us/")}">About Us</a></li>
          <li><a href="${withRoot("/careers/")}">Careers</a></li>
          <li><a href="${withRoot("/contact/")}">Contact Us</a></li>
        </ul>
      </div>
      <div class="da-footer__col">
        <p class="da-footer__heading">Our Brands</p>
        <ul class="da-footer__list">
          <li><a href="${withRoot("/media-ascent-associates/")}">Media Ascent Associates</a></li>
          <li><a href="${withRoot("/away-games-travel/")}">Away Games Travel</a></li>
        </ul>
      </div>
      <div class="da-footer__col">
        <p class="da-footer__heading">Resources</p>
        <ul class="da-footer__list">
          <li><a href="${withRoot("/insights-hub/")}">Insights</a></li>
          <li><a href="${withRoot("/trip-cost-calculator/")}">Travel Budget Calculator</a></li>
        </ul>
      </div>
      <div class="da-footer__col da-footer__col--cta">
        <p class="da-footer__heading">Let's Create Something</p>
        <p class="da-footer__cta-lead">Your next great experience starts here.</p>
        <a class="da-footer__cta" href="${withRoot("/create-an-experience/")}">Let's Talk <span aria-hidden="true">↗</span></a>
        <a class="da-footer__phone" href="tel:+12814198535">281-419-8535</a>
      </div>
    </nav>
  </div>

  <div class="da-footer__utility">
    <div class="da-footer__utility-inner">
      <div class="da-footer__legal">
        <p class="da-footer__copy">© 2026 Ascent Performance Group. All rights reserved.</p>
        <span class="da-footer__dot" aria-hidden="true">·</span>
        <a class="da-footer__privacy" href="${withRoot("/privacy-policy/")}">Privacy Policy</a>
      </div>
      <p class="da-footer__credit">Website Built by <a href="http://www.ontheoutskirt.com/" target="_blank" rel="noopener noreferrer">On The Outskirt Marketing Co.</a></p>
    </div>
  </div>
</footer>`;
  }

  function footerHTML() {
    if (
      document.body.classList.contains("is-design-a") ||
      document.body.classList.contains("is-home")
    ) {
      return designAFooterHTML();
    }
    return `
<footer class="site-footer">
  <div class="site-footer__wash" aria-hidden="true"></div>
  <div class="site-footer__inner">
    <div class="site-footer__brand">
      <a class="footer-logo" href="${withRoot("/")}">
        <img src="${withRoot("/assets/img/apg_logo_white.png")}" alt="Ascent Performance Group" width="220" height="80">
      </a>
      <p class="footer-tagline">Travel Managed. Performance Delivered.</p>
    </div>

    <nav class="footer-nav" aria-label="Footer">
      <div class="footer-nav__col">
        <p class="footer-nav__heading">Explore</p>
        <ul class="footer-nav__list">
          <li><a href="${withRoot("/experiences/")}">Experiences</a></li>
          <li><a href="${withRoot("/what-we-do/")}">What We Do</a></li>
          <li><a href="${withRoot("/programs/")}">Programs</a></li>
          <li><a href="${withRoot("/services/")}">Services</a></li>
          <li><a href="${withRoot("/industries/")}">Industries</a></li>
        </ul>
      </div>
      <div class="footer-nav__col">
        <p class="footer-nav__heading">Company</p>
        <ul class="footer-nav__list">
          <li><a href="${withRoot("/about-us/")}">About</a></li>
          <li><a href="${withRoot("/client-testimonials/")}">Testimonials</a></li>
          <li><a href="${withRoot("/careers/")}">Careers</a></li>
          <li><a href="${withRoot("/contact/")}">Contact</a></li>
        </ul>
      </div>
      <div class="footer-nav__col">
        <p class="footer-nav__heading">Resources</p>
        <ul class="footer-nav__list">
          <li><a href="${withRoot("/insights-hub/")}">Insights</a></li>
          <li><a href="${withRoot("/trip-cost-calculator/")}">Travel Budget Calculator</a></li>
          <li><a href="${withRoot("/plan-a-program/")}">Plan a Program</a></li>
        </ul>
      </div>
    </nav>

    <div class="footer-socials" aria-label="Social">
      <a href="https://bo.linkedin.com/company/ascent-performance-group" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">${icon.linkedin}</a>
      <a href="https://www.instagram.com/ascentperformancegroup/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">${icon.instagram}</a>
      <a href="https://www.facebook.com/ascentperformancegroup/" aria-label="Facebook" target="_blank" rel="noopener noreferrer">${icon.facebook}</a>
    </div>
  </div>

  <div class="site-footer__bottom">
    <div class="site-footer__bottom-inner">
      <p class="footer-copy">© ${new Date().getFullYear()} Ascent Performance Group. All rights reserved.</p>
      <p class="footer-credit">Website Built by <a href="http://www.ontheoutskirt.com/" target="_blank" rel="noopener noreferrer">On The Outskirt Marketing Co.</a></p>
    </div>
  </div>
</footer>`;
  }

  const headerMount = document.getElementById("site-header");
  const footerMount = document.getElementById("site-footer");
  if (headerMount) headerMount.outerHTML = headerHTML();
  if (footerMount) footerMount.outerHTML = footerHTML();

  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const brandsItem = document.querySelector(".nav-item--brands");
  const brandsTrigger = document.querySelector("#brands-trigger");
  const desktopQuery = window.matchMedia("(min-width: 981px)");
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let brandsCloseTimer = 0;
  let suppressBrandsFocusOpen = false;
  let brandsPointerFocus = false;

  const isDesktopNav = () => desktopQuery.matches;
  const canHoverOpen = () => isDesktopNav() && hoverQuery.matches;

  function setMobileOpen(open) {
    nav?.classList.toggle("is-mobile-open", open);
    toggle?.setAttribute("aria-expanded", open ? "true" : "false");
    toggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open) setBrandsOpen(false);
  }

  function setBrandsOpen(open) {
    window.clearTimeout(brandsCloseTimer);
    brandsItem?.classList.toggle("is-open", open);
    brandsTrigger?.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function scheduleBrandsClose() {
    window.clearTimeout(brandsCloseTimer);
    brandsCloseTimer = window.setTimeout(() => setBrandsOpen(false), 140);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (brandsItem?.classList.contains("is-open")) {
      suppressBrandsFocusOpen = true;
      setBrandsOpen(false);
      brandsTrigger?.focus();
      window.requestAnimationFrame(() => {
        suppressBrandsFocusOpen = false;
      });
      return;
    }
    setMobileOpen(false);
  });

  toggle?.addEventListener("click", () => {
    setMobileOpen(!nav?.classList.contains("is-mobile-open"));
  });

  brandsTrigger?.addEventListener("pointerdown", () => {
    brandsPointerFocus = true;
  });

  brandsTrigger?.addEventListener("click", (event) => {
    event.stopPropagation();
    brandsPointerFocus = false;
    const open = brandsItem?.classList.contains("is-open");
    if (canHoverOpen() && event.detail > 0 && open) {
      setBrandsOpen(true);
      return;
    }
    setBrandsOpen(!open);
  });

  brandsItem?.addEventListener("mouseenter", () => {
    if (canHoverOpen()) setBrandsOpen(true);
  });

  brandsItem?.addEventListener("mouseleave", () => {
    if (canHoverOpen()) scheduleBrandsClose();
  });

  brandsItem?.addEventListener("focusin", () => {
    if (suppressBrandsFocusOpen || brandsPointerFocus) return;
    setBrandsOpen(true);
  });

  brandsItem?.addEventListener("focusout", (event) => {
    if (!brandsItem.contains(event.relatedTarget)) setBrandsOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!brandsItem?.contains(event.target)) setBrandsOpen(false);
  });

  desktopQuery.addEventListener("change", () => {
    setMobileOpen(false);
    setBrandsOpen(false);
  });
})();
