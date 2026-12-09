# Proposal

## Why

The home page lets players browse one army's matrix or compare pools, but there is no way to see which matchups are the most balanced across the whole game. A "Close matches" tab that ranks army pairs by how close their win ratio is to 50% answers "which pairings are fair?" at a glance.

## What Changes

- Add a third home tab, **Close matches**, next to "Browse matrix" and "Pool calculator".
- The tab lists the top 100 unique army pairs (A vs B, each pair once, mirrors excluded) ordered by distance of the win rate from 50% (closest first). Each row shows rank, both armies (in their accent colours), the win % of the favoured-or-equal army, the deviation from 50 (e.g. `±0.2`), and the number of games.
- A "Minimum games" filter (options: Any, 20, 50, 100; default **20**) drops pairs with too few games, so tiny samples (e.g. 14 games at 50%) don't crowd the top of the list.
- Clicking an army name in the list opens that army's existing matrix view.
- The breadcrumb in the top nav shows "Close matches" when the tab is active.
- The Vite dev and preview servers read their port from `DISP_PORT` (falling back to Vite's defaults 5173 / 4173 when unset), so parallel worktrees don't collide.
- Add a test setup for the web app: Vitest unit tests for the ranking logic and a Playwright e2e test (with screenshot) for the new tab, both runnable with `npm test` / `npm run test:e2e`; the e2e web server listens on `DISP_PORT` or a free port, never a fixed one.

### Assumptions (automode, not confirmed with the user)

- "Top 100" is a fixed cap; if fewer pairs pass the filter, all of them are shown.
- Default minimum of 20 games; the user can choose "Any" to see the raw ranking.
- Ties in deviation are broken by more games first, then by army display order, so the order is deterministic.
- The displayed win % is from the perspective of the army with ≥ 50% (listed first); the data is symmetric (A vs B win% + B vs A win% = 100, same game count), verified on the current `armiesStats.json`.
- No crawler or data-format change is needed; everything is derived client-side from `ArmiesStatsMap`.

## Capabilities

### New Capabilities

- `close-matches`: ranking of the most balanced army matchups (closest to 50% win rate) shown as a home tab of the web UI.
- `dev-server-port`: the web dev/preview/test servers take their port from `DISP_PORT` instead of a fixed port.

### Modified Capabilities

(none – no existing specs in `openspec/specs/`)

## Impact

- `web/src/App.tsx` (new tab, tab type), `web/src/components/AppNav.tsx` (breadcrumb), new `web/src/components/CloseMatchesView.tsx`, new `web/src/lib/closeMatches.ts`.
- `web/vite.config.ts` (server/preview port from `DISP_PORT`).
- `web/package.json`: new dev dependencies `vitest` and `@playwright/test`; new scripts `test`, `test:e2e`. `npm run build` is unchanged.
- New `web/playwright.config.ts`, `web/e2e/`, unit tests under `web/src/lib/`.
- `.gitignore`: Playwright output folders.
- `README.md`: mention the new tab, `DISP_PORT` and test commands.

## Check after deploy

- Open https://disper.github.io/hex-stats/, switch to **Close matches** and check that the list looks right on desktop and on a phone (table fits or scrolls horizontally, army colours readable).
- Judge whether the default "Minimum games: 20" feels right, or whether another default (or no filter) is preferred.
- Confirm the tab label "Close matches" and the three-tab layout read well on narrow screens.
