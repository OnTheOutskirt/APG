(function () {
  const programButtons = Array.from(document.querySelectorAll("[data-exp-program]"));
  const regionButtons = Array.from(document.querySelectorAll("[data-exp-region]"));
  const cards = Array.from(document.querySelectorAll("[data-exp-card]"));
  const empty = document.getElementById("exp-empty");

  if (!programButtons.length || !cards.length) return;

  let program = "all";
  let region = "";

  function setPressed(buttons, attr, value) {
    buttons.forEach((button) => {
      const active = button.getAttribute(attr) === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyFilters() {
    let visible = 0;

    cards.forEach((card) => {
      const programMatch = program === "all" || card.getAttribute("data-program") === program;
      const regionMatch = !region || card.getAttribute("data-region") === region;
      const match = programMatch && regionMatch;
      card.hidden = !match;
      if (match) visible += 1;
    });

    setPressed(programButtons, "data-exp-program", program);
    setPressed(regionButtons, "data-exp-region", region);

    if (empty) empty.hidden = visible !== 0;
  }

  programButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.getAttribute("data-exp-program") || "all";
      program = next;
      if (next === "all") region = "";
      applyFilters();
    });
  });

  regionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.getAttribute("data-exp-region") || "";
      region = region === next ? "" : next;
      applyFilters();
    });
  });
})();
