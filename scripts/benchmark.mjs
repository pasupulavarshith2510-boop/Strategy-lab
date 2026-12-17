import { preview } from "vite";
import { chromium } from "@playwright/test";
import { cpus } from "node:os";
import { readdir } from "node:fs/promises";
import assert from "node:assert/strict";

const server = await preview({
  preview: { host: "127.0.0.1", port: 4196, strictPort: true },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:4196/simulator");
  await page.getByLabel("Seed", { exact: true }).fill("benchmark");
  await page
    .getByRole("button", { name: "Run simulation", exact: true })
    .click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Report JSON" }).click();
  const { readFile } = await import("node:fs/promises");
  const { config, history } = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  console.log(
    browser.version(),
    cpus()[0].model,
    history.slice(0, 5).map((h) => h.roll),
  );
  const url =
    "/assets/" +
    (await readdir("dist/assets")).find((n) =>
      /^simulation\.worker-.*\.js$/.test(n),
    );
  for (const [trials, rounds] of [
    [1, 100000],
    [1000, 1000],
    [10, 1000000],
  ]) {
    const samples = [];
    for (let i = 0; i < 5; i++) {
      const measurement = await page.evaluate(
        ({ url, config }) =>
          new Promise((resolve, reject) => {
            const start = performance.now();
            let frames = 0;
            const worker = new Worker(url, { type: "module" });
            let handle;
            const frame = () => {
              frames++;
              handle = requestAnimationFrame(frame);
            };
            handle = requestAnimationFrame(frame);
            worker.onmessage = ({ data }) => {
              if (data.type === "progress") return;
              worker.terminate();
              cancelAnimationFrame(handle);
              if (data.type === "error") return reject(Error(data.message));
              const end = performance.now();
              const result = data.results[0];
              resolve({
                ms: Math.round((end - start) * 10) / 10,
                frames,
                completed: result.trials.reduce((n, t) => n + t.rounds, 0),
                retained: result.history.length,
              });
            };
            worker.onerror = () => reject(Error("Worker failed"));
            worker.postMessage({ id: "benchmark", configs: [config] });
          }),
        { url, config: { ...config, bankroll: 10000000, trials, rounds } },
      );
      assert.equal(measurement.completed, trials * rounds);
      samples.push(measurement);
    }
    samples.sort((a, b) => a.ms - b.ms);
    console.log({
      trials,
      rounds,
      median: samples[2],
      times: samples.map((s) => s.ms),
    });
  }
} finally {
  await browser.close();
  await server.close();
}
