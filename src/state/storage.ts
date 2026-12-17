import { z } from "zod";
import { resultSchema } from "@/simulation/types/simulation";
import { graphSchema } from "@/simulation/graph";
import { configSchema, defaults, maxWork } from "@/features/simulator/types";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
export const preferencesSchema = z
  .strictObject({
    theme: z.enum(["dark", "light", "system"]),
    precision: z.int().min(0).max(4),
    reduced: z.boolean(),
    workload: z.int().min(1000).max(maxWork),
    config: configSchema,
  })
  .refine(
    (p) => p.workload >= p.config.trials * p.config.rounds,
    "Default run exceeds workload preference.",
  );
export type Preferences = z.infer<typeof preferencesSchema>;
export const initialPreferences: Preferences = {
  theme: "dark",
  precision: 2,
  reduced: false,
  workload: maxWork,
  config: defaults,
};
export const experimentSchema = z
  .strictObject({
    id,
    name: z.string().trim().min(1).max(80),
    created: z.int().min(0).max(8640000000000000),
    result: resultSchema,
  })
  .refine(({ result: r }) => {
    const { trials, config: c, history } = r;
    if (!c.seed || trials.length !== c.trials) return false;
    const max = Math.min(c.rounds, c.limit || c.rounds);
    if (
      trials.some(
        (t) =>
          t.wins + t.losses !== t.rounds ||
          t.rounds > max ||
          Math.abs(t.balance - c.bankroll - t.net) > 0.00004 ||
          t.minimum > Math.min(t.balance, c.bankroll) ||
          (t.rounds > 0 && t.wagered === 0),
      )
    )
      return false;
    const first = trials[0];
    if (!first) return false;
    if (
      (history.at(-1)?.round ?? 0) !== first.rounds ||
      (history.at(-1)?.balance ?? c.bankroll) !== first.balance
    )
      return false;
    return history.every(
      (r, i) => r.round > (history[i - 1]?.round ?? 0) && r.win === r.net >= 0,
    );
  }, "Inconsistent result ledger");
export type Experiment = z.infer<typeof experimentSchema>;
export const selections = z.array(id).max(4);
const backup = z
  .strictObject({
    version: z.literal(2),
    experiments: z.array(experimentSchema).max(100),
    graphs: z.array(graphSchema).max(200),
    preferences: preferencesSchema,
    selected: selections,
  })
  .refine((data) => {
    const ids = new Set(data.experiments.map((e) => e.id));
    return (
      ids.size === data.experiments.length &&
      new Set(data.graphs.map((g) => g.id)).size === data.graphs.length &&
      new Set(data.selected).size === data.selected.length &&
      data.selected.every((i) => ids.has(i))
    );
  }, "Duplicate or invalid IDs.");
export type Backup = z.infer<typeof backup>;
export function migrate(raw: unknown): Backup {
  if (raw && typeof raw === "object" && "version" in raw && raw.version === 1)
    return backup.parse({
      ...raw,
      version: 2,
      preferences: initialPreferences,
      selected: [],
    });
  return backup.parse(raw);
}
