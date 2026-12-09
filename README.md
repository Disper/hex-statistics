# hex-statistics

Go crawler (`crawler/`) scrapes the tournament army matrix into `armiesStats.json`.

## Web UI

React + Vite + Tailwind CSS v4 in `web/`. Styling follows the Neuroshima Hex dark “stone” panel pattern (see `.cursor/skills/neuroshima-hex-ui-style/SKILL.md`).

```bash
cd web
npm install
npm run sync-stats   # copy ../armiesStats.json → public/ + generates public/data.js
npm run dev
```

Open the app at **http://localhost:5173/hex-stats/** (Vite `base` is `/hex-stats/` for GitHub Pages). Dev and preview ports come from the `DISP_PORT` environment variable when set (strict, fails if taken); otherwise Vite's defaults 5173 / 4173 apply.

The home page has three tabs: **Browse matrix**, **Pool calculator** and **Close matches** (the 100 most balanced matchups, closest to 50% win rate first, with a minimum-games filter).

Tests: `npm test` (Vitest unit tests) and `npm run test:e2e` (Playwright, builds and previews on `DISP_PORT` or a free port; screenshots go to `web/test-results/screenshots/`).

Build: `npm run build`, preview: `npm run preview` (preview at **http://localhost:4173/hex-stats/**).

After re-running the crawler at the repo root, run `npm run sync-stats` inside `web/` so the UI loads fresh data.

### GitHub Pages (`https://<user>.github.io/hex-stats/`)

GitHub Pages serves **static files only**. If you see a **404 for `main.tsx`**, the site is serving the **development** `index.html` (which points at `/src/main.tsx`). You must deploy the **production build** output from `web/dist/`:

1. `cd web && npm run sync-stats && npm run build`
2. Copy **everything** under `dist/` into the `hex-stats/` folder in the `disper.github.io` repo: `index.html`, `assets/`, `data.js`, and `armiesStats.json` (optional; `data.js` already embeds stats when generated from `armiesStats.json`). The `npm run deploy-to-github` script automates this via `rsync --delete`.
3. Commit and push in `disper.github.io`.

> The app previously lived at `https://disper.github.io/stats/`. That path now serves a meta-refresh redirect to `/hex-stats/`.

Do **not** commit the Vite `src/` tree as the live site unless you also run a build step in CI.