# Ascent Performance Group Website

Static site architecture matching the current [ascentperformancegroup.com](https://www.ascentperformancegroup.com/) sitemap, header/mega menus, and footer.

## What's included

- **71 pages** (core pages, services, programs, industries, case studies, and blog posts)
- Shared **header** (top bar + nav + mega menus) and **footer**
- Local logo: `assets/img/apg_logo.png`
- Meta titles and descriptions copied from the live site
- Homepage Instagram grid fed by a **static JSON feed** with local images (no API tokens)

Pages are intentionally blank except for the page title (homepage is fully built).

## Local preview

```bash
npx serve -l 5173 .
```

Then open [http://localhost:5173](http://localhost:5173).

## Regenerate pages

```powershell
powershell -File scripts/generate-pages.ps1
```

Route/meta source of truth: `scripts/pages.json`.

---

## Instagram feed (static)

The homepage **From the field** section reads `assets/data/instagram-feed.json` and shows a grid of recent posts with local images in `assets/img/instagram/`. No Instagram Graph API token or SnapWidget is required for the live page.

To update posts later, replace images under `assets/img/instagram/`, edit the JSON entries (permalink, caption, image path), and redeploy. Optional Graph API refresh scripts under `scripts/` are unused by the current page path.
