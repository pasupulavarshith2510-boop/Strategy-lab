import { useMemo } from "react";
import { download } from "@/lib/files";
import { summarize } from "@/simulation/statistics/Statistics";
import type { Result } from "@/simulation/types/simulation";
import { useLab } from "@/state/lab";
import { Charts } from "./Charts";
import { roundCSV, trialCSV } from "./data";
import { Details } from "./Details";
import { History } from "./History";
import { Summary } from "./Summary";
import "./report.css";

export function Report({ result }: { result: Result }) {
  const {
    preferences: { precision },
  } = useLab();
  const stats = useMemo(() => summarize(result), [result]);
  const format = useMemo(
    () =>
      new Intl.NumberFormat("en-US", { maximumFractionDigits: precision })
        .format,
    [precision],
  );

  if (!stats.count)
    return (
      <section>
        <h2>Trial results</h2>
        <p>No trials were recorded.</p>
      </section>
    );
  return (
    <div className="trial-report">
      <div className="actions">
        <button
          type="button"
          onClick={() =>
            download("report.json", {
              ...result,
              statistics: stats,
              methodology: {
                interval:
                  "95% normal approximation, mean ± 1.96 × sample SD / sqrt(trial count)",
                percentiles:
                  "Linear interpolation at (n - 1) p on sorted net outcomes",
                ruin: "Fraction of trials where minimum balance <= config.ruin",
                expectedNet:
                  "Total wagered × negative edge fraction before rounding",
                history:
                  "Trial 1 only, potentially sampled. Streaks cover all trials. Bin 100 includes longer runs.",
              },
            })
          }
        >
          Report JSON
        </button>
        <button
          type="button"
          onClick={() => download("trials.csv", trialCSV(result.trials))}
        >
          Trials CSV
        </button>
        <button
          type="button"
          disabled={!result.history.length}
          onClick={() =>
            download("trial-1-rounds.csv", roundCSV(result.history))
          }
        >
          Trial 1 rounds CSV
        </button>
      </div>
      <Summary result={result} stats={stats} format={format} />
      <Charts result={result} format={format} />
      <Details result={result} stats={stats} format={format} />
      <History key={result.config.seed} result={result} format={format} />
    </div>
  );
}
