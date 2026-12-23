/**
 * Port live WP Insights posts into local insights-hub pages.
 * Usage: node scripts/port-insights.js
 */
const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

const ROOT = path.resolve(__dirname, "..");
const POSTS_JSON =
  process.env.APG_POSTS_JSON ||
  path.join(process.env.TEMP || "/tmp", "apg-posts.json");
const IMG_DIR = path.join(ROOT, "assets", "img", "insights");
const HUB_DIR = path.join(ROOT, "insights-hub");
const SITE = "https://www.ascentperformancegroup.com";

function decodeEntities(str) {
  return String(str || "")
    .replace(/&#8217;|&rsquo;|’/g, "'")
    .replace(/&#8216;|&lsquo;|‘/g, "'")
    .replace(/&#8220;|&ldquo;|“/g, '"')
    .replace(/&#8221;|&rdquo;|”/g, '"')
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&#8230;|&hellip;/g, "...")
    .replace(/&nbsp;/g, " ")
    .replace(/&#160;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

function stripDashes(str) {
  return String(str || "")
    // Number / percent ranges: 80–200% -> 80-200%
    .replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, "$1-$2")
    .replace(/(\d)\s*(?:&ndash;|&mdash;|&#8211;|&#8212;)\s*(\d)/g, "$1-$2")
    // Attribution dashes before a proper name
    .replace(/(<\/?(?:strong|em|cite)[^>]*>)?\s*[\u2014\u2013]\s*(?=[A-Z])/g, "$1 ")
    // Sentence dashes -> comma
    .replace(/\s*\u2014\s*|\s*&mdash;\s*|\s*&#8212;\s*/g, ", ")
    .replace(/\s*\u2013\s*|\s*&ndash;\s*|\s*&#8211;\s*/g, ", ")
    .replace(/[\u2010\u2011]/g, "-")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/,\s*\./g, ".")
    .replace(/\s{2,}/g, " ");
}

function stripTags(html) {
  return decodeEntities(String(html || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function escAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatDate(iso) {
  const day = String(iso).slice(0, 10);
  const [y, m, d] = day.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${months[m - 1]} ${d}, ${y}`;
}

function slugifyFile(url) {
  const u = new URL(url);
  const base = path.basename(u.pathname).toLowerCase();
  return base.replace(/[^a-z0-9._-]+/g, "-");
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
      resolve({ dest, skipped: true });
      return;
    }
    const mod = url.startsWith("https") ? https : http;
    const req = mod.get(
      url,
      {
        headers: {
          "User-Agent": "APG-Insights-Port/1.0",
          Accept: "image/*,*/*",
        },
        timeout: 60000,
      },
      (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          download(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        const out = fs.createWriteStream(dest);
        res.pipe(out);
        out.on("finish", () => out.close(() => resolve({ dest, skipped: false })));
        out.on("error", reject);
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Timeout ${url}`));
    });
  });
}

function featuredUrl(post) {
  const media =
    post._embedded &&
    post._embedded["wp:featuredmedia"] &&
    post._embedded["wp:featuredmedia"][0];
  if (!media) return "";
  const sizes = (media.media_details && media.media_details.sizes) || {};
  return (
    (sizes.large && sizes.large.source_url) ||
    (sizes.medium_large && sizes.medium_large.source_url) ||
    media.source_url ||
    ""
  );
}

function categories(post) {
  const terms =
    (post._embedded &&
      post._embedded["wp:term"] &&
      post._embedded["wp:term"][0]) ||
    [];
  return terms
    .map((t) => decodeEntities(t.name).replace(/&amp;/g, "&"))
    .filter(Boolean);
}

function primaryCategory(cats) {
  return cats[0] || "Insights";
}

const CATEGORY_SLUGS = {
  "Destination Ideas": "destination-ideas",
  "Workforce & Motivation": "workforce-motivation",
  "Meetings & Events Insights": "meetings-events-insights",
  "Meetings & Event Insights": "meetings-events-insights",
  "Industry & Program Spotlights": "industry-program-spotlights",
  "Incentive Strategy & Program Design": "incentive-strategy-program-design",
};

function categorySlugs(cats) {
  return (cats || [])
    .map((name) => CATEGORY_SLUGS[name])
    .filter(Boolean)
    .join(" ");
}

function authorName(post) {
  const author =
    post._embedded &&
    post._embedded.author &&
    post._embedded.author[0];
  const name = author && author.name ? stripDashes(decodeEntities(author.name)) : "";
  return name.trim();
}

/** Drop the first body figure/img (usually duplicates the hero feature). */
function removeFirstBodyImage(html) {
  let out = String(html || "");
  const figRe = /<figure>[\s\S]*?<\/figure>/i;
  if (figRe.test(out)) {
    out = out.replace(figRe, "");
  } else {
    out = out.replace(/<p>\s*<img\b[^>]*>\s*<\/p>/i, "");
    out = out.replace(/<img\b[^>]*>/i, "");
  }
  return out
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatByline(author, dateIso) {
  const dateLabel = formatDate(dateIso);
  const time = `<time datetime="${String(dateIso).slice(0, 10)}">${escHtml(dateLabel)}</time>`;
  if (author) {
    return `By ${escHtml(author)} <span aria-hidden="true">·</span> ${time}`;
  }
  return time;
}

function rewriteInternalLinks(html, slugSet) {
  return html.replace(
    /href=(["'])(https?:\/\/(?:www\.)?ascentperformancegroup\.com\/([^"'#?]+))(?:\/)?(?:\?[^"'#]*)?(#[^"']*)?\1/gi,
    (match, q, full, pathPart, hash) => {
      const clean = String(pathPart || "")
        .replace(/\/+$/, "")
        .toLowerCase();
      if (!clean || clean === "insights-hub") {
        return `href=${q}../../insights-hub/${hash || ""}${q}`;
      }
      // Article slug at site root
      if (slugSet.has(clean) && !clean.includes("/")) {
        return `href=${q}../${clean}/${hash || ""}${q}`;
      }
      // Keep other site URLs absolute (services, programs, etc.)
      return match;
    }
  );
}

function extractImgs(htmlFragment, imageMap, assetPrefix) {
  const imgs = [];
  const re = /<img\b[^>]*>/gi;
  let m;
  while ((m = re.exec(htmlFragment))) {
    const tag = m[0];
    const srcM = tag.match(/\ssrc=["']([^"']+)["']/i);
    const altM = tag.match(/\salt=["']([^"']*)["']/i);
    const wM = tag.match(/\swidth=["']([^"']+)["']/i);
    const hM = tag.match(/\sheight=["']([^"']+)["']/i);
    let src = srcM ? srcM[1].replace(/&amp;/g, "&") : "";
    if (src && imageMap[src]) src = assetPrefix + imageMap[src];
    else if (src && imageMap[src.split("?")[0]])
      src = assetPrefix + imageMap[src.split("?")[0]];
    if (!src) continue;
    const alt = altM ? escAttr(decodeEntities(altM[1])) : "";
    const wh =
      (wM ? ` width="${escAttr(wM[1])}"` : "") +
      (hM ? ` height="${escAttr(hM[1])}"` : "");
    imgs.push(
      `<img src="${escAttr(src)}" alt="${alt}"${wh} loading="lazy">`
    );
  }
  return imgs.join("\n");
}

function cleanBodyHtml(raw, slugSet, imageMap, assetPrefix) {
  let html = String(raw || "");

  // Remove scripts, styles, forms, noscript
  html = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<style[\s\S]*?<\/style>/gi, "");
  html = html.replace(/<form[\s\S]*?<\/form>/gi, "");
  html = html.replace(/<noscript[\s\S]*?<\/noscript>/gi, "");

  // Soliloquy / cover / gallery wrappers: keep images only
  html = html.replace(
    /<(div|aside|section)[^>]*(class|id)=["'][^"']*(soliloquy|wp-block-cover|wp-block-gallery|related|share|jetpack|social|newsletter|cta-box)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi,
    (_, __, ___, inner) => {
      const imgs = extractImgs(inner, imageMap, assetPrefix);
      return imgs ? `<figure>${imgs}</figure>` : "";
    }
  );

  // Unwrap figure links that only wrap images
  html = html.replace(/<a[^>]*>\s*(<img[^>]+>)\s*<\/a>/gi, "$1");

  // Clean class/id/data/style noise from tags while keeping semantic ones
  html = html.replace(
    /<(p|h[1-6]|ul|ol|li|blockquote|figure|figcaption|strong|em|a|img|br|hr)(\s[^>]*)?>/gi,
    (full, tag, attrs) => {
      attrs = attrs || "";
      if (tag.toLowerCase() === "img") {
        const srcM = attrs.match(/\ssrc=["']([^"']+)["']/i);
        const altM = attrs.match(/\salt=["']([^"']*)["']/i);
        const wM = attrs.match(/\swidth=["']([^"']+)["']/i);
        const hM = attrs.match(/\sheight=["']([^"']+)["']/i);
        let src = srcM ? srcM[1].replace(/&amp;/g, "&") : "";
        if (src && imageMap[src]) {
          src = assetPrefix + imageMap[src];
        } else if (src && imageMap[src.split("?")[0]]) {
          src = assetPrefix + imageMap[src.split("?")[0]];
        }
        const alt = altM ? escAttr(decodeEntities(altM[1])) : "";
        const wh =
          (wM ? ` width="${escAttr(wM[1])}"` : "") +
          (hM ? ` height="${escAttr(hM[1])}"` : "");
        if (!src) return "";
        return `<img src="${escAttr(src)}" alt="${alt}"${wh} loading="lazy">`;
      }
      if (tag.toLowerCase() === "a") {
        const hrefM = attrs.match(/\shref=["']([^"']+)["']/i);
        const href = hrefM ? hrefM[1] : "#";
        // Drop empty / media-only upload links with no text (handled later)
        if (/wp-content\/uploads/i.test(href)) return "<a data-drop-upload href=\"#\">";
        return `<a href="${escAttr(href)}">`;
      }
      return `<${tag.toLowerCase()}>`;
    }
  );

  // Remove leftover non-semantic wrappers
  html = html.replace(/<\/?(?:div|span|section|aside)[^>]*>/gi, "");

  // Drop upload links (empty or wrapping leftover text) and empty headings
  html = html.replace(/<a data-drop-upload[^>]*>[\s\S]*?<\/a>/gi, "");
  html = html.replace(/<h([1-6])>\s*<\/h\1>/gi, "");
  html = html.replace(/<p>\s*<\/p>/gi, "");
  html = html.replace(/<figure>\s*<\/figure>/gi, "");
  html = html.replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, "");
  html = html.replace(/\s*<br\s*\/?>\s*/gi, " ");

  // Fix WP links that split words: </a>s -> s</a>
  html = html.replace(/<\/a>([a-z]+)/g, "$1</a>");

  // Promote h4 used as section heads to h3
  html = html.replace(/<h4>/gi, "<h3>").replace(/<\/h4>/gi, "</h3>");

  html = html.replace(/\n{3,}/g, "\n\n");
  html = rewriteInternalLinks(html, slugSet);
  html = stripDashes(decodeEntities(html));

  // Rewrite remaining contact/about CTAs to local pages when obvious
  html = html.replace(
    /href=(["'])https?:\/\/(?:www\.)?ascentperformancegroup\.com\/(?:contact-us|contact)\/?\1/gi,
    'href=$1../../contact/$1'
  );
  html = html.replace(
    /href=(["'])https?:\/\/(?:www\.)?ascentperformancegroup\.com\/?(?:\1|#)/gi,
    'href=$1../../$1'
  );

  return html.trim();
}

function collectBodyImageUrls(html) {
  const urls = new Set();
  const re =
    /https?:\/\/(?:www\.)?ascentperformancegroup\.com\/wp-content\/uploads\/[^"'\\\s>]+/gi;
  let m;
  while ((m = re.exec(html))) {
    urls.add(m[0].replace(/&amp;/g, "&").split("?")[0]);
  }
  return [...urls];
}

function pageShell({
  title,
  description,
  root,
  cssExtra,
  extraScripts,
  bodyClass,
  mainHtml,
  canonicalPath,
}) {
  const cssV = "20261223insights4";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escAttr(description)}">
  <meta property="og:title" content="${escAttr(title)}">
  <meta property="og:description" content="${escAttr(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ascent Performance Group">
  <link rel="icon" href="${root}assets/img/favicon-32x32.webp" sizes="32x32" type="image/webp">
  <link rel="icon" href="${root}assets/img/favicon-192x192.webp" sizes="192x192" type="image/webp">
  <link rel="apple-touch-icon" href="${root}assets/img/favicon-180x180.webp">
  <meta name="msapplication-TileImage" content="${root}assets/img/favicon-270x270.webp">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="${root}assets/fonts/AlternateGotNo1D-Regular.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="${root}assets/css/site.css?v=20261223reveal3">
  <link rel="stylesheet" href="${root}assets/css/design-a.css?v=20261223footer2">
  <link rel="stylesheet" href="${root}assets/css/insights.css?v=${cssV}">
${cssExtra || ""}</head>
<body class="is-design-a ${bodyClass}" data-root="${root}">
  <div id="site-header"></div>
${mainHtml}
  <div id="site-footer"></div>
  <script src="${root}assets/js/site.js?v=20261223footer2"></script>
${extraScripts || ""}</body>
</html>
`;
}

async function main() {
  if (!fs.existsSync(POSTS_JSON)) {
    console.error("Missing posts JSON:", POSTS_JSON);
    process.exit(1);
  }

  const posts = JSON.parse(fs.readFileSync(POSTS_JSON, "utf8"));
  if (!Array.isArray(posts) || !posts.length) {
    console.error("No posts found");
    process.exit(1);
  }

  fs.mkdirSync(IMG_DIR, { recursive: true });
  fs.mkdirSync(path.join(IMG_DIR, "body"), { recursive: true });
  fs.mkdirSync(HUB_DIR, { recursive: true });

  const slugSet = new Set(posts.map((p) => p.slug));
  const catalog = [];
  const failures = [];
  const imageMap = {}; // remote url -> relative path from assets/img/insights/

  console.log(`Porting ${posts.length} articles...`);

  // Download featured images first (preferred mapping for shared URLs)
  const featuredBySlug = {};
  for (const post of posts) {
    const feat = featuredUrl(post);
    if (!feat) continue;
    const name = `${post.slug}${path.extname(new URL(feat).pathname) || ".jpg"}`;
    const dest = path.join(IMG_DIR, name);
    try {
      await download(feat, dest);
      featuredBySlug[post.slug] = name;
      // Do not put featured URLs into global imageMap yet; body may share URL
    } catch (err) {
      console.warn("Featured image failed:", post.slug, err.message);
      failures.push({
        slug: post.slug,
        type: "featured-image",
        error: err.message,
      });
    }
  }

  // Download body images
  for (const post of posts) {
    const bodyUrls = collectBodyImageUrls(post.content.rendered);
    for (const url of bodyUrls) {
      const name = slugifyFile(url);
      const dest = path.join(IMG_DIR, "body", name);
      const rel = `body/${name}`;
      try {
        await download(url, dest);
        imageMap[url] = rel;
        imageMap[url.split("?")[0]] = rel;
      } catch (err) {
        const full = url.replace(
          /-\d+x\d+(?=\.(?:jpe?g|png|webp|gif)$)/i,
          ""
        );
        if (full !== url) {
          try {
            await download(full, dest);
            imageMap[url] = rel;
            imageMap[full] = rel;
            continue;
          } catch (_) {}
        }
        console.warn("Body image failed:", url, err.message);
      }
    }
  }

  for (const post of posts) {
    const title = stripDashes(decodeEntities(stripTags(post.title.rendered)));
    const cats = categories(post);
    const category = primaryCategory(cats);
    const excerptRaw = stripDashes(
      decodeEntities(
        stripTags(post.excerpt.rendered).replace(/\[[^\]]*\]/g, "")
      )
    );
    const excerpt =
      excerptRaw.length > 180
        ? excerptRaw.slice(0, 177).replace(/\s+\S*$/, "") + "..."
        : excerptRaw;
    const yoast = post.yoast_head_json || {};
    const metaTitle = stripDashes(
      decodeEntities(yoast.title || `${title} | Ascent Performance Group`)
    );
    const metaDesc = stripDashes(
      decodeEntities(
        yoast.description ||
          excerpt ||
          `Insights from Ascent Performance Group on ${title}.`
      )
    );

    const localFeat = featuredBySlug[post.slug] || "";
    const author = authorName(post);

    const body = removeFirstBodyImage(
      cleanBodyHtml(
        post.content.rendered,
        slugSet,
        imageMap,
        "../../assets/img/insights/"
      )
    );

    const articleDir = path.join(HUB_DIR, post.slug);
    fs.mkdirSync(articleDir, { recursive: true });

    const heroImg = localFeat
      ? `../../assets/img/insights/${localFeat}`
      : "";

    const mainHtml = `  <main class="insights-article" id="content">
    <section class="ia-hero" aria-labelledby="ia-title">
      <div class="ia-hero__inner">
        <p class="ia-eyebrow"><a href="../">Insights</a><span aria-hidden="true"> / </span>${escHtml(category)}</p>
        <h1 id="ia-title">${escHtml(title)}</h1>
        <p class="ia-meta">${formatByline(author, post.date)}</p>
      </div>
    </section>
${
  heroImg
    ? `    <figure class="ia-feature">
      <img src="${escAttr(heroImg)}" alt="" width="1200" height="675" fetchpriority="high">
    </figure>`
    : ""
}
    <article class="ia-body">
      <div class="ia-body__inner">
${body}
      </div>
    </article>
    <section class="ia-more" aria-label="More insights">
      <div class="ia-more__inner">
        <a class="ia-back" href="../">All Insights</a>
        <a class="da-hero__cta" href="../../create-an-experience/">Let's Create an Experience</a>
      </div>
    </section>
  </main>`;

    const html = pageShell({
      title: metaTitle,
      description: metaDesc,
      root: "../../",
      bodyClass: "insights-article-page",
      mainHtml,
      canonicalPath: `/insights-hub/${post.slug}/`,
    });

    fs.writeFileSync(path.join(articleDir, "index.html"), html, "utf8");

    catalog.push({
      slug: post.slug,
      title,
      author,
      date: post.date.slice(0, 10),
      dateLabel: formatDate(post.date),
      category,
      categories: cats,
      excerpt,
      image: localFeat ? `../assets/img/insights/${localFeat}` : "",
      href: `./${post.slug}/`,
    });

    console.log("OK", post.slug);
  }

  // Hub page
  const cards = catalog
    .map(
      (a) => `        <article class="ih-card" data-ih-card data-categories="${escAttr(
        categorySlugs(a.categories)
      )}">
          <a class="ih-card__link" href="${escAttr(a.href)}">
            <figure class="ih-card__media">
              ${
                a.image
                  ? `<img src="${escAttr(a.image)}" alt="" width="640" height="420" loading="lazy">`
                  : `<span class="ih-card__placeholder" aria-hidden="true"></span>`
              }
            </figure>
            <div class="ih-card__copy">
              <p class="ih-card__meta">${
                a.author
                  ? `<span class="ih-card__author">${escHtml(a.author)}</span><span aria-hidden="true">·</span>`
                  : ""
              }<time datetime="${a.date}">${escHtml(a.dateLabel)}</time></p>
              <h2 class="ih-card__title">${escHtml(a.title)}</h2>
              <p class="ih-card__excerpt">${escHtml(a.excerpt)}</p>
              <span class="ih-card__cta">Read article <span aria-hidden="true">→</span></span>
            </div>
          </a>
        </article>`
    )
    .join("\n");

  const hubMain = `  <main class="insights-hub" id="content">
    <section class="ih-hero" aria-labelledby="ih-title">
      <div class="ih-hero__inner">
        <p class="ih-eyebrow">Insights Hub</p>
        <h1 id="ih-title">Insights, Ideas &amp; Program Expertise</h1>
        <p class="ih-lead">Expert frameworks, destination ideas, and practical strategies for designing incentive travel and corporate experiences that drive performance.</p>
      </div>
    </section>

    <section class="ih-list" aria-label="All insights articles">
      <div class="ih-list__inner">
        <div class="ih-topics" aria-label="Browse insights by category">
          <button class="ih-topic" type="button" data-ih-topic="destination-ideas" aria-pressed="false">
            <span class="ih-topic__image" style="background-image: url('../assets/img/insights/hub/destination-ideas.png');"></span>
            <span class="ih-topic__overlay" aria-hidden="true"></span>
            <span class="ih-topic__copy">
              <span class="ih-topic__title">Destination Ideas</span>
              <span class="ih-topic__browse">Browse <span aria-hidden="true">→</span></span>
            </span>
          </button>
          <button class="ih-topic" type="button" data-ih-topic="workforce-motivation" aria-pressed="false">
            <span class="ih-topic__image" style="background-image: url('../assets/img/insights/hub/workforce-motivation.png');"></span>
            <span class="ih-topic__overlay" aria-hidden="true"></span>
            <span class="ih-topic__copy">
              <span class="ih-topic__title">Workforce &amp; Motivation</span>
              <span class="ih-topic__browse">Browse <span aria-hidden="true">→</span></span>
            </span>
          </button>
          <button class="ih-topic" type="button" data-ih-topic="meetings-events-insights" aria-pressed="false">
            <span class="ih-topic__image" style="background-image: url('../assets/img/insights/hub/meetings-events-insights.png');"></span>
            <span class="ih-topic__overlay" aria-hidden="true"></span>
            <span class="ih-topic__copy">
              <span class="ih-topic__title">Meetings &amp; Event Insights</span>
              <span class="ih-topic__browse">Browse <span aria-hidden="true">→</span></span>
            </span>
          </button>
          <button class="ih-topic ih-topic--wide" type="button" data-ih-topic="industry-program-spotlights" aria-pressed="false">
            <span class="ih-topic__image" style="background-image: url('../assets/img/insights/hub/industry-program-spotlights.png');"></span>
            <span class="ih-topic__overlay" aria-hidden="true"></span>
            <span class="ih-topic__copy">
              <span class="ih-topic__title">Industry &amp; Program Spotlights</span>
              <span class="ih-topic__browse">Browse <span aria-hidden="true">→</span></span>
            </span>
          </button>
          <button class="ih-topic ih-topic--wide" type="button" data-ih-topic="incentive-strategy-program-design" aria-pressed="false">
            <span class="ih-topic__image" style="background-image: url('../assets/img/insights/hub/incentive-strategy-program-design.png');"></span>
            <span class="ih-topic__overlay" aria-hidden="true"></span>
            <span class="ih-topic__copy">
              <span class="ih-topic__title">Incentive Strategy &amp; Program Design</span>
              <span class="ih-topic__browse">Browse <span aria-hidden="true">→</span></span>
            </span>
          </button>
        </div>

        <div class="ih-filters" id="ih-filters">
          <div class="ih-filters__group" role="group" aria-label="Filter by category">
            <p class="ih-filters__label" id="ih-filter-label">Quick Filters</p>
            <div class="ih-filters__chips" aria-labelledby="ih-filter-label">
              <button class="ih-filter is-active" type="button" data-ih-category="all" aria-pressed="true">All</button>
              <button class="ih-filter" type="button" data-ih-category="destination-ideas" aria-pressed="false">Destination Ideas</button>
              <button class="ih-filter" type="button" data-ih-category="workforce-motivation" aria-pressed="false">Workforce &amp; Motivation</button>
              <button class="ih-filter" type="button" data-ih-category="meetings-events-insights" aria-pressed="false">Meetings &amp; Event Insights</button>
              <button class="ih-filter" type="button" data-ih-category="industry-program-spotlights" aria-pressed="false">Industry &amp; Program Spotlights</button>
              <button class="ih-filter" type="button" data-ih-category="incentive-strategy-program-design" aria-pressed="false">Incentive Strategy &amp; Program Design</button>
            </div>
          </div>
        </div>

        <p class="ih-count" id="ih-count">${catalog.length} articles</p>
        <div class="ih-grid">
${cards}
        </div>
        <p class="ih-empty" id="ih-empty" hidden>No resources found for that category.</p>
      </div>
    </section>

    <section class="ih-close" aria-labelledby="ih-close-title">
      <div class="ih-close__inner">
        <h2 id="ih-close-title">Ready to Put Insight Into Action?</h2>
        <p>Tell us about your goals. We will help you design an experience worth earning.</p>
        <a class="da-hero__cta" href="../create-an-experience/">Let's Create an Experience</a>
      </div>
    </section>
  </main>`;

  const hubHtml = pageShell({
    title: "Incentive Travel Insights & Ideas | Ascent Performance Group",
    description:
      "Explore Ascent Performance Group insights on destination ideas, employee motivation, meetings and events, incentive strategy, and program design.",
    root: "../",
    bodyClass: "insights-hub-page",
    mainHtml: hubMain,
    extraScripts:
      '  <script src="../assets/js/insights.js?v=20261223insights5"></script>\n',
    canonicalPath: "/insights-hub/",
  });

  fs.writeFileSync(path.join(HUB_DIR, "index.html"), hubHtml, "utf8");
  fs.writeFileSync(
    path.join(HUB_DIR, "catalog.json"),
    JSON.stringify(catalog, null, 2),
    "utf8"
  );

  console.log("\nDone.");
  console.log("Articles:", catalog.length);
  console.log("Failures:", failures.length);
  if (failures.length) console.log(JSON.stringify(failures, null, 2));
  console.log(
    "Slugs:\n" + catalog.map((a) => `- ${a.slug}`).join("\n")
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
