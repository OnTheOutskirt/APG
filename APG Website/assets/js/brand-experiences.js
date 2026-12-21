(function () {
  var mount = document.querySelector("[data-brand-exp-grid]");
  if (!mount || !window.APG_EXPERIENCES) return;

  var brand = mount.getAttribute("data-brand-exp-grid") || "apg";
  var limit = Number(mount.getAttribute("data-brand-exp-limit") || "6");
  var empty = document.querySelector("[data-brand-exp-empty]");
  var root = document.body.getAttribute("data-root") || "../";

  function rootPath(path) {
    if (!path || path.indexOf("http") === 0 || path.indexOf("//") === 0) return path;
    return root + path;
  }

  function cardMarkup(item) {
    return (
      '<li>' +
      '<a class="exp-card" href="' +
      rootPath(item.href) +
      '">' +
      '<span class="exp-card__media">' +
      '<img src="' +
      rootPath(item.image) +
      '" alt="' +
      item.alt.replace(/"/g, "&quot;") +
      '" width="768" height="1024" loading="lazy">' +
      "</span>" +
      '<span class="exp-card__meta">' +
      '<span class="exp-card__place">' +
      item.place +
      "</span>" +
      '<span class="exp-card__title">' +
      item.title +
      "</span>" +
      '<span class="exp-card__row">' +
      '<span class="exp-card__type">' +
      item.type +
      "</span>" +
      '<span class="exp-card__arrow" aria-hidden="true"></span>' +
      "</span>" +
      "</span>" +
      "</a>" +
      "</li>"
    );
  }

  var items = window.APG_EXPERIENCES.filter(function (item) {
    return item.brands && item.brands.indexOf(brand) !== -1;
  }).slice(0, limit);

  if (!items.length) {
    mount.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }

  mount.innerHTML = items.map(cardMarkup).join("");
  if (empty) empty.hidden = true;
})();