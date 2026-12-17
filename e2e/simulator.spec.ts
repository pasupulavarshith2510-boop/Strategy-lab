import { test, expect } from "@playwright/test";
test("reject invalid configuration, cancel large job, restart and reopen saved results", async ({
  page,
}) => {
  await page.goto("/simulator");
  const run = page.getByRole("button", { name: "Run simulation", exact: true });
  await page.getByLabel("Rounds per trial").fill("0");
  await expect(run).toBeDisabled();
  await page.getByLabel("Rounds per trial").fill("1000000");
  await page.getByLabel("Trials", { exact: true }).fill("10");
  await page.getByLabel("Starting bankroll").fill("10000000");
  await run.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByText(/Cancelled/)).toBeVisible();
  await page.getByLabel("Rounds per trial").fill("50");
  await page.getByLabel("Seed", { exact: true }).fill("repeat");
  await run.click();
  await page.getByLabel("Experiment name").fill("Small sample");
  await page.getByRole("button", { name: "Save experiment" }).click();
  await expect(page).toHaveURL(/analytics\?id=/);
  await page.reload();
  await expect(
    page.getByLabel("Saved experiment").locator("option:checked"),
  ).toContainText("Small sample");
  await page.goto("/");
  await page
    .getByRole("link", { name: /Small sample/ })
    .first()
    .click();
  await expect(page).toHaveURL(/analytics\?id=/);
});

test("an unavailable database leaves the simulator functional", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError");
      },
    });
  });
  await page.goto("/simulator");
  await expect(page.getByRole("alert")).toContainText(
    "Local storage unavailable",
  );
  await page
    .getByRole("button", { name: "Run simulation", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Report JSON" })).toBeEnabled();
});
test("invalid input cannot hide after switching to Kelly and over tickets update live", async ({
  page,
}) => {
  await page.goto("/simulator");
  await page.getByLabel("Base stake").fill("0");
  await page
    .getByRole("combobox", { name: "Strategy", exact: true })
    .selectOption("kelly");
  await expect(
    page.getByRole("button", { name: "Run simulation", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Win chance (%)", { exact: true }).fill("30");
  await page
    .getByRole("combobox", { name: "Roll condition" })
    .selectOption("over");
  await expect(page.getByText(/70.00–99.99/)).toBeVisible();
  await page.getByRole("link", { name: "Parameter sweeps" }).click();
  await expect(
    page.getByRole("heading", { name: "Parameter sensitivity" }),
  ).toBeVisible();
});
test("worker transport failure and timeout allow a fresh worker", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/simulator");
  const run = page.getByRole("button", { name: "Run simulation", exact: true });
  const pattern = "**/simulation.worker-*.js";
  await page.route(pattern, (route) => route.abort(), { times: 1 });
  await run.click();
  await expect(page.getByRole("alert")).toContainText("Worker failed");
  await page.route(
    pattern,
    (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: "self.onmessage=()=>{}",
      }),
    { times: 1 },
  );
  await run.click();
  await expect(page.getByRole("progressbar")).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page.getByRole("alert")).toContainText("Time limit reached");
  await run.click();
  await expect(page.getByRole("button", { name: "Report JSON" })).toBeEnabled();
});
