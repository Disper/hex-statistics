# dev-server-port Specification

## Purpose
Lets several worktrees run the web UI's dev, preview and test servers side by side by taking the listening port from the `DISP_PORT` environment variable instead of a fixed port.

## Requirements

### Requirement: Dev and preview servers honour DISP_PORT
When `DISP_PORT` is set, the web dev server and preview server SHALL listen on that port and SHALL fail instead of silently switching to another port if it is taken. When `DISP_PORT` is unset they SHALL keep the previous default ports (5173 for dev, 4173 for preview).

#### Scenario: DISP_PORT set
- **WHEN** the dev server is started with `DISP_PORT=36444`
- **THEN** the app is served at `http://localhost:36444/hex-stats/`

#### Scenario: DISP_PORT unset
- **WHEN** the dev server is started without `DISP_PORT`
- **THEN** the app is served at `http://localhost:5173/hex-stats/` as before

### Requirement: End-to-end tests never use a fixed port
The end-to-end test run SHALL start its web server on `DISP_PORT` when set, otherwise on a free port picked at run time, and SHALL never bind a hard-coded port.

#### Scenario: E2E with DISP_PORT
- **WHEN** e2e tests run with `DISP_PORT=36444`
- **THEN** the test server listens on 36444 and the tests target it

#### Scenario: E2E without DISP_PORT
- **WHEN** e2e tests run without `DISP_PORT`
- **THEN** the test server listens on a free port chosen at run time
