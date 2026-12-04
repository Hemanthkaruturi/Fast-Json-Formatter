import { defineConfig } from "@playwright/test";

// Browser tests run the page in Chromium, served by tests/browser/serve.mjs.
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  use: { baseURL: "http://localhost:4173" },
  webServer: {
    command: "node serve.mjs",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
