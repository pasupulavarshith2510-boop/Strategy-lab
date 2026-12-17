import { test, expect } from "vitest";
import { execute, type ResponseMessage } from "../src/workers/protocol";
import { defaults } from "../src/features/simulator/types";
test("worker rejects bad jobs then completes a bounded batch with progress and shared streams", () => {
  const events: ResponseMessage[] = [];
  const post = (event: ResponseMessage) => events.push(event);
  execute({ id: "bad", configs: [{ ...defaults, trials: -1 }] }, post);
  expect(events.at(-1)).toMatchObject({ id: "bad", type: "error" });
  const config = {
    ...defaults,
    seed: "shared",
    trials: 3,
    rounds: 20000,
    bankroll: 1e6,
  };
  execute({ id: "ok", configs: [config, config] }, post);
  expect(
    events.some(
      (e) => e.type === "progress" && e.id === "ok" && e.progress > 0,
    ),
  ).toBe(true);
  const final = events.at(-1);
  expect(final?.type).toEqual("done");
  if (final?.type === "done") {
    expect(final.results.length).toBe(2);
    expect(final.results[0]).toEqual(final.results[1]);
  }
});
test("aggregate workload ceiling applies across jobs", () => {
  const events: ResponseMessage[] = [];
  execute(
    {
      id: "bad",
      configs: Array(3).fill({ ...defaults, trials: 10, rounds: 1e6 }),
    },
    (event) => events.push(event),
  );
  expect(events).toMatchObject([{ id: "bad", type: "error" }]);
});
