import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Dev/preview port comes from DISP_PORT (set per change by the disp workflow); unset keeps Vite defaults.
const port = process.env.DISP_PORT ? Number(process.env.DISP_PORT) : undefined;
const portConfig = port ? { port, strictPort: true } : {};

// GitHub Pages URL: https://<user>.github.io/hex-stats/ — assets must live under /hex-stats/
export default defineConfig({
  base: "/hex-stats/",
  plugins: [react(), tailwindcss()],
  server: portConfig,
  preview: portConfig,
  test: {
    include: ["src/**/*.test.ts"],
  },
});
