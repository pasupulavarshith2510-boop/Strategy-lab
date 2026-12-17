import { lazy, Suspense, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Play, Save } from "lucide-react";
import { Configuration } from "./Configuration";
import { JobStatus } from "./JobStatus";
import { useJob } from "@/workers/useJob";
import { useLab } from "@/state/lab";
const Report = lazy(() =>
  import("@/features/analytics/Report").then((m) => ({ default: m.Report })),
);
import { configSchema, models, type SimulationConfig } from "./types";

export function SimulatorPage() {
  const location = useLocation();
  return <Workspace key={location.key} />;
}
function Workspace() {
  const { preferences, save } = useLab();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [config, setConfig] = useState<SimulationConfig>(() => {
    const original = preferences.config;
    const value =
      state?.config ??
      (state?.graph
        ? { ...original, model: "custom", graph: state.graph }
        : state?.model
          ? { ...original, model: state.model, graph: undefined }
          : original);
    return configSchema.safeParse(value).data ?? original;
  });
  const job = useJob();
  const result = job.results[0];
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  function run() {
    const parsed = configSchema.safeParse(config);
    if (!parsed.success) return;
    const c = parsed.data;
    setName(c.model === "custom" ? c.graph!.name : models[c.model]);
    job.run([c]);
  }
  async function archive() {
    const id = crypto.randomUUID();
    setSaving(true);
    if (await save({ id, name: name.trim(), created: Date.now(), result }))
      navigate("/analytics?id=" + id);
    else setSaving(false);
  }
  return (
    <>
      <h1>Dice simulator</h1>
      <p>
        Study a single path or increase trials for a Monte Carlo experiment. All
        amounts are virtual units.
      </p>
      <section>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!job.busy) run();
          }}
        >
          <fieldset disabled={job.busy} className="config-form">
            <legend>Experiment setup</legend>
            <Configuration config={config} change={setConfig} />
            <div className="actions">
              <button
                className="primary"
                disabled={!configSchema.safeParse(config).success}
              >
                <Play size={16} />
                Run simulation
              </button>
              <button
                type="button"
                onClick={() => setConfig(preferences.config)}
              >
                Load defaults
              </button>
              <Link to="/comparison?mode=sweep">Parameter sweeps</Link>
            </div>
          </fieldset>
          <JobStatus job={job} />
        </form>
      </section>
      {result && (
        <>
          <section>
            <h2>Completed run</h2>
            <p>
              Results reflect the last completed configuration. Editing inputs
              leaves this snapshot unchanged.
            </p>
            <div className="actions">
              <label>
                Experiment name
                <input
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button
                className="primary"
                disabled={!name.trim() || saving}
                onClick={archive}
              >
                <Save size={16} />
                Save experiment
              </button>
              <button
                onClick={() => {
                  setConfig(result.config);
                  job.run([result.config]);
                }}
              >
                Rerun same seed
              </button>
            </div>
          </section>
          <Suspense fallback={<p role="status">Preparing report…</p>}>
            <Report result={result} />
          </Suspense>
        </>
      )}
    </>
  );
}
