# Design

## Context

The web UI (`web/`) is a single-page React 19 + Vite 6 + Tailwind v4 app with no router: `App.tsx` holds `homeTab: "matrix" | "pool"` and `selectedArmy` in state. Data is `ArmiesStatsMap[army].StatsVsOtherArmiesMap[opponent] = { armyGamesCount, armyWinPercentage }`, embedded via `public/data.js` or fetched from `armiesStats.json`. On the current snapshot there are 26 armies, 325 unique pairs, and the data is symmetric (A→B win% + B→A win% = 100, same games). The project has no test tooling yet, and Vite uses its default ports (5173/4173). Pure helpers already live in `web/src/lib/` (e.g. `poolStats.ts`).

## Goals / Non-Goals

**Goals:**
- Pure, unit-tested ranking function separate from the view.
- New tab that follows the existing stone-panel table styling (`PoolCalculatorView`).
- Ports driven by `DISP_PORT`; agent-verifiable tests (Vitest + Playwright with screenshots).

**Non-Goals:**
- URL routing / deep links to the tab.
- Changing the crawler or the data format.
- Statistical confidence measures (e.g. Wilson intervals) — the games filter is the simple stand-in.

## Decisions

1. **Ranking lives in `web/src/lib/closeMatches.ts`** — `buildCloseMatches(data, { minGames, limit = 100 }): CloseMatch[]`, where `CloseMatch = { favoured, other, winPct, deviation, games }`. Iterate `ArmiesStatsMap`, take each pair once by only keeping entries where the row army sorts before the opponent (`compareArmiesByDisplayOrder` from `data/armyOrder.ts`; falls back to name compare for unknown armies), skip mirrors. Orientation: if `winPct < 50`, swap the armies and use `100 - winPct` (rounded to 1 decimal to avoid float noise like `50.199999`). Sort by `deviation` asc, `games` desc, then display order of `favoured`, then `other`; filter by `games >= minGames` before sorting; slice to `limit`.
   - *Alternative*: read both directions and average them — rejected; the data is symmetric, and averaging hides crawler bugs rather than surfacing them.
   - *If the data were asymmetric*, using only the row of the first-ordered army is still well-defined and deterministic.

2. **View in `web/src/components/CloseMatchesView.tsx`** — props `{ data, onSelectArmy }`. Holds `minGames` state (default 20) rendered as a segmented control / `<select>` labelled "Minimum games". Table columns: `#`, `Matchup` (two buttons with accent colours, "vs" between), `Win %`, `±50`, `Games`. Wrapped in `overflow-x-auto` for narrow screens. Empty state when nothing passes the filter. Stable `data-testid`s (`close-matches-table`, `close-match-row`) for e2e.

3. **Tab wiring** — extend `HomeTab` to `"matrix" | "pool" | "close"`, add the third tab button (reuse the existing class logic by extracting a tiny local `TabButton` in `App.tsx` to avoid a third copy), and extend `AppNav`'s `homeMode` union with a `"close"` breadcrumb. Army name clicks call `setSelectedArmy`, reusing the existing army view; going "Home" returns to the last home tab because `homeTab` state is kept.

4. **Ports** — `vite.config.ts` reads `process.env.DISP_PORT`; when set, `server.port`/`preview.port` = that number with `strictPort: true`; when unset, config leaves Vite defaults. `make run` keeps working unchanged.

5. **Testing**
   - **Vitest** (`npm test` → `vitest run`) for `closeMatches.ts` with a small hand-built fixture (symmetric pairs, a mirror, ties, small samples, >limit pairs) plus one sanity test against the real `armiesStats.json` (100 rows, unique pairs, sorted). Vitest reuses `vite.config.ts`; `test.include` restricted to `src/**/*.test.ts` so it never picks up `e2e/`.
   - **Playwright** (`npm run test:e2e`), Chromium only. `playwright.config.ts` computes the port: `DISP_PORT` if set, else a free port found with `net.createServer().listen(0)` at config load (port 0 → OS-assigned, then released). `webServer` runs `npm run build && vite preview --port <port> --strictPort` (build before preview so the test hits production output including `data.js`), `baseURL` `http://localhost:<port>/hex-stats/`. The test switches to the tab, asserts 100 rows, order of deviations, filter behaviour ("Any" changes the first rows / count), army click navigation, breadcrumb, and saves full-page screenshots (desktop + 390px mobile) to `web/test-results/screenshots/` for the agent to look at.
   - Neither test command is added to the `/disp:finalize` checks (CLAUDE.md is unchanged); tasks run them explicitly.

## Risks / Trade-offs

- [Free-port race: the port chosen at config load could be taken before preview binds] → `--strictPort` makes the failure loud; rerun or set `DISP_PORT`.
- [Playwright browser download is large / may be missing on the machine] → task installs Chromium only via `npx playwright install chromium`.
- [Default filter of 20 games is a judgement call] → listed under "Check after deploy" in the proposal; changing it is a one-line constant.
- [Win % stored with one decimal, so many pairs tie on deviation] → deterministic tie-break by games then display order.

## Migration Plan

Static site: deploy via the existing `npm run deploy-to-github` flow. Rollback = redeploy the previous build. No data migration.
