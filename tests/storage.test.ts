import { test, expect } from "vitest";
import {
  migrate,
  initialPreferences,
  experimentSchema,
} from "../src/state/storage";
import { defaults } from "../src/features/simulator/types";
import { SimulationEngine } from "../src/simulation/engine/SimulationEngine";
const item = {
  id: "a",
  name: "test",
  created: 123,
  result: SimulationEngine.run({ ...defaults, seed: "x" }),
};
test("v1 saved results migrate with preferences and no selections", () => {
  expect(migrate({ version: 1, experiments: [item], graphs: [] })).toEqual({
    version: 2,
    experiments: [item],
    graphs: [],
    preferences: initialPreferences,
    selected: [],
  });
});
test("malformed, duplicate or inconsistent records cannot be imported", () => {
  expect(() => migrate({ version: 3 })).toThrow();
  expect(() =>
    migrate({ version: 1, experiments: [item, item], graphs: [] }),
  ).toThrow();
  expect(() =>
    migrate({ version: 1, experiments: [item], graphs: [{}] }),
  ).toThrow();
  const bad = structuredClone(item);
  bad.result.trials[0].wins++;
  expect(experimentSchema.safeParse(bad).success).toBe(false);
});
test("generated results can be archived including early stops", () => {
  for (const model of [
    "flat",
    "martingale",
    "dAlembert",
    "fibonacci",
    "kelly",
  ] as const) {
    const result = SimulationEngine.run({
      ...defaults,
      model,
      rounds: 20000,
      trials: 5,
      seed: "risk",
    });
    expect(experimentSchema.parse({ ...item, result }).result).toEqual(result);
  }
});
