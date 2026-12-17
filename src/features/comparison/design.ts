import { configSchema, type SimulationConfig } from "../simulator/types";
import type { Result } from "@/simulation/types/simulation";
function values(text: string) {
  const items = text.split(",").map((s) => Number(s.trim()));
  if (
    items.some((n) => !Number.isFinite(n) || n <= 0) ||
    items.length > 8 ||
    new Set(items).size !== items.length
  )
    throw Error("Use 1–8 distinct positive values per list.");
  return items;
}
export function sweep(
  config: SimulationConfig,
  stakes: string,
  chances: string,
) {
  const seed = config.seed.trim() || crypto.randomUUID();
  const a = values(stakes),
    b = values(chances);
  if (a.length * b.length > 16) throw Error("Maximum 16 combinations.");
  if (seed.length > 96) throw Error("Shorten the seed to 96 characters.");
  if (config.model === "kelly" && a.length > 1)
    throw Error("Kelly ignores base stake. Set one stake and vary chance.");
  const pairs = a.flatMap((base) =>
    b.flatMap((chance) =>
      ["E", "V"].map((prefix) => ({
        ...config,
        base,
        chance,
        seed: prefix + "-" + seed,
      })),
    ),
  );
  return pairs.map((c) => {
    const parsed = configSchema.safeParse(c);
    if (!parsed.success)
      throw Error("Invalid combination. " + parsed.error.issues[0].message);
    return parsed.data;
  });
}
export function controlled(configs: SimulationConfig[]) {
  const first = configs[0];
  return configs.map(({ model, params, graph }) => ({
    ...first,
    model,
    params,
    graph,
  }));
}
export function distribution(results: Result[]) {
  const all = results.flatMap((r) => r.trials.map((t) => t.net));
  const min = Math.min(...all),
    max = Math.max(...all);
  const n = min === max ? 1 : 12;
  const bins = Array.from({ length: n }, (_, index) => {
    const row: Record<number, number> = {};
    results.forEach((_, i) => (row[i] = 0));
    return Object.assign(row, { start: min + ((max - min) * index) / n });
  });
  results.forEach((r, i) =>
    r.trials.forEach(({ net }) => {
      const index =
        n === 1
          ? 0
          : Math.min(n - 1, Math.floor(((net - min) * n) / (max - min)));
      bins[index][i]++;
    }),
  );
  return bins;
}
