# Deploy — Static Build (dist/)

This folder is a complete, self-contained deployable site.

## What's inside
- `index.html` — the full AI Catalog Generator app (HTML + CSS + JS, no dependencies, no build step)
- **This file is the source of truth** — edit it directly; no other copy needs regenerating.

### Working features (all verified in-browser, zero console errors)
- **Upload** — drag & drop + file picker, thumbnails, remove, counters
- **Brief** — collapsible sections, two products (SNOVA X200 / R500); switching re-renders counts, page plan, and the generated catalog
- **Brand** — live color pickers restyle the app, style chips, logo upload, saved to localStorage
- **Generate** — 11-step animated pipeline → completion stats (dynamic counts)
- **Preview** — page navigation, thumbnails, **Export** (downloads a standalone catalog HTML file), **Share** (copies link)
- **Editor** — click-to-select elements, live property panel (text, size, weight, align, color, position), regenerate image/copy, change layout, add/delete elements, **AI command bar** that executes commands on the canvas
- **AI Review** — run review, "Fix with AI" increments the score and marks items fixed
- **API Settings** — provider toggles, key inputs, Test Connection, save/load via localStorage with live connected-count summary

## How to deploy

### Option A — Netlify Drop (fastest, 30 seconds)
1. Go to https://app.netlify.com/drop
2. Drag this whole `dist/` folder into the browser
3. You get a live URL immediately

### Option B — GitHub Pages
1. Create a new GitHub repository
2. Upload `index.html` (keep the name, or rename repo page accordingly)
3. Settings → Pages → Deploy from branch → `main` / root
4. Site appears at `https://<user>.github.io/<repo>/`

### Option C — Vercel (static)
```bash
npx vercel --prod
```
Run from inside this `dist/` folder.

### Option D — any web server / shared hosting
Copy `index.html` into the web root (e.g. `/var/www/html`, `public_html/`).
No server-side runtime needed — plain static hosting is enough.

## Notes
- No environment variables or API keys are required to *run* the UI.
- AI provider keys are entered in-app (Settings) and stored in the browser's localStorage.
- To re-generate this file after editing the source, copy `.freebuff/preview.html` → `index.html`.
