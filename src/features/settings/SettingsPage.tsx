import { useEffect, useRef, useState } from "react";
import { useLab } from "@/state/lab";
import {
  initialPreferences,
  preferencesSchema,
  type Backup,
  type Preferences,
} from "@/state/storage";
import { useLayoutStore } from "@/state/layout-store";
import { Configuration } from "../simulator/Configuration";
import { download } from "@/lib/files";

export function SettingsPage() {
  const { preferences, experiments, graphs, selected, configure, restore } =
    useLab();
  const [draft, setDraft] = useState(preferences);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const job = useRef<Worker | null>(null);
  const parsed = preferencesSchema.safeParse(draft);
  function patch(values: Partial<Preferences>) {
    setMessage("");
    setError("");
    setDraft({ ...draft, ...values });
  }
  async function apply(p: Preferences) {
    if (await configure(p)) {
      setDraft(p);
      setMessage("Preferences saved.");
    }
  }
  function clearLayout() {
    useLayoutStore.getState().setSidebarCollapsed(false);
    useLayoutStore.persist.clearStorage();
  }
  async function replace(data: Backup) {
    if (await restore(data)) {
      clearLayout();
      setDraft(data.preferences);
      setMessage("Local workspace replaced.");
      setError("");
    }
  }
  useEffect(() => () => job.current?.terminate(), []);
  function verify(file: File) {
    setError("");
    setMessage("");
    try {
      const worker = new Worker(
        new URL("../../workers/backup.worker.ts", import.meta.url),
        { type: "module" },
      );
      job.current = worker;
      setChecking(true);
      const finish = () => {
        worker.terminate();
        job.current = null;
        setChecking(false);
      };
      worker.onmessage = ({ data }: MessageEvent<Backup | null>) => {
        finish();
        if (!data) {
          setError("Invalid backup or inconsistent results. No data changed.");
          return;
        }
        if (
          confirm(
            "Replace local strategies, experiments and preferences with the verified backup?",
          )
        )
          void replace(data);
      };
      worker.onerror = () => {
        finish();
        setError("Could not check the backup. No data changed.");
      };
      worker.postMessage(file);
    } catch {
      setChecking(false);
      setError("Cannot start backup verification.");
    }
  }
  return (
    <>
      <h1>Settings</h1>
      <p>
        Defaults apply to new simulations. Saved results keep their own
        configuration.
      </p>
      <section>
        <h2>Workspace preferences</h2>
        <div className="grid">
          <label>
            Theme
            <select
              aria-label="Theme"
              value={draft.theme}
              onChange={(e) =>
                patch({ theme: e.target.value as Preferences["theme"] })
              }
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </label>
          <label>
            Display precision
            <input
              type="number"
              min={0}
              max={4}
              value={Number.isNaN(draft.precision) ? "" : draft.precision}
              onChange={(e) => patch({ precision: e.target.valueAsNumber })}
            />
          </label>
          <label>
            Workload limit in rounds
            <input
              type="number"
              min={1000}
              max={10000000}
              value={Number.isNaN(draft.workload) ? "" : draft.workload}
              onChange={(e) => patch({ workload: e.target.valueAsNumber })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={draft.reduced}
              onChange={(e) => patch({ reduced: e.target.checked })}
            />
            Reduce motion
          </label>
        </div>
      </section>
      <section className="config-form">
        <h2>Default simulation</h2>
        <Configuration
          config={draft.config}
          change={(config) => patch({ config })}
        />
        {!parsed.success && (
          <p className="error">
            {parsed.error.issues[0].path.join(" · ")}{" "}
            {parsed.error.issues[0].message}
          </p>
        )}
        <div className="actions">
          <button
            className="primary"
            disabled={!parsed.success}
            onClick={() => apply(draft)}
          >
            Save preferences
          </button>
          <button
            onClick={() => {
              if (confirm("Reset preferences and default simulation?")) {
                clearLayout();
                void apply(initialPreferences);
              }
            }}
          >
            Reset preferences
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </section>
      <section id="backup">
        <h2>Local data</h2>
        <p>
          {experiments.length} of 100 experiments · {graphs.length} of 200
          strategies. Export a backup before clearing browser data. Import
          checks saved seeds by replaying each experiment.
        </p>
        <div className="actions">
          <button
            onClick={() =>
              download("strategy-lab.json", {
                version: 2,
                experiments,
                graphs,
                selected,
                preferences,
              })
            }
          >
            Export backup
          </button>
          <label>
            Import backup
            <input
              disabled={checking}
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) verify(file);
                e.target.value = "";
              }}
            />
          </label>
          <button
            className="error"
            disabled={checking}
            onClick={() => {
              if (
                confirm(
                  "Permanently clear all experiments, strategies, selections and preferences?",
                )
              )
                void replace({
                  version: 2,
                  experiments: [],
                  graphs: [],
                  preferences: initialPreferences,
                  selected: [],
                });
            }}
          >
            Clear local data
          </button>
          {checking && (
            <button
              onClick={() => {
                job.current?.terminate();
                setChecking(false);
              }}
            >
              Cancel verification
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </section>
    </>
  );
}
