# Tasks

All commands run in `web/` unless noted. Never start a server on a fixed port: use `$DISP_PORT` (36444 for this change) or port 0.

## 1. Ports from DISP_PORT

- [x] 1.1 Make `vite.config.ts` read `DISP_PORT`: when set, `server.port` and `preview.port` use it with `strictPort: true`; when unset, keep Vite defaults. Verify: `DISP_PORT=36444 npx vite --host 127.0.0.1` (run in background) answers `curl -sf http://127.0.0.1:36444/hex-stats/` with HTML, then stop it; and `npm run build` still passes.
- [x] 1.2 Update `README.md` (Web UI section) to say dev/preview ports come from `DISP_PORT` (defaults 5173/4173). Verify: `grep -n DISP_PORT ../README.md` shows the note.

## 2. Ranking logic + unit tests

- [x] 2.1 Add `vitest` as a dev dependency, an `npm test` script (`vitest run`) and a `test` block in `vite.config.ts` limiting includes to `src/**/*.test.ts`. Verify: `npm test` runs (passes with the tests from 2.3).
- [x] 2.2 Implement `src/lib/closeMatches.ts` (`buildCloseMatches(data, { minGames, limit = 100 })` returning `{ favoured, other, winPct, deviation, games }[]`) as described in design.md decision 1: one row per unordered pair, mirrors skipped, favoured army (≥ 50%) first, win% and deviation rounded to 1 decimal, filter by `minGames`, sort by deviation asc → games desc → display order, cap at `limit`. Verify: `npx tsc -b` passes.
- [x] 2.3 Add `src/lib/closeMatches.test.ts` covering every scenario in `specs/close-matches/spec.md` that the function owns: one row per symmetric pair, mirror excluded, closest-first order (50.0 / 49.8 / 52.0), tie broken by games, cap at 100 and fewer-than-100, minGames filter (14-game pair hidden at 20, shown at 0), favoured army first with `100 - winPct` (49.8 → 50.2, ±0.2). Add one test over the real `../armiesStats.json`: 100 rows, no duplicate pairs, deviations non-decreasing. Verify: `npm test` passes.

## 3. Close matches tab UI

- [x] 3.1 Create `src/components/CloseMatchesView.tsx` per design.md decision 2: "Minimum games" control (Any / 20 / 50 / 100, default 20), table with `#`, matchup (two accent-coloured army buttons, favoured first, "vs" between), `Win %`, `±50` (`±X.X`), `Games`; empty state; `overflow-x-auto`; `data-testid="close-matches-table"` and `data-testid="close-match-row"`. Verify: `npx tsc -b` passes.
- [x] 3.2 Wire the tab in `App.tsx` (`HomeTab` adds `"close"`, third tab button labelled "Close matches", extract a local `TabButton` to share the tab classes; army clicks call `setSelectedArmy`) and add the `"close"` breadcrumb ("Close matches") to `AppNav.tsx`. Verify: `npm run build` passes.
- [x] 3.3 Mention the Close matches tab in `README.md`. Verify: `grep -n "Close matches" ../README.md`.

## 4. End-to-end tests with screenshots

- [x] 4.1 Add `@playwright/test` as a dev dependency, install Chromium (`npx playwright install chromium`), add `npm run test:e2e` (`playwright test`), and add `web/test-results/` and `web/playwright-report/` to `.gitignore`. Verify: `npx playwright --version` prints a version and `git status` does not list those folders after a run.
- [x] 4.2 Add `playwright.config.ts` per design.md decision 5: port = `DISP_PORT` or a free port from `net.createServer().listen(0)`; `webServer` = `npm run build && npx vite preview --port <port> --strictPort`; `baseURL` `http://localhost:<port>/hex-stats/`; testDir `e2e`; Chromium only. Verify: `grep -nE '5173|4173|8080|8090' playwright.config.ts` finds nothing.
- [x] 4.3 Add `e2e/close-matches.spec.ts`: open home, click the "Close matches" tab → tab `aria-selected="true"`, breadcrumb shows "Close matches", 100 `close-match-row`s, `±` values non-decreasing; select "Any" → first rows include the 14-game Beasts–Purifiers pair; click an army name → its army matrix heading is shown; switch back to "Browse matrix" and "Pool calculator" → their content renders. Save full-page screenshots (desktop 1280px and mobile 390px) to `test-results/screenshots/close-matches-{desktop,mobile}.png`. Verify: `DISP_PORT=36444 npm run test:e2e` passes and the two PNGs exist.
- [x] 4.4 Open both screenshots with the Read tool and check: table readable, army colours visible, three tabs fit on mobile without overlapping, no horizontal page overflow (only the table scrolls). Fix and rerun 4.3 until they look right. Verify: re-read screenshots after the final run.
- [x] 4.5 Run the e2e suite once without `DISP_PORT` (`env -u DISP_PORT npm run test:e2e`) to confirm the free-port path works. Verify: run passes.

## 5. Final integration check

- [x] 5.1 From the repo root run the finalize checks `go build ./... && go vet ./... && (cd web && npm ci && npm run build)` plus `(cd web && npm test && DISP_PORT=36444 npm run test:e2e)`. Verify: all commands exit 0.
- [x] 5.2 Confirm `make run` still works: `DISP_PORT=36444 make run` in the background, `curl -sf http://127.0.0.1:36444/hex-stats/` returns HTML, then stop it. Verify: curl exits 0.

## Workflow follow-up

- Finish with `/disp:finalize` (archive, commit, merge, push); then deploy per CLAUDE.md.
- Items under "Check after deploy" in proposal.md are for a person after deployment.
