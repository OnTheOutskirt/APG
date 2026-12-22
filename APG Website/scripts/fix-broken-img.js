const fs = require("fs");
const path = require("path");
const https = require("https");

const posts = JSON.parse(
  fs.readFileSync(path.join(process.env.TEMP, "apg-posts.json"), "utf8")
);
const p = posts.find((x) => x.slug === "what-is-a-sales-incentive-program");
const urls = [
  ...p.content.rendered.matchAll(
    /https?:\/\/[^"'\\\s>]+(?:Increase|increase)[^"'\\\s>]*/gi
  ),
].map((m) => m[0].replace(/&amp;/g, "&"));
console.log("urls", urls);

const body = fs
  .readdirSync("assets/img/insights/body")
  .filter((f) => /increase/i.test(f));
console.log("local", body);
body.forEach((f) => {
  const s = fs.statSync(path.join("assets/img/insights/body", f)).size;
  console.log(f, s);
});

function get(url) {
  return new Promise((resolve) => {
    https
      .get(url, { headers: { "User-Agent": "APG" } }, (res) => {
        console.log(url, "->", res.statusCode, res.headers.location || "");
        res.resume();
        resolve(res.statusCode);
      })
      .on("error", (e) => {
        console.log(url, e.message);
        resolve(0);
      });
  });
}

(async () => {
  for (const u of urls) {
    await get(u);
    const full = u.replace(/-\d+x\d+(?=\.(?:jpe?g|png|webp|gif)$)/i, "");
    if (full !== u) await get(full);
  }
})();
