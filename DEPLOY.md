# Deploy Guide — AI Catalog Generator

There are two deployable outputs from this project.

---

## 1. Static bundle (READY NOW) — `dist/`

`dist/index.html` is a complete standalone site: full UI, no build step, no dependencies.

- **Deploy:** drag the `dist/` folder onto https://app.netlify.com/drop, or upload to any static host (GitHub Pages, S3, shared hosting).
- **Details:** see `dist/README.md`.

This bundle was verified in the Preview tab: all 8 sections render, catalog preview
(7 pages from the SNOVA brief), generation animation, editor and review all work with
zero console errors.

---

## 2. Full Next.js production build — requires a shell

> **Status:** not built on this machine yet. The agent tooling on this Windows host has
> no working command shell (Git Bash is not installed and elevated commands fail with
> exit code 66), so `npm install` / `npm run build` could not be run here.

### One-time setup
1. Install Git for Windows (includes Bash): https://git-scm.com/download/win
   or: `winget install --id Git.Git --exact --source winget`
2. Install Node.js 18+: https://nodejs.org
3. Copy `.env.local` from the main checkout (it sets `USE_MOCK_AI=true`).

### Build
```bash
cd "C:\Users\1272491706\Downloads\Smalvic Catalog"
npm install
npm run typecheck   # tsc --noEmit
npm run build       # next build → production output in .next/
```

### Deploy options
- **Vercel:** `npx vercel --prod` (auto-detects Next.js; no config needed)
- **Netlify:** build command `npm run build`, publish dir `.next/` + `@netlify/plugin-nextjs`
- **Node server:** `npm run build && npm start` (defaults to port 3000)

### Env vars
- `.env.local` → `USE_MOCK_AI=true` for mock providers
- Add real keys via the in-app **API Settings** page (stored in browser localStorage),
  or server-side env vars when real providers are wired up.

---

## Recommended path right now

If you need the app live **today**: deploy `dist/` as static (Option 1).
If you need the **real Next.js app** (working editor state, Zustand store, provider
factory): install Git for Windows, then run the build commands above — or ask me again
after Git Bash is installed and I will run the whole build for you.
