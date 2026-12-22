(function () {
  const buttons = Array.from(document.querySelectorAll("[data-ih-category]"));
  const cards = Array.from(document.querySelectorAll("[data-ih-card]"));
  const countEl = document.getElementById("ih-count");
  const empty = document.getElementById("ih-empty");

  if (!buttons.length || !cards.length) return;

  let category = "all";

  function setPressed(value) {
    buttons.forEach((button) => {
      const active = button.getAttribute("data-ih-category") === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function updateCount(visible) {
    if (!countEl) return;
    countEl.textContent = visible === 1 ? "1 article" : visible + " articles";
  }

  function applyFilter() {
    let visible = 0;

    cards.forEach((card) => {
      const categories = (card.getAttribute("data-categories") || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const match =
        category === "all" || categories.indexOf(category) !== -1;
      card.hidden = !match;
      if (match) visible += 1;
    });

    setPressed(category);
    updateCount(visible);
    if (empty) empty.hidden = visible !== 0;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      category = button.getAttribute("data-ih-category") || "all";
      applyFilter();
    });
  });

  applyFilter();
})();
