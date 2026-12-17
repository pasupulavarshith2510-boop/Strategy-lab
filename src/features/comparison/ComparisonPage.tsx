import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { useLab } from "@/state/lab";
import { useJob } from "@/workers/useJob";
import { JobStatus } from "../simulator/JobStatus";
import { summarize } from "@/simulation/statistics/Statistics";
import { controlled } from "./design";
import { download } from "@/lib/files";
import { Overlay } from "./Overlay";
import { Research } from "./Research";

export function ComparisonPage() {
  const { experiments, selected, select, preferences } = useLab();
  const [params, update] = useSearchParams();
  const mode = params.get("mode") === "sweep";
  const setMode = (on: boolean) => update(on ? { mode: "sweep" } : {});
  return (
    <>
      <h1>Comparison</h1>
      <p>
        Control the inputs to isolate strategy differences. Sampling uncertainty
        persists even with identical roll streams.
      </p>
      <div className="actions">
        <button aria-pressed={!mode} onClick={() => setMode(false)}>
          Saved experiments
        </button>
        <button aria-pressed={mode} onClick={() => setMode(true)}>
          Parameter sweeps
        </button>
      </div>
      {mode ? (
        <Research />
      ) : (
        <Matched
          selected={selected}
          select={select}
          experiments={experiments}
          precision={preferences.precision}
        />
      )}
    </>
  );
}
function Matched({
  experiments,
  selected,
  select,
  precision,
}: {
  experiments: ReturnType<typeof useLab.getState>["experiments"];
  selected: string[];
  select: (ids: string[]) => Promise<boolean>;
  precision: number;
}) {
  const job = useJob();
  const pending = useLab((s) => s.pendingSelections);
  const chosen = selected.flatMap(
    (id) => experiments.find((e) => e.id === id) ?? [],
  );
  const names = chosen.map((e) => e.name);
  const configs = controlled(chosen.map((e) => e.result.config));
  const c = configs[0];
  const stats = job.results.map(summarize);
  const fmt = (x: number | null) => (x === null ? "—" : x.toFixed(precision));
  return (
    <>
      <section>
        <h2>Controlled comparison</h2>
        <p>
          Select two to four experiments. The first selection supplies every
          setting except the strategy, its parameters and its graph. A new run
          uses the same roll stream for each model.
        </p>
        {experiments.length < 2 && (
          <p>
            <Link to="/simulator">Run and save at least two experiments</Link>{" "}
            to compare them here.
          </p>
        )}
        <fieldset className="grid" disabled={job.busy}>
          <legend className="sr-only">Experiments</legend>
          {experiments.map((e) => {
            const checked = selected.includes(e.id);
            return (
              <label key={e.id}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && chosen.length >= 4}
                  onChange={() => {
                    job.clear();
                    void select(
                      checked
                        ? selected.filter((id) => id !== e.id)
                        : [...selected, e.id],
                    );
                  }}
                />
                {e.name}{" "}
                <small>
                  · {e.result.config.model} ·{" "}
                  {new Date(e.created).toLocaleString()}
                </small>
              </label>
            );
          })}
        </fieldset>
        {c && (
          <p className="muted">
            Reference · {names[0]} · {c.chance}% {c.side} · {c.edge}% edge ·{" "}
            {c.bankroll} units · {c.trials} × {c.rounds} rounds · Seed {c.seed}
          </p>
        )}
        <div className="actions">
          <button
            className="primary"
            disabled={chosen.length < 2 || job.busy || pending > 0}
            onClick={() => job.run(configs)}
          >
            Run comparison
          </button>
          {pending > 0 && <span role="status">Saving selection…</span>}
          <JobStatus job={job} />
        </div>
      </section>
      {!!stats.length && (
        <>
          <section>
            <h2>Matched results</h2>
            <p>
              Ruin means reaching {c.ruin} units or less. Funding failures count
              trials unable to cover the stake. Each approximate 95% interval
              uses the trial mean ± 1.96 sample standard errors. It describes
              that mean separately. One trial cannot estimate uncertainty.
            </p>
            <div
              className="scroll"
              tabIndex={0}
              role="region"
              aria-label="Comparison table"
            >
              <table>
                <thead>
                  <tr>
                    <th>Experiment</th>
                    <th>Mean net</th>
                    <th>95% CI</th>
                    <th>Median</th>
                    <th>P05 / P95</th>
                    <th>Worst drawdown</th>
                    <th>Ruin</th>
                    <th>Funding failures</th>
                    <th>Rounds</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s, i) => (
                    <tr key={i}>
                      <th scope="row">{names[i]}</th>
                      <td>{fmt(s.mean)}</td>
                      <td>
                        {s.low === null
                          ? "Unavailable"
                          : fmt(s.low) + " to " + fmt(s.high)}
                      </td>
                      <td>{fmt(s.median)}</td>
                      <td>
                        {fmt(s.p05)} / {fmt(s.p95)}
                      </td>
                      <td>{fmt(s.drawdown)}</td>
                      <td>{fmt(s.ruin * 100)}%</td>
                      <td>
                        {s.reasons.funds ?? 0} / {s.count}
                      </td>
                      <td>{s.rounds}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={() =>
                download("comparison.json", {
                  names,
                  stats,
                  results: job.results,
                })
              }
            >
              Export comparison
            </button>
          </section>
          <Overlay names={names} results={job.results} />
        </>
      )}
    </>
  );
}
