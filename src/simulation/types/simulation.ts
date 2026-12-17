import { z } from "zod";
import { configSchema } from "@/features/simulator/types";
export const version = "2.0.0";
const count = z.int().nonnegative().max(10_000_000);
const units = z.number().min(0).max(1e11);
const net = z.number().min(-1e11).max(1e11);
const reason = z.enum([
  "rounds",
  "limit",
  "target",
  "loss",
  "floor",
  "cap",
  "funds",
  "precision",
  "kelly",
  "graph",
]);
export type Reason = z.infer<typeof reason>;
const trial = z.strictObject({
  rounds: count,
  wins: count,
  losses: count,
  net,
  balance: units,
  wagered: units,
  drawdown: units,
  minimum: units,
  reason,
});
const round = z.strictObject({
  round: count.positive(),
  win: z.boolean(),
  roll: z.number().min(0).max(99.99),
  stake: units.positive(),
  net,
  balance: units,
  drawdown: units,
});
const histogram = z.record(z.string().regex(/^(?:[1-9]\d?|100)$/), count);
export const resultSchema = z.strictObject({
  version: z.literal(version),
  config: configSchema,
  trials: z.array(trial).min(1).max(5000),
  history: z.array(round).max(2001),
  streaks: z.strictObject({ win: histogram, loss: histogram }),
});
export type Result = z.infer<typeof resultSchema>;
export type Trial = z.infer<typeof trial>;
export type Round = z.infer<typeof round>;
