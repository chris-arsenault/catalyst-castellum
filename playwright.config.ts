import { defineConfig, devices } from "@playwright/test";
// Test the same production files and nested URL that the Frontier publisher receives.
const base = "/catalyst-castellum/";
const port = 26008;
const baseURL = `http://127.0.0.1:${port}${base}`;

export default defineConfig({
  testDir: "./tests/e2e",
  // Scenarios drive the real simulation through a guided opening, so the
  // per-test budget covers a slow machine rather than the fastest path.
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `pnpm exec vite preview --host 127.0.0.1 --port ${port} --base ${base}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
