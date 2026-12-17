import { useState } from "react";
import { useLab } from "@/state/lab";
import { useJob } from "@/workers/useJob";
import { JobStatus } from "../simulator/JobStatus";
import { sweep } from "./design";
import { summarize } from "@/simulation/statistics/Statistics";
import { download } from "@/lib/files";
import { models } from "../simulator/types";
import { Link } from "react-router-dom";

export function Research() {
  const { preferences, experiments } = useLab();
  const [source, setSource] = useState("");
  const base =
    experiments.find((x) => x.id === source)?.result.config ??
    preferences.config;
  const [stakes, setStakes] = useState("1, 2");
  const [chances, setChances] = useState("40, 50");
  const [seed, setSeed] = useState("sensitivity-1");
  const [trials, setTrials] = useState(100);
  const job = useJob();
  const [issue, setIssue] = useState("");
  function run() {
    try {
      const configs = sweep({ ...base, seed, trials }, stakes, chances);
      if (trials < 2) throw Error("Use at least two trials per cell.");
      setIssue("");
      job.run(configs);
    } catch (err) {
      setIssue(err instanceof Error ? err.message : "Check inputs.");
    }
  }
  const fmt = (n: number) => n.toFixed(preferences.precision);
  const rows = job.results
    .filter((_, i) => i % 2 === 0)
    .map((r, i) => {
      const a = summarize(r),
        b = summarize(job.results[i * 2 + 1]);
      const gap = Math.abs(a.mean - b.mean);
      const unstable =
        gap > (1.96 * Math.hypot(a.sd!, b.sd!)) / Math.sqrt(a.count);
      return { config: r.config, a, b, gap, unstable };
    });
  return (
    <>
      <section>
        <h2>Parameter sensitivity</h2>
        <p>
          Hold one axis fixed or vary both. Each combination uses a shared
          exploration stream and a separate validation stream. Up to 16
          combinations, with at most 8 values per axis.
        </p>
        <fieldset disabled={job.busy}>
          <legend>Reference configuration</legend>
          <label>
            Source
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">Simulator defaults</option>
              {experiments.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <p>
            {base.graph?.name ??
              (base.model !== "custom" && models[base.model])}{" "}
            · {base.rounds} rounds · {base.bankroll} units · {base.edge}% edge
          </p>
          <div className="grid">
            <label>
              Base stakes
              <input
                value={stakes}
                onChange={(e) => setStakes(e.target.value)}
              />
            </label>
            <label>
              Win chances (%)
              <input
                value={chances}
                onChange={(e) => setChances(e.target.value)}
              />
            </label>
            <label>
              Trials per stream
              <input
                type="number"
                value={Number.isNaN(trials) ? "" : trials}
                onChange={(e) => setTrials(e.target.valueAsNumber)}
              />
            </label>
            <label>
              Root seed
              <input
                value={seed}
                maxLength={96}
                onChange={(e) => setSeed(e.target.value)}
              />
            </label>
          </div>
          <div className="actions">
            <button className="primary" onClick={run}>
              Run sweep
            </button>
          </div>
        </fieldset>
        {issue && (
          <p role="alert" className="error">
            {issue}
          </p>
        )}
        <JobStatus job={job} />
      </section>
      {!!rows.length && (
        <section>
          <h2>Last completed grid</h2>
          <p>
            {rows[0].config.trials} trials per sample · {rows[0].config.seed}{" "}
            and {job.results[1].config.seed}
          </p>
          <p>
            “Unstable” flags a mean shift above 1.96 times the standard error of
            the difference between independent means. This is an exploratory
            warning for possible overfitting or noise. Repeated selection on
            validation data removes its independence.
          </p>
          <div
            className="scroll"
            tabIndex={0}
            role="region"
            aria-label="Parameter sensitivity"
          >
            <table>
              <thead>
                <tr>
                  <th>Stake</th>
                  <th>Chance</th>
                  <th>Exploration mean</th>
                  <th>Validation mean</th>
                  <th>Absolute shift</th>
                  <th>Validation P05 / P50 / P95</th>
                  <th>Validation ruin</th>
                  <th>Stability</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ config, a, b, gap, unstable }, i) => (
                  <tr key={i}>
                    <td>{config.base}</td>
                    <td>{config.chance}%</td>
                    <td>{fmt(a.mean)}</td>
                    <td>{fmt(b.mean)}</td>
                    <td>{fmt(gap)}</td>
                    <td>{[b.p05, b.median, b.p95].map(fmt).join(" / ")}</td>
                    <td>{fmt(b.ruin * 100)}%</td>
                    <td>{unstable ? "Unstable" : "No flag"}</td>
                    <td>
                      <Link
                        to="/simulator"
                        state={{ config: job.results[i * 2 + 1].config }}
                      >
                        Open validation
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={() =>
              download("sensitivity.json", { rows, results: job.results })
            }
          >
            Export sweep
          </button>
        </section>
      )}
    </>
  );
}
