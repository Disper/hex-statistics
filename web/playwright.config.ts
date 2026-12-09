import net from "node:net";
import { defineConfig, devices } from "@playwright/test";

// Port: DISP_PORT when set, else a free port picked by the OS (port 0).
async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", reject);
    srv.listen(0, () => {
      const { port } = srv.address() as net.AddressInfo;
      srv.close(() => resolve(port));
    });
  });
}

// The config is re-evaluated in worker processes, so the chosen port is pinned in the environment.
const port = Number(process.env.DISP_PORT || process.env.E2E_PORT || (await freePort()));
process.env.E2E_PORT = String(port);

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: `http://localhost:${port}/hex-stats/` },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}/hex-stats/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
