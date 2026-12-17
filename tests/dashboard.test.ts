import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Sidebar } from "../src/components/layout/Sidebar";
import { QuickActions } from "../src/features/dashboard/QuickActions";
import { RecentSimulations } from "../src/features/dashboard/RecentSimulations";
import { SimulationEngine } from "../src/simulation/engine/SimulationEngine";
import { defaults } from "../src/features/simulator/types";
import { summarize } from "../src/features/dashboard/summary";

it("gives mobile users a close control and keeps the page heading for the content", () => {
  const html = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: ["/analytics"] },
      createElement(Sidebar, { onNavigate: () => undefined }),
    ),
  );
  expect(html).toContain('aria-label="Close navigation menu"');
  expect(html).toMatch(/<a [^>]*aria-current="page"[^>]*href="\/analytics"/);
  expect(html).not.toContain("<h1");
});

describe("dashboard totals", () => {
  it("weights wins by rounds, net by trials and uses each experiment's own ruin threshold", () => {
    const { totals, recent } = summarize([
      {
        created: 12,
        result: {
          config: { ruin: 10 },
          trials: [
            { rounds: 4, wins: 2, net: 1, minimum: 11 },
            { rounds: 3, wins: 1, net: -2, minimum: 10 },
            { rounds: 2, wins: 2, net: 2, minimum: 15 },
          ],
        },
      },
      {
        created: 14,
        result: {
          config: { ruin: 5 },
          trials: [{ rounds: 1, wins: 0, net: -5, minimum: 6 }],
        },
      },
    ]);
    expect(totals).toMatchObject({
      trials: 4,
      rounds: 10,
      winRate: 50,
      meanNet: -1,
      ruinRate: 25,
    });
    expect(recent.map((row) => row.meanNet)).toEqual([-5, 1 / 3]);
  });

  it("distinguishes unobserved rates from measured zeroes", () => {
    expect(summarize([]).totals).toMatchObject({
      winRate: null,
      meanNet: null,
      ruinRate: null,
    });
    const { totals } = summarize([
      {
        created: 0,
        result: {
          config: { ruin: 0 },
          trials: [{ rounds: 0, wins: 0, net: 0, minimum: 100 }],
        },
      },
    ]);
    expect(totals).toMatchObject({ winRate: null, meanNet: 0, ruinRate: 0 });
  });

  it("counts older experiments even outside the recent list and keeps the source order intact", () => {
    const experiments = Array.from({ length: 15 }, (_, created) => ({
      created,
      result: {
        config: { ruin: 0 },
        trials: [{ rounds: 2, wins: 1, net: 0, minimum: 99 }],
      },
    }));
    const { recent, totals } = summarize(experiments);
    expect(recent[0].experiment.created).toBe(14);
    expect(recent.length).toBeLessThan(experiments.length);
    expect(totals.rounds).toBe(30);
    expect(experiments[0].created).toBe(0);
  });
});
it("shows the user's default setup and an accessible route into the first simulation", () => {
  const html = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(QuickActions, {
        config: { ...defaults, model: "fibonacci", rounds: 753 },
      }),
    ),
  );
  expect(html).toContain('href="/simulator"');
  expect(html).toContain("Fibonacci");
  expect(html).toContain("753");
});

it("links a saved experiment by ID and shows the name as plain text", () => {
  const result = SimulationEngine.run({
    ...defaults,
    seed: "dashboard",
    rounds: 4,
  });
  const { recent } = summarize([
    { id: "x_153", name: "<baseline>", created: 123, result },
  ]);
  const html = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(RecentSimulations, { recent, precision: 2 }),
    ),
  );
  expect(html).toContain('href="/analytics?id=x_153"');
  expect(html).toContain("&lt;baseline&gt;");
});
