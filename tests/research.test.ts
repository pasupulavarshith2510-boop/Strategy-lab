import { test, expect } from "vitest";
import { defaults } from "../src/features/simulator/types";
import {
  sweep,
  controlled,
  distribution,
} from "../src/features/comparison/design";
import { SimulationEngine } from "../src/simulation/engine/SimulationEngine";
test("sweep creates paired grid, disjoint seeds and reproducible trials", () => {
  const grid = sweep({ ...defaults, seed: "test" }, "1,2", "40,50");
  expect(grid).toHaveLength(8);
  expect(grid.map((c) => c.base)).toEqual([1, 1, 1, 1, 2, 2, 2, 2]);
  expect(grid[0].seed).not.toBe(grid[1].seed);
  expect(grid[0].seed).toBe(grid[6].seed);
  expect(grid[1].seed).toBe(grid[7].seed);
  expect(sweep({ ...defaults, seed: "test" }, "1,2", "40,50")).toEqual(grid);
});
test.each(["", "1,2,", "0", "NaN", "1,1", "1,2,3,4,5,6,7,8,9"])(
  "invalid grid %s",
  (input) => expect(() => sweep(defaults, input, "40,50")).toThrow(),
);
test("controlled reruns align settings but preserve progression parameters", () => {
  const result = controlled([
    { ...defaults, seed: "base" },
    {
      ...defaults,
      seed: "other",
      rounds: 5,
      model: "martingale",
      params: { ...defaults.params, factor: 3 },
    },
  ]);
  expect(result[1]).toMatchObject({
    seed: "base",
    rounds: 500,
    model: "martingale",
    params: { factor: 3 },
  });
});
test("closed final bin retains maximum and equal-valued outcomes", () => {
  const r = SimulationEngine.run({
    ...defaults,
    rounds: 1,
    trials: 100,
    seed: "fixed",
  });
  const bins = distribution([r, r]);
  expect(bins.reduce((n, b) => n + b[0], 0)).toBe(100);
  expect(distribution([{ ...r, trials: [r.trials[0]] }])[0][0]).toBe(1);
});
