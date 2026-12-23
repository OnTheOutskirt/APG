(function () {
  const TOPICS = {
    all: true,
    "destination-ideas": true,
    "workforce-motivation": true,
    "meetings-events-insights": true,
    "industry-program-spotlights": true,
    "incentive-strategy-program-design": true,
  };

  const buttons = Array.from(document.querySelectorAll("[data-ih-category]"));
  const topics = Array.from(document.querySelectorAll("[data-ih-topic]"));
  const cards = Array.from(document.querySelectorAll("[data-ih-card]"));
  const countEl = document.getElementById("ih-count");
  const empty = document.getElementById("ih-empty");
  const filters = document.getElementById("ih-filters");

  if (!buttons.length || !cards.length) return;

  let category = readTopic();

  function readTopic() {
    const url = new URL(window.location.href);
    let topic = url.searchParams.get("topic") || "all";

    if (!url.searchParams.get("topic") && window.location.hash) {
      const raw = window.location.hash.replace("#", "").trim();
      if (raw) topic = raw;
    }

    return TOPICS[topic] ? topic : "all";
  }

  function setPressed(value) {
    buttons.forEach((button) => {
      const active = button.getAttribute("data-ih-category") === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    topics.forEach((topic) => {
      const active = topic.getAttribute("data-ih-topic") === value;
      topic.classList.toggle("is-active", active);
      topic.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function updateCount(visible) {
    if (!countEl) return;
    countEl.textContent = visible === 1 ? "1 article" : visible + " articles";
  }

  function updateURL() {
    const url = new URL(window.location.href);

    if (category && category !== "all") {
      url.searchParams.set("topic", category);
      url.hash = category;
    } else {
      url.searchParams.delete("topic");
      url.hash = "";
    }

    window.history.replaceState({}, "", url.toString());
  }

  function applyFilter() {
    let visible = 0;

    cards.forEach((card) => {
      const categories = (card.getAttribute("data-categories") || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const match = category === "all" || categories.indexOf(category) !== -1;
      card.hidden = !match;
      if (match) visible += 1;
    });

    setPressed(category);
    updateCount(visible);
    if (empty) empty.hidden = visible !== 0;
  }

  function selectCategory(value, scrollToFilters) {
    category = TOPICS[value] ? value : "all";
    applyFilter();
    updateURL();
    if (scrollToFilters && filters) {
      filters.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      selectCategory(button.getAttribute("data-ih-category") || "all", false);
    });
  });

  topics.forEach((topic) => {
    topic.addEventListener("click", () => {
      selectCategory(topic.getAttribute("data-ih-topic") || "all", true);
    });
  });

  window.addEventListener("popstate", () => {
    category = readTopic();
    applyFilter();
  });

  applyFilter();
  if (category !== "all") updateURL();
})();
