const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..", "insights-hub");
const files = [];
function walk(d) {
  for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.name.endsWith(".html")) files.push(p);
  }
}
walk(root);
const issues = [];
for (const f of files) {
  const html = fs.readFileSync(f, "utf8");
  const rel = path.relative(root, f);
  if (/[\u2014\u2013]|&mdash;|&ndash;|&#8212;|&#8211;/.test(html))
    issues.push([rel, "dash"]);
  if (/wp-block|soliloquy|elementor|jetpack|noscript/i.test(html))
    issues.push([rel, "wp-cruft"]);
  if (/wp-content\/uploads/i.test(html)) issues.push([rel, "hotlink"]);
  if (/data-drop-upload/.test(html)) issues.push([rel, "drop-upload"]);
}
console.log("files", files.length);
console.log("issues", issues.length);
issues.slice(0, 40).forEach((i) => console.log(i.join(" | ")));
const sample = fs.readFileSync(
  path.join(root, "what-is-a-sales-incentive-program", "index.html"),
  "utf8"
);
const m = sample.match(/datetime="([^"]+)">([^<]+)/);
console.log("date check", m && m.slice(1));
const feat = sample.match(/ia-feature[\s\S]*?src="([^"]+)"/);
console.log("feat", feat && feat[1]);
const attr = sample.match(/Amelia Boren[\s\S]{0,80}/);
console.log("attr", attr && attr[0]);
