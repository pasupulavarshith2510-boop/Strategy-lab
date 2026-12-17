import type { Reason, Result } from "@/simulation/types/simulation";

/** Linear interpolation between adjacent order statistics at (n - 1) p. */
function percentile(sorted: number[], p: number) {
  if (!sorted.length) return 0;
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  return (
    sorted[lower] +
    (sorted[Math.ceil(position)] - sorted[lower]) * (position - lower)
  );
}

/** All trial-level statistics use the full set of trials, irrespective of path sampling. */
export function summarize({ trials, config }: Result) {
  const count = trials.length;
  let net = 0;
  let wagered = 0;
  let rounds = 0;
  let wins = 0;
  let drawdown = 0;
  let ruined = 0;
  const reasons: Partial<Record<Reason, number>> = {};

  for (const trial of trials) {
    net += trial.net;
    wagered += trial.wagered;
    rounds += trial.rounds;
    wins += trial.wins;
    drawdown = Math.max(drawdown, trial.drawdown);
    if (trial.minimum <= config.ruin) ruined++;
    reasons[trial.reason] = (reasons[trial.reason] ?? 0) + 1;
  }

  const sorted = trials.map((t) => t.net).sort((a, b) => a - b);
  const mean = count ? net / count : 0;
  const variance =
    count > 1
      ? sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
        (count - 1)
      : null;
  const sd = variance === null ? null : Math.sqrt(variance);
  const margin = sd === null ? null : (1.96 * sd) / Math.sqrt(count);

  return {
    count,
    mean,
    variance,
    sd,
    net,
    rounds,
    wins,
    wagered,
    drawdown,
    ruined,
    reasons,
    min: sorted.at(0) ?? null,
    max: sorted.at(-1) ?? null,
    p05: percentile(sorted, 0.05),
    median: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
    low: margin === null ? null : mean - margin,
    high: margin === null ? null : mean + margin,
    ruin: count ? ruined / count : 0,
    winRate: rounds ? wins / rounds : null,
    expectedWins: (rounds * config.chance) / 100,
    expectedNet: wagered && config.edge ? (-wagered * config.edge) / 100 : 0,
  };
}
