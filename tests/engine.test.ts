import { expect, test } from "vitest";
import { RollEvaluator } from "../src/simulation/dice/RollEvaluator";
import { PayoutCalculator } from "../src/simulation/dice/PayoutCalculator";
import { SimulationEngine } from "../src/simulation/engine/SimulationEngine";
import { createModel } from "../src/simulation/strategies/StrategyFactory";
import {
  defaults,
  defaultParams,
  type SimulationConfig,
  type Model,
} from "../src/features/simulator/types";
const run = (options: Partial<SimulationConfig> = {}) =>
  SimulationEngine.run({
    ...defaults,
    seed: "fixture",
    chance: 50,
    edge: 0,
    bankroll: 1000,
    base: 1,
    trials: 1,
    rounds: 50,
    ...options,
  });
test.each(["over", "under"] as const)(
  "%s has exactly 1234 winning tickets",
  (side) => {
    let count = 0;
    for (let i = 0; i < 10000; i++)
      if (RollEvaluator.isWin(i / 100, 12.34, side)) count++;
    expect(count).toBe(1234);
  },
);
test("payout includes principal and deducts edge before division", () => {
  expect(PayoutCalculator.getMultiplier(25, 1)).toBe(3.96);
  expect(PayoutCalculator.getMultiplier(30, 0)).toBe(100 / 30);
  expect(() => PayoutCalculator.getMultiplier(NaN, 1)).toThrow();
});
test("seed replay and immutable snapshots across trials", () => {
  const a = run({ trials: 5 });
  expect(a).toEqual(run({ trials: 5 }));
  expect(a.trials).toHaveLength(5);
  expect(new Set(a.trials.map((t) => t.net)).size).toBeGreaterThan(1);
  expect(Object.isFrozen(a.config.params)).toBe(true);
  expect(run({ seed: "other" }).history).not.toEqual(a.history);
  const random = run({ seed: "" });
  expect(random.config.seed).toBeTruthy();
  expect(run(random.config)).toEqual(random);
});
test.each([
  { base: 0 },
  { bankroll: -1 },
  { edge: -1 },
  { chance: 0 },
  { chance: 100 },
  { chance: 99, edge: 1 },
  { rounds: Infinity },
  { trials: 0 },
  { chance: NaN },
  { base: 0.00001 },
  { trials: 5000, rounds: 1000000 },
  { loss: -1 },
  { params: { factor: 0 } },
])("reject %j", (x) =>
  expect(() => run(x as Partial<SimulationConfig>)).toThrow(),
);
test("all hard limits before spending and zero sample", () => {
  for (const [options, reason, rounds] of [
    [{ floor: 1000 }, "floor", 0],
    [{ base: 1001 }, "funds", 0],
    [{ base: 4, cap: 3 }, "cap", 0],
    [{ limit: 3 }, "limit", 3],
    [{}, "rounds", 50],
    [
      { model: "kelly", params: { ...defaultParams, estimate: 49 } },
      "kelly",
      0,
    ],
  ] as const) {
    expect(run(options).trials[0]).toMatchObject({ reason, rounds });
  }
});
test("target, stop loss and floor evaluated on settlement", () => {
  const a = run({ target: 1, loss: 1, trials: 40 });
  expect(new Set(a.trials.map((t) => t.reason))).toEqual(
    new Set(["target", "loss"]),
  );
  expect(a.trials.every((t) => t.rounds === 1)).toBe(true);
  expect(
    run({ floor: 999, trials: 40 }).trials.some(
      (t) => t.reason === "floor" && t.minimum === 999,
    ),
  ).toBe(true);
});
test.each<[Model, number[]]>([
  ["flat", [1, 1, 1, 1]],
  ["martingale", [1, 2, 4, 1]],
  ["fibonacci", [1, 1, 2, 1]],
  ["dAlembert", [1, 2, 3, 2]],
  ["kelly", [2, 2, 2, 2]],
])("%s state", (type, want) => {
  const next = createModel(type, defaultParams, 1, 2);
  expect(
    [null, false, false, true].map((prev) =>
      Number(next(100, prev)?.toFixed(4)),
    ),
  ).toEqual(want);
});
test("zero assumed edge gives zero Kelly and positive stake scales with remaining balance", () => {
  expect(
    createModel("kelly", { ...defaultParams, estimate: 50 }, 1, 2)(100, null),
  ).toBe(0);
  expect(createModel("kelly", defaultParams, 1, 2)(50, null)).toBeCloseTo(1);
});
test("ledger reconciles every round", () => {
  const {
    history,
    trials: [t],
  } = run({ chance: 33.33, base: 1.2345, edge: 1, rounds: 500 });
  expect(t.wins + t.losses).toBe(t.rounds);
  expect(t.balance).toBeCloseTo(1000 + t.net, 8);
  expect(t.wagered).toBeCloseTo(
    history.reduce((a, r) => a + r.stake, 0),
    8,
  );
  expect(t.net).toBeCloseTo(
    history.reduce((a, r) => a + r.net, 0),
    8,
  );
  expect(history.every((r) => r.balance >= 0)).toBe(true);
});
test("large uniform sample fits analytic mean and bounded memory", () => {
  const {
    history,
    trials: [t],
  } = run({ rounds: 1000000, bankroll: 1000000, chance: 25, edge: 1 });
  expect(history.length).toBeLessThanOrEqual(2001);
  expect(history.at(-1)?.round).toBe(1000000);
  expect(Math.abs(t.wins - 250000)).toBeLessThan(2500);
  expect(t.net).toBeCloseTo(t.wins * 3.96 - 1000000, 6);
});
import {
  builtInGraph,
  stopGraph,
} from "../src/features/strategy-builder/templates";
test("Kelly inside a graph preserves zero-edge stop classification", () => {
  const graph = builtInGraph("kelly");
  const data = graph.nodes[1].data;
  if (data.kind !== "progression") throw Error("Missing Kelly model");
  data.params.estimate = 50;
  expect(run({ model: "custom", graph }).trials[0]).toMatchObject({
    reason: "kelly",
    rounds: 0,
  });
});
test("graph stop is honored before a fourth consecutive loss", () => {
  const result = run({ model: "custom", graph: stopGraph(), chance: 0.01 });
  expect(result.trials[0]).toMatchObject({
    rounds: 3,
    reason: "graph",
    balance: 997,
  });
});
test("numeric ceiling stops before a potentially unsafe payout", () => {
  expect(
    run({ base: 1e8, bankroll: 1e8, chance: 0.01 }).trials[0],
  ).toMatchObject({ reason: "precision", rounds: 0 });
});
test("regression seed and exact ledger fixture for engine v2", () => {
  const result = run({ seed: "benchmark", rounds: 5, edge: 1 });
  expect(result.history.map((r) => r.roll)).toEqual([
    51.42, 17.28, 55.15, 1.87, 30.52,
  ]);
  expect(result.trials[0]).toMatchObject({
    wins: 3,
    losses: 2,
    wagered: 5,
    balance: 1000.94,
    net: 0.94,
    minimum: 998.98,
    drawdown: 1.02,
  });
});
test("fractional payout settles half ticks upward", () => {
  const result = run({ edge: 25, rounds: 5, seed: "benchmark", base: 0.0001 });
  expect(result.history[1].net).toBe(0.0001);
});
test.each(["flat", "martingale", "dAlembert", "fibonacci", "kelly"] as const)(
  "full ledger and sampling invariants across %s paths",
  (model) => {
    for (const [chance, edge] of [
      [0.01, 1],
      [33.33, 1.23],
      [50, 0],
      [99.99, 0],
    ]) {
      const result = run({
        model,
        rounds: 3500,
        bankroll: 100,
        trials: 24,
        chance,
        edge,
      });
      expect(result.trials).toHaveLength(24);
      for (const t of result.trials) {
        expect(t.rounds).toBe(t.wins + t.losses);
        expect(t.balance).toBeCloseTo(100 + t.net, 6);
        expect(t.minimum).toBeGreaterThanOrEqual(0);
        expect(t.drawdown).toBeGreaterThanOrEqual(0);
        expect(
          Object.values(t).every(
            (v) => typeof v !== "number" || Number.isFinite(v),
          ),
        ).toBe(true);
      }
      expect(result.history.at(-1)?.balance ?? 100).toBe(
        result.trials[0].balance,
      );
    }
  },
);
test.each([
  { factor: 1 },
  { factor: Infinity },
  { estimate: 100.01 },
  { fraction: 0 },
  { fraction: 1.1 },
  { increase: 0 },
  { decrease: -1 },
])("reject invalid model parameter %j", (patch) => {
  expect(() => run({ params: { ...defaultParams, ...patch } })).toThrow();
});
