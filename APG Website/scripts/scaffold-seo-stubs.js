/**
 * One-shot generator for SEO stub pages (headings/structure only).
 * IA: cleaner nested paths (no /services/ or /programs/ hubs).
 * - Services: /<service-slug>/
 * - Topics: /<service-slug>/<topic-slug>/
 * - Industries: /industries/<slug>/
 * What We Do is the hub; these pages stay out of primary nav.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

const services = [
  {
    slug: "group-incentive-travel",
    title: "Group Incentive Travel",
    metaTitle: "Group Incentive Travel | Ascent Performance Group",
    metaDesc:
      "Group incentive travel designed to reward performance, motivate teams, and deliver memorable experiences with Ascent Performance Group.",
    eyebrow: "Service",
    h2s: [
      ["Who It Is For", "Sales teams, channel partners, and organizations rewarding achievement."],
      ["How We Approach It", "Strategy, destination design, logistics, and on-site delivery."],
      ["What Is Included", "Planning, travel, experiences, recognition moments, and support."],
      ["Related Experiences", "Explore related incentive travel topics and planning resources."],
    ],
  },
  {
    slug: "meetings-and-events",
    title: "Meetings & Corporate Events",
    metaTitle: "Meetings & Corporate Events | Ascent Performance Group",
    metaDesc:
      "Meetings and corporate events planned end to end for alignment, education, and connection with Ascent Performance Group.",
    eyebrow: "Service",
    h2s: [
      ["Who It Is For", "Leadership teams, organizations hosting conferences, and meeting planners."],
      ["How We Approach It", "Agenda design, venue selection, attendee journey, and on-site management."],
      ["What Is Included", "Planning, logistics, production support, and day-of coordination."],
      ["Related Experiences", "Connect meetings and events with travel and hospitality elements."],
    ],
  },
  {
    slug: "affinity-association-travel",
    title: "Affinity & Association Travel",
    metaTitle: "Affinity & Association Travel | Ascent Performance Group",
    metaDesc:
      "Affinity and association travel that deepens member engagement through shared destinations and thoughtfully planned group experiences.",
    eyebrow: "Service",
    h2s: [
      ["Who It Is For", "Associations, affinity groups, alumni communities, and member organizations."],
      ["How We Approach It", "Member-focused itineraries, group logistics, and destination storytelling."],
      ["What Is Included", "Trip design, travel coordination, shared experiences, and on-site support."],
      ["Related Experiences", "Ways to strengthen belonging through travel and shared moments."],
    ],
  },
];

const topics = [
  {
    parent: "group-incentive-travel",
    slug: "presidents-club",
    title: "President's Club Trips",
    metaTitle: "President's Club Trips & Planning | Ascent Performance Group",
    metaDesc:
      "Plan President's Club trips that celebrate top performers with destination experiences, recognition, and end-to-end travel support from Ascent Performance Group.",
    eyebrow: "Incentive Travel",
    h2s: [
      ["Built for Top Performers", "Recognition travel that celebrates the people who drive results."],
      ["Destination and Experience Design", "Itineraries shaped around your brand, culture, and goals."],
      ["Planning and On-Site Delivery", "Logistics, communications, and day-of support handled in full."],
    ],
  },
  {
    parent: "group-incentive-travel",
    slug: "sales-incentives",
    title: "Sales Incentives",
    metaTitle: "Sales Incentive Travel | Ascent Performance Group",
    metaDesc:
      "Sales incentive travel that connects destination experiences and recognition to clear sales goals and measurable performance.",
    eyebrow: "Incentive Travel",
    h2s: [
      ["Motivate Revenue Performance", "Travel rewards tied to quotas, growth, and sales milestones."],
      ["Qualification and Communication", "Clear rules, excitement building, and participant journey support."],
      ["Trip Delivery", "Destination planning, logistics, and on-site execution."],
    ],
  },
  {
    parent: "group-incentive-travel",
    slug: "employee-recognition",
    title: "Employee Recognition",
    metaTitle: "Employee Recognition Trips | Ascent Performance Group",
    metaDesc:
      "Employee recognition trips that celebrate meaningful contributions with destinations, shared experiences, and carefully planned travel.",
    eyebrow: "Recognition",
    h2s: [
      ["Celebrate Meaningful Contribution", "Travel that makes recognition feel personal and lasting."],
      ["Shared Experiences", "Group moments that strengthen culture and belonging."],
      ["Full-Service Planning", "Destinations, logistics, events, and on-site care."],
    ],
  },
  {
    parent: "group-incentive-travel",
    slug: "customer-loyalty",
    title: "Customer Loyalty",
    metaTitle: "Customer Loyalty Travel | Ascent Performance Group",
    metaDesc:
      "Customer and channel loyalty travel that recognizes partners, strengthens relationships, and rewards shared achievement.",
    eyebrow: "Partner Engagement",
    h2s: [
      ["Reward Loyalty That Matters", "Travel experiences for dealers, partners, and key accounts."],
      ["Relationship-Building Moments", "Hospitality and shared experiences that deepen business ties."],
      ["End-to-End Coordination", "Invitations, travel, hosting, and on-site care."],
    ],
  },
  {
    parent: "group-incentive-travel",
    slug: "advertiser-incentives",
    title: "Advertiser Incentives",
    metaTitle: "Advertiser Incentive Travel | Ascent Performance Group",
    metaDesc:
      "Advertiser incentive travel that rewards media partners and advertising clients with destination experiences and recognition moments.",
    eyebrow: "Incentive Travel",
    h2s: [
      ["Built for Media Partners", "Travel rewards that recognize advertiser and partner performance."],
      ["Branded Destination Experiences", "Itineraries that reflect the relationship and the brand."],
      ["Planning and Hosting", "Invitations, logistics, hospitality, and on-site support."],
    ],
  },
  {
    parent: "meetings-and-events",
    slug: "executive-retreats",
    title: "Executive Retreats",
    metaTitle: "Executive Retreats | Ascent Performance Group",
    metaDesc:
      "Executive retreats planned around strategic priorities, venues, agendas, travel logistics, and on-site delivery.",
    eyebrow: "Meetings and Events",
    h2s: [
      ["Strategy First", "Retreats shaped around leadership priorities and working sessions."],
      ["Venue and Agenda Design", "Settings and schedules that support focus and connection."],
      ["Seamless Hosting", "Travel, hospitality, and on-site support for senior groups."],
    ],
  },
  {
    parent: "meetings-and-events",
    slug: "conferences",
    title: "Conferences",
    metaTitle: "Corporate Conferences | Ascent Performance Group",
    metaDesc:
      "Corporate conferences planned end to end for education, alignment, and connection with Ascent Performance Group.",
    eyebrow: "Meetings and Events",
    h2s: [
      ["Built for Scale and Clarity", "Conference experiences that support learning and alignment."],
      ["Program and Venue Design", "Agendas, spaces, and attendee flow planned together."],
      ["On-Site Coordination", "Registration, logistics, and day-of support handled in full."],
    ],
  },
  {
    parent: "meetings-and-events",
    slug: "leadership-meetings",
    title: "Leadership Meetings",
    metaTitle: "Leadership Meetings | Ascent Performance Group",
    metaDesc:
      "Leadership meetings planned around strategy, alignment, and connection with venues, agendas, and full travel support.",
    eyebrow: "Meetings and Events",
    h2s: [
      ["Focused Leadership Time", "Meetings designed for clarity, decisions, and shared direction."],
      ["Venue and Agenda Support", "Settings and schedules that keep senior teams productive."],
      ["Travel and On-Site Care", "Logistics, hospitality, and day-of coordination handled in full."],
    ],
  },
  {
    parent: "affinity-association-travel",
    slug: "special-interest-groups",
    title: "Special Interest Groups",
    metaTitle: "Special Interest Group Travel | Ascent Performance Group",
    metaDesc:
      "Special interest group travel built around shared passions, destinations, and thoughtfully planned group experiences.",
    eyebrow: "Affinity Travel",
    h2s: [
      ["Travel Around Shared Passions", "Group trips shaped by interests, hobbies, and community themes."],
      ["Curated Destinations", "Itineraries that match the group's purpose and energy."],
      ["Group Logistics Made Simple", "Travel, lodging, and on-site coordination for affinity groups."],
    ],
  },
  {
    parent: "affinity-association-travel",
    slug: "member-experiences",
    title: "Member Experiences",
    metaTitle: "Member Experiences | Ascent Performance Group",
    metaDesc:
      "Member experiences that deepen belonging through shared travel, destinations, and thoughtfully planned group moments.",
    eyebrow: "Affinity Travel",
    h2s: [
      ["Built for Member Engagement", "Travel that strengthens belonging and community connection."],
      ["Shared Destination Moments", "Itineraries designed around the group and its purpose."],
      ["Full Group Support", "Planning, travel coordination, and on-site care for members."],
    ],
  },
];

const industries = [
  {
    slug: "media",
    title: "Media",
    metaTitle: "Media Incentive Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and corporate events for media organizations, advertisers, and broadcast teams with Ascent Performance Group.",
  },
  {
    slug: "insurance",
    title: "Insurance",
    metaTitle: "Insurance Incentive Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and events for insurance carriers, agencies, and producers designed to motivate performance and strengthen loyalty.",
  },
  {
    slug: "financial-services",
    title: "Financial Services",
    metaTitle: "Financial Services Incentive Travel and Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and corporate events for financial services organizations focused on performance, relationships, and retention.",
  },
  {
    slug: "technology",
    title: "Technology",
    metaTitle: "Technology Incentive Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and corporate events for technology companies rewarding teams, partners, and top performers.",
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    metaTitle: "Healthcare Incentive Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and corporate events for healthcare organizations that support recognition, alignment, and engagement.",
  },
  {
    slug: "associations",
    title: "Associations",
    metaTitle: "Association Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Association travel and events that deepen member engagement through destinations, meetings, and shared experiences.",
  },
  {
    slug: "franchises",
    title: "Franchises",
    metaTitle: "Franchise Incentive Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Incentive travel and events for franchise networks that reward performance and strengthen brand culture.",
  },
  {
    slug: "non-profits",
    title: "Non-Profits",
    metaTitle: "Non-Profit Travel and Corporate Events | Ascent Performance Group",
    metaDesc:
      "Travel and event experiences for non-profit organizations focused on recognition, stewardship, and community connection.",
  },
].map((i) => ({
  ...i,
  eyebrow: "Industry",
  h2s: [
    [
      "Why Organizations in This Space Choose Travel",
      "How earned experiences support motivation, loyalty, and relationships.",
    ],
    [
      "Common Experience Types",
      "Incentive trips, meetings, recognition travel, and member experiences.",
    ],
    [
      "How Ascent Helps",
      "Strategy, planning, logistics, and on-site delivery tailored to this audience.",
    ],
  ],
}));

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pageHtml({ title, metaTitle, metaDesc, eyebrow, h2s, assetRoot, parentHref, parentLabel }) {
  const crumbExtra = parentHref
    ? ` <span aria-hidden="true">/</span> <a href="${assetRoot}${parentHref}">${esc(parentLabel || "Service")}</a>`
    : "";
  const sections = h2s
    .map(
      ([h2, line], idx) => `
    <section class="seo-section" aria-labelledby="seo-h2-${idx + 1}">
      <div class="seo-section__inner">
        <h2 id="seo-h2-${idx + 1}">${esc(h2)}</h2>
        <p class="seo-placeholder">${esc(line)}</p>
      </div>
    </section>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(metaTitle)}</title>
  <meta name="description" content="${esc(metaDesc)}">
  <meta property="og:title" content="${esc(metaTitle)}">
  <meta property="og:description" content="${esc(metaDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ascent Performance Group">
  <link rel="icon" href="${assetRoot}assets/img/favicon-32x32.webp" sizes="32x32" type="image/webp">
  <link rel="icon" href="${assetRoot}assets/img/favicon-192x192.webp" sizes="192x192" type="image/webp">
  <link rel="apple-touch-icon" href="${assetRoot}assets/img/favicon-180x180.webp">
  <meta name="msapplication-TileImage" content="${assetRoot}assets/img/favicon-270x270.webp">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="${assetRoot}assets/fonts/AlternateGotNo1D-Regular.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="${assetRoot}assets/css/site.css?v=20261223reveal3">
  <link rel="stylesheet" href="${assetRoot}assets/css/design-a.css?v=20261223footer2">
  <link rel="stylesheet" href="${assetRoot}assets/css/seo-page.css?v=20261221seo1">
</head>
<body class="is-design-a seo-page" data-root="${assetRoot}">
  <div id="site-header"></div>
  <main class="seo" id="content">
    <section class="seo-hero" aria-labelledby="seo-hero-title">
      <div class="seo-hero__inner">
        <p class="seo-eyebrow">${esc(eyebrow)}</p>
        <h1 id="seo-hero-title">${esc(title)}</h1>
        <p class="seo-hero__lead">Content outline only. Full copy coming soon.</p>
        <p class="seo-hero__crumb"><a href="${assetRoot}what-we-do/">What We Do</a>${crumbExtra}</p>
      </div>
    </section>
${sections}
    <section class="seo-next" aria-labelledby="seo-next-title">
      <div class="seo-next__inner">
        <h2 id="seo-next-title">Ready to Talk Through an Idea.</h2>
        <p class="seo-placeholder">Share your goals and we will help shape the experience.</p>
        <a class="da-hero__cta" href="${assetRoot}create-an-experience/">Let's Create an Experience</a>
      </div>
    </section>
  </main>
  <div id="site-footer"></div>
  <script src="${assetRoot}assets/js/site.js?v=20261223footer2"></script>
</body>
</html>
`;
}

function writePage(relDir, html) {
  const dir = path.join(root, relDir);
  const file = path.join(dir, "index.html");
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(file)) {
    const existing = fs.readFileSync(file, "utf8");
    if (!existing.includes("Content outline only")) {
      console.log("skip designed", relDir + "/index.html");
      return;
    }
  }
  fs.writeFileSync(file, html, "utf8");
  console.log("wrote", relDir + "/index.html");
}

const serviceBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));

const catalog = {
  ia: {
    note:
      "Clean nested URL scheme (no /services/ or /programs/ hubs). Services live at /<service-slug>/. Topic pages nest under their parent service as /<service-slug>/<topic-slug>/. Industries stay under /industries/<slug>/. What We Do remains the primary hub; these pages are not added to primary nav. Topic pages are limited to distinct search intents, not synonyms of parent hubs.",
    servicesBase: "/",
    topicsPattern: "/<service-slug>/<topic-slug>/",
    industriesBase: "/industries/",
  },
  services: services.map((s) => ({
    slug: s.slug,
    title: s.title,
    path: "/" + s.slug + "/",
  })),
  topics: topics.map((t) => ({
    slug: t.slug,
    title: t.title,
    parent: t.parent,
    path: "/" + t.parent + "/" + t.slug + "/",
  })),
  industries: industries.map((i) => ({
    slug: i.slug,
    title: i.title,
    path: "/industries/" + i.slug + "/",
  })),
};

fs.mkdirSync(path.join(root, "assets/js"), { recursive: true });
fs.writeFileSync(
  path.join(root, "assets/js/seo-pages-catalog.js"),
  "/* IA: nested SEO paths. Services at /<slug>/; topics at /<service>/<topic>/; industries at /industries/<slug>/. */\n" +
    "window.APG_SEO_PAGES = " +
    JSON.stringify(catalog, null, 2) +
    ";\n",
  "utf8"
);
console.log("wrote assets/js/seo-pages-catalog.js");

services.forEach((s) =>
  writePage(
    s.slug,
    pageHtml({
      ...s,
      assetRoot: "../",
    })
  )
);

topics.forEach((t) => {
  const parent = serviceBySlug[t.parent];
  writePage(
    t.parent + "/" + t.slug,
    pageHtml({
      ...t,
      assetRoot: "../../",
      parentHref: t.parent + "/",
      parentLabel: parent ? parent.title : t.parent,
    })
  );
});

industries.forEach((i) =>
  writePage(
    "industries/" + i.slug,
    pageHtml({
      ...i,
      assetRoot: "../../",
    })
  )
);

console.log("done", services.length + topics.length + industries.length, "pages");
