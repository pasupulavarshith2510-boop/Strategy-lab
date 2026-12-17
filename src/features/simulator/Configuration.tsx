import { Probability } from "./Probability";
import { Link } from "react-router-dom";
import { Shuffle } from "lucide-react";
import {
  configSchema,
  models,
  defaultParams,
  type SimulationConfig,
  type Model,
} from "./types";
import { useLab } from "@/state/lab";
import "./simulator.css";
interface Props {
  config: SimulationConfig;
  change: (c: SimulationConfig) => void;
}
type Numeric<T> = {
  [K in keyof T]-?: T[K] extends number ? K : never;
}[keyof T];
export function Configuration({ config: c, change }: Props) {
  const graphs = useLab((s) => s.graphs);
  const custom = c.graph;
  const available = custom
    ? [custom, ...graphs.filter((g) => g.id !== custom.id)]
    : graphs;
  const issues = configSchema.safeParse(c).error?.issues ?? [];
  const patch = (update: Partial<SimulationConfig>) =>
    change({ ...c, ...update });
  const params = c.params;
  function field(
    label: string,
    key: Numeric<SimulationConfig> | Numeric<typeof params>,
    step = "any",
  ) {
    const nested = key in params;
    const value = nested
      ? params[key as Numeric<typeof params>]
      : c[key as Numeric<SimulationConfig>];
    const error = issues.find((issue) => issue.path.at(-1) === key)?.message;
    return (
      <label>
        {label}
        <input
          type="number"
          step={step}
          aria-label={label}
          aria-invalid={!!error}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => {
            const v = e.target.valueAsNumber;
            patch(nested ? { params: { ...params, [key]: v } } : { [key]: v });
          }}
        />
        {error && <span className="error">{error}</span>}
      </label>
    );
  }

  return (
    <>
      <div className="config-row">
        <label>
          Strategy
          <select
            value={custom ? "graph:" + custom.id : c.model}
            onChange={(e) => {
              const id = e.target.value,
                graph = available.find((g) => "graph:" + g.id === id);
              patch({
                base: id === "kelly" ? 1 : c.base,
                model: graph ? "custom" : (id as Model),
                graph,
                params: defaultParams,
              });
            }}
          >
            {Object.entries(models).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            {available.map((g) => (
              <option key={g.id} value={"graph:" + g.id}>
                {g.name} · custom
              </option>
            ))}
          </select>
        </label>
        <label>
          Roll condition
          <select
            value={c.side}
            onChange={(e) =>
              patch({ side: e.target.value as SimulationConfig["side"] })
            }
          >
            <option value="under">Under · lowest rolls</option>
            <option value="over">Over · highest rolls</option>
          </select>
        </label>
        {field("Starting bankroll", "bankroll")}
        {c.model !== "kelly" && field("Base stake", "base")}
        {field("Win chance (%)", "chance", ".01")}
        {field("House edge (%)", "edge", ".01")}
      </div>
      {c.model === "custom" && (
        <p>
          <Link to="/strategy-builder" state={{ graph: custom }}>
            Inspect graph rules
          </Link>
        </p>
      )}
      {c.model === "martingale" && field("Loss multiplier", "factor")}
      {c.model === "fibonacci" && (
        <label>
          After a win
          <select
            value={String(params.reset)}
            onChange={(e) =>
              patch({ params: { ...params, reset: e.target.value === "true" } })
            }
          >
            <option value="true">Reset sequence</option>
            <option value="false">Step back two</option>
          </select>
        </label>
      )}
      {c.model === "dAlembert" && (
        <div className="config-row">
          {field("Add on loss", "increase")}
          {field("Subtract on win", "decrease")}
        </div>
      )}
      {c.model === "kelly" && (
        <>
          <div className="config-row">
            {field("Assumed chance (%)", "estimate")}
            {field("Kelly fraction", "fraction")}
          </div>
          <small>
            The assumed probability affects sizing only. A nonpositive estimated
            edge gives zero stake.
          </small>
        </>
      )}
      <div className="config-row">
        {field("Rounds per trial", "rounds", "1")}
        {field("Trials", "trials", "1")}
        <label className="seed">
          Seed
          <span className="actions">
            <input
              maxLength={100}
              aria-label="Seed"
              value={c.seed}
              placeholder="Random on run"
              onChange={(e) => patch({ seed: e.target.value })}
            />
            <button
              type="button"
              aria-label="Generate seed"
              onClick={() => patch({ seed: crypto.randomUUID() })}
            >
              <Shuffle size={16} />
            </button>
          </span>
        </label>
      </div>
      <details>
        <summary>Stop conditions and risk threshold</summary>
        <p className="muted">
          Zero disables a stop. Ruin measures the share of paths touching or
          crossing the threshold, including zero.
        </p>
        <div className="config-row">
          {field("Target net gain", "target")}
          {field("Stop loss", "loss")}
          {field("Minimum bankroll", "floor")}
          {field("Maximum stake", "cap")}
          {field("Round limit", "limit", "1")}
          {field("Ruin threshold", "ruin")}
        </div>
      </details>
      {issues.length ? (
        <p role="alert" className="error">
          {issues[0].path.join(" · ")} — {issues[0].message}
        </p>
      ) : (
        <Probability config={c} />
      )}
    </>
  );
}
