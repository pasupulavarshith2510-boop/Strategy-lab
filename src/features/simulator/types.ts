import { z } from "zod";
import {
  amount,
  percent,
  models,
  defaultParams,
  paramsSchema,
  type Model,
} from "@/simulation/models";
import { graphSchema } from "@/simulation/graph";
export * from "@/simulation/models";
export const maxWork = 10_000_000;
export const configSchema = z
  .strictObject({
    bankroll: amount.positive(),
    base: amount.positive(),
    chance: percent.positive().lt(100),
    edge: percent.lt(100),
    side: z.enum(["under", "over"]),
    rounds: z.int().min(1).max(1_000_000),
    trials: z.int().min(1).max(5000),
    seed: z.string().trim().max(100),
    model: z.enum([...(Object.keys(models) as Model[]), "custom"] as const),
    params: paramsSchema,
    graph: graphSchema.optional(),
    target: amount,
    loss: amount,
    floor: amount,
    cap: amount,
    limit: z.int().min(0).max(1_000_000),
    ruin: amount,
  })
  .superRefine((c, ctx) => {
    const error = (key: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [key], message });
    if (Math.round(c.chance * 100) + Math.round(c.edge * 100) >= 10000)
      error("edge", "Chance plus edge must be below 100%.");
    if (c.trials * c.rounds > maxWork)
      error("trials", "Maximum 10 million requested rounds per run.");
    if ((c.model === "custom") !== !!c.graph)
      error("model", "Select a matching strategy definition.");
    if (c.ruin >= c.bankroll)
      error("ruin", "Threshold must be below the starting balance.");
  });
export type SimulationConfig = z.infer<typeof configSchema>;
export const defaults: SimulationConfig = {
  bankroll: 1000,
  base: 1,
  chance: 50,
  edge: 1,
  side: "under",
  rounds: 500,
  trials: 1,
  seed: "",
  model: "flat",
  params: defaultParams,
  target: 0,
  loss: 0,
  floor: 0,
  cap: 0,
  limit: 0,
  ruin: 0,
};
