/**
 * OPTIONAL / UNUSED by the live homepage path.
 * The site currently ships a hardcoded assets/data/instagram-feed.json.
 *
 * This script can still fetch media via the Instagram Graph API if you later
 * want automated refresh. It is not required for the page to render posts.
 *
 * Setup (only if using this script):
 *   1. Copy scripts/instagram-config.example.json → scripts/instagram-config.json
 *   2. Fill in igUserId + long-lived Page access token
 *   3. Run: node scripts/refresh-instagram-feed.mjs
 *
 * Requires Node 18+ (built-in fetch).
 */

import { createWriteStream } from "node:fs";
import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const configPath = path.join(__dirname, "instagram-config.json");
const outJsonPath = path.join(root, "assets", "data", "instagram-feed.json");
const imgDir = path.join(root, "assets", "img", "instagram");
const PROFILE_URL = "https://www.instagram.com/ascentperformancegroup/";
const USERNAME = "ascentperformancegroup";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function extensionFromContentType(contentType, fallbackUrl) {
  const type = String(contentType || "").split(";")[0].trim().toLowerCase();
  if (type === "image/jpeg" || type === "image/jpg") return ".jpg";
  if (type === "image/png") return ".png";
  if (type === "image/webp") return ".webp";
  if (type === "image/gif") return ".gif";
  try {
    const pathname = new URL(fallbackUrl).pathname;
    const match = pathname.match(/\.(jpe?g|png|webp|gif)$/i);
    if (match) return "." + match[1].toLowerCase().replace("jpeg", "jpg");
  } catch {
    /* ignore */
  }
  return ".jpg";
}

function truncateCaption(caption, max) {
  const text = String(caption || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}

function mediaSource(item) {
  if (item.media_type === "VIDEO") {
    return item.thumbnail_url || item.media_url || "";
  }
  return item.media_url || item.thumbnail_url || "";
}

async function downloadImage(url, destPath) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Image download failed (${response.status}) for ${url}`);
  }
  const ext = extensionFromContentType(response.headers.get("content-type"), url);
  const finalPath = destPath.replace(/\.[^.]+$/, ext);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(finalPath));
  return finalPath;
}

async function loadConfig() {
  let raw;
  try {
    raw = await readFile(configPath, "utf8");
  } catch {
    fail(
      [
        "Missing scripts/instagram-config.json",
        "Copy scripts/instagram-config.example.json to scripts/instagram-config.json",
        "and fill in igUserId + accessToken. See README for Meta setup steps.",
      ].join("\n")
    );
  }

  let config;
  try {
    config = JSON.parse(raw);
  } catch {
    fail("scripts/instagram-config.json is not valid JSON.");
  }

  const igUserId = String(config.igUserId || "").trim();
  const accessToken = String(config.accessToken || "").trim();
  const limit = Math.min(Math.max(Number(config.limit) || 9, 1), 12);
  const graphApiVersion = String(config.graphApiVersion || "v21.0").trim();

  if (
    !igUserId ||
    igUserId.includes("YOUR_") ||
    !accessToken ||
    accessToken.includes("YOUR_")
  ) {
    fail(
      "scripts/instagram-config.json still has placeholder values. Add a real igUserId and long-lived access token."
    );
  }

  return { igUserId, accessToken, limit, graphApiVersion };
}

async function fetchMedia(config) {
  const fields = [
    "id",
    "caption",
    "media_type",
    "media_url",
    "permalink",
    "thumbnail_url",
    "timestamp",
  ].join(",");

  const url = new URL(
    `https://graph.facebook.com/${config.graphApiVersion}/${config.igUserId}/media`
  );
  url.searchParams.set("fields", fields);
  url.searchParams.set("limit", String(config.limit));
  url.searchParams.set("access_token", config.accessToken);

  const response = await fetch(url);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const apiMessage =
      payload && payload.error && payload.error.message
        ? payload.error.message
        : `HTTP ${response.status}`;
    fail(`Instagram Graph API error: ${apiMessage}`);
  }

  return Array.isArray(payload.data) ? payload.data : [];
}

async function clearOldImages(keepNames) {
  let existing = [];
  try {
    existing = await readdir(imgDir);
  } catch {
    return;
  }

  await Promise.all(
    existing
      .filter((name) => name !== ".gitkeep" && !keepNames.has(name))
      .map((name) => unlink(path.join(imgDir, name)).catch(() => {}))
  );
}

async function main() {
  const config = await loadConfig();
  await mkdir(imgDir, { recursive: true });
  await mkdir(path.dirname(outJsonPath), { recursive: true });

  console.log(`Fetching up to ${config.limit} posts from Instagram Graph API…`);
  const media = await fetchMedia(config);

  const posts = [];
  const keepNames = new Set();

  for (const item of media) {
    const sourceUrl = mediaSource(item);
    if (!item.id || !item.permalink || !sourceUrl) continue;

    const tempPath = path.join(imgDir, `${item.id}.jpg`);
    let localPath;
    try {
      localPath = await downloadImage(sourceUrl, tempPath);
    } catch (err) {
      console.warn(`Skipping ${item.id}: ${err.message}`);
      continue;
    }

    const fileName = path.basename(localPath);
    keepNames.add(fileName);

    posts.push({
      id: String(item.id),
      permalink: item.permalink,
      mediaType: item.media_type || "IMAGE",
      image: `assets/img/instagram/${fileName}`,
      caption: truncateCaption(item.caption, 120),
      timestamp: item.timestamp || null,
    });
  }

  await clearOldImages(keepNames);

  const feed = {
    updatedAt: new Date().toISOString(),
    profileUrl: PROFILE_URL,
    username: USERNAME,
    posts,
  };

  await writeFile(outJsonPath, JSON.stringify(feed, null, 2) + "\n", "utf8");
  console.log(
    `Wrote ${posts.length} post(s) to assets/data/instagram-feed.json and cached images in assets/img/instagram/.`
  );
  console.log(
    "Commit the JSON + images when you want the live site updated. Re-run this script after new IG posts (or on a schedule)."
  );
}

main().catch((err) => {
  fail(err && err.message ? err.message : String(err));
});
