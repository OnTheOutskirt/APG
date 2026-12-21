(function () {
  const modal = document.getElementById("about-bio-modal");
  if (!modal) return;

  const dialog = modal.querySelector(".about-modal__dialog");
  const content = modal.querySelector(".about-modal__content");
  const nameEl = document.getElementById("about-bio-name");
  const titleEl = document.getElementById("about-bio-title");
  const textEl = document.getElementById("about-bio-text");
  const photoEl = document.getElementById("about-bio-photo");
  const linkedinEl = document.getElementById("about-bio-linkedin");
  const closeBtn = modal.querySelector("[data-bio-close]");
  const openers = Array.from(document.querySelectorAll("[data-bio-open]"));
  let lastFocus = null;
  let photoToken = 0;

  const focusableSelector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusable() {
    return Array.from(dialog.querySelectorAll(focusableSelector)).filter(
      (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
    );
  }

  function setPhoto(src, alt) {
    const nextSrc = src || "";
    const token = ++photoToken;

    photoEl.alt = alt || "";
    photoEl.classList.add("is-loading");

    const reveal = () => {
      if (token !== photoToken) return;
      photoEl.classList.remove("is-loading");
    };

    const showWhenReady = () => {
      if (token !== photoToken) return;

      if (typeof photoEl.decode === "function") {
        photoEl
          .decode()
          .catch(() => {})
          .finally(reveal);
        return;
      }

      reveal();
    };

    if (photoEl.getAttribute("src") === nextSrc && photoEl.complete && photoEl.naturalWidth > 0) {
      showWhenReady();
      return;
    }

    const onLoad = () => {
      photoEl.removeEventListener("load", onLoad);
      photoEl.removeEventListener("error", onError);
      showWhenReady();
    };

    const onError = () => {
      photoEl.removeEventListener("load", onLoad);
      photoEl.removeEventListener("error", onError);
      reveal();
    };

    photoEl.addEventListener("load", onLoad);
    photoEl.addEventListener("error", onError);
    photoEl.src = nextSrc;

    if (photoEl.complete && photoEl.naturalWidth > 0) {
      onLoad();
    }
  }

  function openModal(trigger) {
    const card = trigger.closest(".about-person");
    const copy = card ? card.querySelector(".about-person__copy") : null;
    const title = card ? card.querySelector(".about-person__title") : null;
    const sourceLink = copy ? copy.querySelector("a") : null;

    lastFocus = trigger;
    nameEl.textContent = trigger.dataset.bioName || "";
    titleEl.textContent = title ? title.textContent : "";
    textEl.replaceChildren();

    if (copy) {
      copy.querySelectorAll("p").forEach((paragraph) => {
        textEl.appendChild(paragraph.cloneNode(true));
      });
    }

    if (sourceLink) {
      linkedinEl.href = sourceLink.href;
      linkedinEl.hidden = false;
    } else {
      linkedinEl.hidden = true;
      linkedinEl.removeAttribute("href");
    }

    setPhoto(trigger.dataset.bioPhoto || "", trigger.dataset.bioName || "");
    dialog.scrollTop = 0;
    if (content) content.scrollTop = 0;
    modal.hidden = false;
    document.body.classList.add("about-modal-open");
    closeBtn.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("about-modal-open");
    if (lastFocus) lastFocus.focus();
  }

  openers.forEach((button) => {
    button.addEventListener("click", () => openModal(button));
  });

  closeBtn.addEventListener("click", closeModal);
  modal.querySelector("[data-bio-backdrop]").addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getFocusable();
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
