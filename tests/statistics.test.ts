import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage";
import { summarize } from "@/simulation/statistics/Statistics";
import type { Result, Trial } from "@/simulation/types/simulation";
import { histogram, roundCSV, trialCSV } from "@/features/analytics/data";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { History } from "@/features/analytics/History";
import { Charts } from "@/features/analytics/Charts";
import { Details } from "@/features/analytics/Details";
import { defaultParams } from "@/simulation/models";
import { Summary } from "@/features/analytics/Summary";

const trials: Trial[] = [
  {
    rounds: 3,
    wins: 2,
    losses: 1,
    net: 5,
    balance: 105,
    wagered: 15,
    drawdown: 5,
    minimum: 95,
    reason: "rounds",
  },
  {
    rounds: 3,
    wins: 1,
    losses: 2,
    net: -5,
    balance: 95,
    wagered: 15,
    drawdown: 10,
    minimum: 90,
    reason: "rounds",
  },
  {
    rounds: 2,
    wins: 2,
    losses: 0,
    net: 10,
    balance: 110,
    wagered: 10,
    drawdown: 0,
    minimum: 100,
    reason: "target",
  },
  {
    rounds: 2,
    wins: 1,
    losses: 1,
    net: 0,
    balance: 100,
    wagered: 10,
    drawdown: 5,
    minimum: 100,
    reason: "cap",
  },
];

// The browser store opens IndexedDB at module load. Supply saved records directly for SSR.
vi.mock("@/state/lab", () => ({
  useLab: () => ({
    ready: true,
    preferences: { precision: 2 },
    experiments: ["first", "second"].map((id) => {
      const result = fixture();
      result.config.seed = "seed-" + id;
      return { id, result, name: id, created: 123 };
    }),
  }),
}));

function openReport(id: string) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: ["/analytics?id=" + id] },
      createElement(AnalyticsPage),
    ),
  );
}

it("reopens the requested saved report and avoids showing another result for stale links", () => {
  const html = openReport("second");
  expect(html).toContain("seed-second");
  expect(html).not.toContain("seed-first");
  expect(openReport("stale")).not.toContain("seed-first");
});

function fixture(rows = trials): Result {
  return {
    version: "2.0.0",
    config: {
      bankroll: 100,
      base: 5,
      chance: 50,
      edge: 0,
      side: "under",
      rounds: 3,
      trials: rows.length,
      seed: "example",
      model: "flat",
      params: defaultParams,
      target: 10,
      loss: 0,
      floor: 0,
      cap: 0,
      limit: 0,
      ruin: 90,
    },
    history: [],
    trials: rows,
    streaks: { win: {}, loss: {} },
  };
}

describe("trial net outcomes", () => {
  it("interpolates percentiles without changing trial order", () => {
    const result = fixture();
    const stats = summarize(result);
    expect(stats).toMatchObject({
      mean: 2.5,
      median: 2.5,
      p05: -4.25,
      p95: expect.closeTo(9.25, 12),
    });
    expect(result.trials.map((row) => row.net)).toEqual([5, -5, 10, 0]);
  });

  it("uses sample variance and a 95% normal interval for the mean", () => {
    const stats = summarize(fixture());
    expect(stats.variance).toBeCloseTo(41.666667, 5);
    expect(stats.sd).toBeCloseTo(6.454972, 5);
    expect(stats.low).toBeCloseTo(-3.825873, 4);
    expect(stats.high).toBeCloseTo(8.825873, 4);
  });

  it("includes a trial that touches the ruin threshold and recovers", () => {
    expect(summarize(fixture())).toMatchObject({
      ruin: 0.25,
      drawdown: 10,
      reasons: { rounds: 2, target: 1, cap: 1 },
    });
  });

  it("pools rounds across trials with different lengths when comparing to the model", () => {
    const result = fixture();
    result.config.edge = 1;
    expect(summarize(result)).toMatchObject({
      rounds: 10,
      wins: 6,
      winRate: 0.6,
      expectedWins: 5,
      wagered: 50,
      expectedNet: -0.5,
    });
  });

  it("does not report sample dispersion or confidence limits for a single trial", () => {
    expect(summarize(fixture(trials.slice(0, 1)))).toMatchObject({
      median: 5,
      p05: 5,
      p95: 5,
      variance: null,
      sd: null,
      low: null,
      high: null,
    });
  });

  it("keeps empty summaries serializable and distinguishes an undefined win rate", () => {
    const stats = summarize(fixture([]));
    expect(stats).toMatchObject({
      rounds: 0,
      winRate: null,
      low: null,
      high: null,
    });
    expect(JSON.parse(JSON.stringify(stats))).toEqual(stats);
  });
});

describe("report data", () => {
  it("explains why a single trial has no confidence interval", () => {
    const result = fixture(trials.slice(0, 1));
    const html = renderToStaticMarkup(
      createElement(Summary, {
        result,
        stats: summarize(result),
        format: String,
      }),
    );
    expect(html).toContain("at least two trials");
    expect(html).not.toMatch(/NaN|Infinity|null/);
  });
  it("distinguishes completed streak counts from streak length and preserves the open-ended bin", () => {
    const result = fixture();
    result.streaks = { win: { 100: 2 }, loss: { 9: 7 } };
    const html = renderToStaticMarkup(
      createElement(Details, {
        result,
        stats: summarize(result),
        format: String,
      }),
    );
    expect(html).toContain("100+");
    expect(html).toContain(">7<");
    expect(html).toContain("60%");
  });
  it("identifies the extent of first-trial sampling and retains a readable distribution", () => {
    const result = fixture();
    result.history = [
      {
        round: 3,
        win: true,
        stake: 5,
        roll: 2,
        net: 5,
        balance: 105,
        drawdown: 0,
      },
    ];
    const html = renderToStaticMarkup(
      createElement(Charts, { result, format: String }),
    );
    expect(html).toContain("1 of 3");
    expect(html).toContain("-5");
    expect(html).toContain("10");
  });
  it("shows only a page of trial records and still reports the full count", () => {
    const result = fixture(Array.from({ length: 101 }, () => trials[0]));
    const html = renderToStaticMarkup(
      createElement(History, { result, format: String }),
    );
    expect(html).toContain("101");
    expect(html.match(/<tr>/g)?.length).toBeLessThan(101);
    expect(html).toContain("Completed");
  });
  it("places the maximum in the last bin and counts each boundary only once", () => {
    const bins = histogram(trials, 3);
    expect(bins.map((bin) => bin.count)).toEqual([1, 1, 2]);
  });

  it("collapses equal outcomes to a single bin and leaves empty charts empty", () => {
    expect(histogram([trials[0], trials[0]])).toMatchObject([{ count: 2 }]);
    expect(histogram([])).toEqual([]);
  });

  it("preserves trial numbers and stop reasons in the CSV", () => {
    const csv = trialCSV(trials).trim().split(/\r?\n/);
    expect(csv).toHaveLength(5);
    expect(csv[2]).toBe("2,3,1,2,15,-5,95,90,10,rounds");
  });

  it("exports sampled round numbers and unrounded values", () => {
    const csv = roundCSV([
      {
        round: 437,
        roll: 12.34,
        win: true,
        stake: 5,
        net: 4.123456,
        balance: 104.123456,
        drawdown: 0,
      },
    ]);
    expect(csv.trim().split(/\r?\n/)[1]).toBe(
      "437,12.34,win,5,4.123456,104.123456,0",
    );
  });
});
