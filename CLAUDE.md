# hex-statistics

Go crawler (`crawler/`) scrapes the Neuroshima Hex tournament army matrix into `armiesStats.json`; a React + Vite + Tailwind UI (`web/`) presents it at https://disper.github.io/hex-stats/. See `README.md` for details.

## Workflow (disp)

- Git + GitHub: the repo is on GitHub (public); commit and push there.
- OpenSpec: **any request to add, change or fix functionality MUST start with the `disp:new-change` skill** (`/disp:new-change <name> <description>`) instead of editing code directly. It creates a worktree, a herdr tab and a new Claude session running `/opsx:propose`. Never work on a change in the main checkout.
- herdr: all agents run in one workspace named after the project; each change has its own tab, kept until the change is finalized.
- Versioning: `VERSION` (semver, starts at 0.1.0) is the source of truth. `/disp:finalize` bumps the patch version and tags `vX.Y.Z`; pass `minor`, `major` or `no-bump` to override.
- Finish with `/disp:finalize` (archive, commit, merge into `main`, push, clean up), which ends by asking whether the herdr tab can be closed.

- Run locally: `make run` starts the app. Keep this target working; update it when the entry point changes.

## Checks

Commands `/disp:finalize` runs in the worktree before archiving (all must pass):

```
go build ./... && go vet ./... && (cd web && npm ci && npm run build)
```

## Deploy

Commands `/disp:finalize` runs in the main checkout once the last change of a `/disp:implement-from-todo` batch is merged, pushed and green (the daily `crawl-stats` workflow only redeploys when the stats change, so code changes need this):

```
(cd web && npm run sync-stats && npm run deploy-to-github) && cd ../disper.github.io && git add hex-stats && git commit -m "deploy hex-stats" && git push
```
