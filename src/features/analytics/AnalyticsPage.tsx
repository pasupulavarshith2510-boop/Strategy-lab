import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useLab } from "@/state/lab";
import { Report } from "./Report";

export function AnalyticsPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { experiments, deleteExperiment, ready } = useLab();
  const [deleting, setDeleting] = useState(false);
  const id = params.get("id") ?? experiments[0]?.id;
  const selected = experiments.find((e) => e.id === id);

  async function remove() {
    if (
      !selected ||
      !window.confirm(
        `Delete “${selected.name}” and all its results? This cannot be undone.`,
      )
    )
      return;
    setDeleting(true);
    try {
      if (await deleteExperiment(selected.id)) setParams({}, { replace: true });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <h1>Analytics</h1>
      {!ready ? (
        <p role="status">Loading saved experiments…</p>
      ) : !experiments.length ? (
        <section>
          <h2>No saved experiments</h2>
          <p>Run a simulation and save it to review results here.</p>
          <div className="actions">
            <Link className="primary" to="/simulator">
              Open simulator
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section>
            <div className="actions report-filters">
              <label>
                Saved experiment
                <select
                  disabled={deleting}
                  value={selected?.id ?? ""}
                  onChange={(e) => setParams({ id: e.target.value })}
                >
                  {!selected && (
                    <option disabled value="">
                      Select an experiment
                    </option>
                  )}
                  {experiments.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} · {new Date(e.created).toLocaleString()}
                    </option>
                  ))}
                </select>
              </label>
              {selected && (
                <>
                  <button
                    type="button"
                    className="primary"
                    onClick={() =>
                      navigate("/simulator", {
                        state: { config: selected.result.config },
                      })
                    }
                  >
                    Duplicate &amp; rerun
                  </button>
                  <button type="button" disabled={deleting} onClick={remove}>
                    Delete experiment
                  </button>
                </>
              )}
            </div>
            {!selected && (
              <p role="status">
                This experiment could not be found. Choose another saved
                experiment.
              </p>
            )}
          </section>
          {selected && <Report key={selected.id} result={selected.result} />}
        </>
      )}
    </div>
  );
}
