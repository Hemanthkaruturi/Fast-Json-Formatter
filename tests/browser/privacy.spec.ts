// T019: no request carries input, nothing is stored or logged, no third-party code (AC-8, AC-11; E8, E11, E36–E38).
import { expect, test } from "@playwright/test";

const SECRET = '{"secret-token-7731": "do-not-leak"}';

test("AC-8 and E37: no request carries the input and only same-origin requests are made", async ({
  page,
  baseURL,
}) => {
  if (!baseURL) throw new Error("baseURL is not set in the config");
  const origin = new URL(baseURL).origin;
  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url()));
  const bodies: string[] = [];
  page.on("request", (req) => bodies.push(req.postData() ?? ""));

  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(SECRET);
  await page.getByRole("button", { name: "Check JSON" }).click();
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");

  for (const url of requests) expect(new URL(url).origin).toBe(origin); // E36: no third-party code
  for (const body of bodies) expect(body).not.toContain("secret-token-7731");
  for (const url of requests) expect(url).not.toContain("secret-token-7731");
});

test("AC-11 and E38: nothing from the input is stored or logged", async ({ page }) => {
  const consoleText: string[] = [];
  page.on("console", (msg) => consoleText.push(msg.text()));

  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(SECRET);
  await page.getByRole("button", { name: "Check JSON" }).click();
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");

  const stored = await page.evaluate(() => ({
    local: JSON.stringify({ ...localStorage }),
    session: JSON.stringify({ ...sessionStorage }),
    cookies: document.cookie,
  }));
  expect(stored.local + stored.session + stored.cookies).not.toContain("secret-token-7731");
  for (const line of consoleText) expect(line).not.toContain("secret-token-7731");
});
