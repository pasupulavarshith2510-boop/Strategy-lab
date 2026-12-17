import { test as base, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

const test = base.extend<{ verify: void }>({
  verify: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await use();
      expect(errors, "browser exceptions").toEqual([]);
    },
    { auto: true },
  ],
});
async function audit(page: Page, screen: string) {
  await expect(page.locator("main h1")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const result = await new AxeBuilder({ page }).analyze();
  expect
    .soft(
      result.violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
      screen,
    )
    .toEqual([]);
}
async function download(page: Page, name: string) {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name, exact: true }).click();
  return readFile(await (await pending).path(), "utf8");
}
test("graph to saved experiment, analytics, matched rerun, exports and sweeps", async ({
  page,
}) => {
  test.setTimeout(55000);
  await page.goto("/strategy-builder");
  await page.getByLabel("Strategy name").fill("Loss ladder");
  await page.getByRole("button", { name: "Save strategy" }).click();
  await expect(page.getByText(/Saved to your library/)).toBeVisible();
  await page.getByRole("button", { name: "Run in simulator" }).click();
  await page.getByLabel("Trials", { exact: true }).fill("32");
  await page.getByLabel("Seed", { exact: true }).fill("journey");
  await page.getByLabel("Rounds per trial").fill("70");
  const run = page.getByRole("button", { name: "Run simulation", exact: true });
  await run.click();
  await expect(page.getByLabel("Experiment name")).toHaveValue("Loss ladder");
  await audit(page, "completed run");
  await page.getByRole("button", { name: "Save experiment" }).click();
  await expect(page).toHaveURL(/analytics\?id=/);
  const url = page.url();
  await page.reload();
  await expect(page.getByLabel("Saved experiment")).toHaveValue(
    new URL(url).searchParams.get("id")!,
  );
  await page.getByRole("combobox", { name: "Records" }).selectOption("rounds");
  await page.getByLabel("Search history").fill("loss");
  await expect(
    page.getByRole("table", { name: /Round history/ }),
  ).toBeVisible();
  await audit(page, "analytics with history");
  const csv = await download(page, "Trials CSV");
  expect(csv.trim().split("\n")).toHaveLength(33);
  expect(csv).toContain("maxDrawdown");
  const report = JSON.parse(await download(page, "Report JSON"));
  expect(report.config.graph.name).toBe("Loss ladder");
  expect(report.trials).toHaveLength(32);
  await page.getByRole("button", { name: /Duplicate & rerun/ }).click();
  await page
    .getByRole("combobox", { name: "Strategy", exact: true })
    .selectOption("flat");
  await run.click();
  await page.getByRole("button", { name: "Save experiment" }).click();
  await expect(page).toHaveURL(/analytics\?id=/);
  await page.goto("/");
  await expect(
    page.getByText("Total trials").locator("..").locator("dd"),
  ).toHaveText("64");
  await audit(page, "saved dashboard");
  await page.getByRole("link", { name: "Loss ladder" }).click();
  await expect(page).toHaveURL(url);
  await page.goto("/comparison");
  await page.getByRole("checkbox", { name: /Loss ladder/ }).check();
  await page.getByRole("checkbox", { name: /Flat Betting/ }).check();
  await expect(
    page.getByRole("button", { name: "Run comparison" }),
  ).toBeEnabled();
  await page.reload();
  await page.getByRole("button", { name: "Run comparison" }).click();
  await expect(
    page.getByRole("heading", { name: "Matched results" }),
  ).toBeVisible();
  await audit(page, "comparison");
  const comparison = JSON.parse(await download(page, "Export comparison"));
  expect(comparison.results[0].trials).toEqual(report.trials);
  expect(comparison.results[1].config.seed).toBe("journey");
  await page.getByRole("button", { name: "Parameter sweeps" }).click();
  await page.getByRole("button", { name: "Run sweep" }).click();
  await expect(page.getByText("Last completed grid")).toBeVisible();
  await audit(page, "parameter sweep");
  expect(JSON.parse(await download(page, "Export sweep")).rows).toHaveLength(4);
});
test("settings persist, reject corrupt import, restore backup and reset data", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByLabel("Theme", { exact: true }).selectOption("light");
  await page.getByLabel("Display precision").fill("4");
  await page.getByLabel("Rounds per trial").fill("125");
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.getByLabel("Display precision")).toHaveValue("4");
  await audit(page, "light settings");
  const backup = await download(page, "Export backup");
  const upload = page.getByLabel("Import backup");
  await upload.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":0}'),
  });
  await expect(page.getByRole("alert")).toContainText(/Invalid/);
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear local data" }).click();
  await expect(page.getByLabel("Display precision")).toHaveValue("2");
  await upload.setInputFiles({
    name: "data.json",
    mimeType: "application/json",
    buffer: Buffer.from(backup),
  });
  await expect(page.getByLabel("Display precision")).toHaveValue("4");
  await page.goto("/simulator");
  await expect(page.getByLabel("Rounds per trial")).toHaveValue("125");
});
test("mobile deep links and axe on every page", async ({ page }) => {
  test.setTimeout(55000);
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of [
    "/",
    "/simulator",
    "/strategy-builder",
    "/analytics",
    "/comparison",
    "/library",
    "/settings",
    "/about",
  ]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    await page.reload();
    await audit(page, path);
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      )
      .toBeLessThanOrEqual(375);
  }
  await page.getByRole("button", { name: /Open navigation/ }).click();
  await audit(page, "mobile navigation");
  await page.getByRole("link", { name: "Simulator", exact: true }).click();
  await expect(page).toHaveURL(/simulator/);
});

test("keyboard graph edits, undo, import rejection and library lifecycle", async ({
  page,
}) => {
  await page.goto("/strategy-builder");
  const save = page.getByRole("button", { name: "Save strategy" });
  const node = page.getByRole("combobox", { name: "Selected node" });
  await node.selectOption("double");
  await page.getByLabel("Multiplier").fill("1.5");
  await page.getByRole("button", { name: "Duplicate node" }).click();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(save).toBeEnabled();
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: "Undo" }).click();
  const graph = JSON.parse(await download(page, "Export JSON"));
  expect(
    graph.nodes.find((n: { id: string }) => n.id === "double").data.value,
  ).toBe(1.5);
  await page.goto("/library");
  const upload = page.getByLabel("Strategy JSON file");
  const file = (data: unknown) => ({
    name: "custom.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
  await upload.setInputFiles(file({ ...graph, script: "alert(1)" }));
  await expect(page.getByRole("alert")).toContainText("Invalid strategy");
  await upload.setInputFiles(file(graph));
  await page.getByRole("button", { name: "Rename" }).click();
  await page.getByLabel("New strategy name").fill("Incremental");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(
    page.getByRole("heading", { name: "Incremental" }),
  ).toBeVisible();
  await page.reload();
  await page.getByLabel("Search strategies").fill("Incremental");
  await audit(page, "custom library");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Strategy deleted.")).toBeVisible();
});
test("backup replay rejects altered results and restores genuine experiments", async ({
  page,
}) => {
  await page.goto("/simulator");
  await page
    .getByRole("button", { name: "Run simulation", exact: true })
    .click();
  await page.getByRole("button", { name: "Save experiment" }).click();
  await expect(page).toHaveURL(/analytics\?id=/);
  const url = page.url();
  await page.goto("/settings");
  const data = await download(page, "Export backup");
  const forged = JSON.parse(data);
  forged.experiments[0].result.trials[0].drawdown = 9000;
  const upload = page.getByLabel("Import backup");
  const file = (text: string) => ({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await upload.setInputFiles(file(JSON.stringify(forged)));
  await expect(page.getByRole("alert")).toContainText("Invalid backup");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear local data" }).click();
  await expect(page.getByText(/0 of 100 experiments/)).toBeVisible();
  await upload.setInputFiles(file(data));
  await expect(page.getByText(/1 of 100 experiments/)).toBeVisible();
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Report JSON" })).toBeVisible();
});
