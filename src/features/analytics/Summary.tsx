import type { Result } from "@/simulation/types/simulation";
import { models } from "@/simulation/models";
import type { summarize } from "@/simulation/statistics/Statistics";

interface Props {
  result: Result;
  stats: ReturnType<typeof summarize>;
  format: (value: number) => string;
}

export function Summary({ result, stats, format }: Props) {
  const { config } = result;
  const strategy =
    config.model === "custom" ? config.graph?.name : models[config.model];
  const value = (n: number | null) => (n === null ? "Unavailable" : format(n));
  const metrics = [
    ["Mean net", value(stats.mean)],
    ["Median net", value(stats.median)],
    ["Max drawdown", value(stats.drawdown)],
    ["Risk of ruin", `${value(stats.ruin * 100)}%`],
    ["5th percentile", value(stats.p05)],
    ["95th percentile", value(stats.p95)],
    ["Sample SD", value(stats.sd)],
    ["Sample variance (units²)", value(stats.variance)],
  ];
  return (
    <section>
      <h2>Trial results · {strategy}</h2>
      <p>
        {stats.count.toLocaleString()} {stats.count === 1 ? "trial" : "trials"}{" "}
        · {stats.rounds.toLocaleString()} rounds · {format(config.bankroll)}{" "}
        starting units · {config.chance}% win chance
      </p>
      <dl className="report-metrics">
        {metrics.map(([name, amount]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{amount}</dd>
          </div>
        ))}
      </dl>
      <p>
        <strong>95% confidence interval for mean net</strong>{" "}
        {stats.low === null
          ? "requires at least two trials, as do sample SD and variance."
          : `${value(stats.low)} to ${value(stats.high)} units.`}
      </p>
      <p>
        {stats.ruined} of {stats.count} trials reached a balance of{" "}
        {format(config.ruin)} units or less, including trials that later
        recovered. Maximum drawdown is the largest drop from a prior peak in any
        trial.
      </p>
      <p className="muted">
        Small samples can miss rare losses. These results describe the simulated
        horizon only.
      </p>
      <details>
        <summary>Calculation method and run settings</summary>
        <p>
          Each trial contributes one final net change in units. Percentiles
          interpolate between sorted outcomes at position (n − 1) × p, counting
          from zero. Sample variance divides by n − 1. The interval uses a
          normal approximation, mean ± 1.96 × sample standard deviation / √n,
          assuming independent trials. It can be unreliable with few trials or
          skewed outcomes. It estimates uncertainty in the mean. Individual
          outcomes can fall well outside this interval.
        </p>
        <p>
          Engine {result.version} · Seed <code>{config.seed}</code>
        </p>
        <pre>{JSON.stringify(config, null, 2)}</pre>
      </details>
    </section>
  );
}
