import { defineConfig } from "@playwright/test";

// Browser tests run the page in Chromium, served by tests/browser/serve.mjs.
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  // Floating panels never hold still, and Playwright clicks only still elements. Tests therefore run
  // with reduced motion; aurora.spec.ts turns motion back on to test it (spec 006 FR-5, FR-6).
  use: { baseURL: "http://localhost:4173", reducedMotion: "reduce" },
  webServer: {
    command: "node serve.mjs",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
