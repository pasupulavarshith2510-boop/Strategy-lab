import {
  ports,
  type Graph,
  type GraphNode,
  type Rule,
} from "@/simulation/graph";
import {
  defaultParams,
  models,
  paramsSchema,
  type Params,
} from "@/simulation/models";
import { metrics, removeNode, setOutput, summary, titles } from "./editor";
import { modelIds } from "./templates";

function NumberField({
  label,
  value,
  change,
}: {
  label: string;
  value: number;
  change: (v: number) => void;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        step="any"
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

function Settings({
  data,
  change,
}: {
  data: Rule;
  change: (rule: Rule) => void;
}) {
  switch (data.kind) {
    case "initial":
      return (
        <p>
          Each trial starts with the simulator’s base stake. The stake carries
          over between rounds.
        </p>
      );
    case "outcome":
      return (
        <p>
          Use first before any rounds have run. Then follow the previous result.
        </p>
      );
    case "stop":
      return <p>End this trial before placing the next virtual stake.</p>;
    case "condition":
      return (
        <>
          <label>
            Compare
            <select
              value={data.metric}
              onChange={(e) =>
                change({
                  ...data,
                  metric: e.target.value as keyof typeof metrics,
                })
              }
            >
              {Object.entries(metrics).map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Operator
            <select
              value={data.operator}
              onChange={(e) =>
                change({
                  ...data,
                  operator: e.target.value === "gte" ? "gte" : "lte",
                })
              }
            >
              <option value="lte">At most (≤)</option>
              <option value="gte">At least (≥)</option>
            </select>
          </label>
          <NumberField
            label="Threshold"
            value={data.value}
            change={(value) => change({ ...data, value })}
          />
        </>
      );
    case "update":
      return (
        <>
          <label>
            Operation
            <select
              value={data.operation}
              onChange={(e) =>
                change({
                  ...data,
                  operation: e.target.value as typeof data.operation,
                  value: 1,
                })
              }
            >
              <option value="add">Add units</option>
              <option value="multiply">Multiply stake</option>
              <option value="set">Set stake</option>
              <option value="reset">Reset to base</option>
            </select>
          </label>
          {data.operation !== "reset" && (
            <NumberField
              label={
                data.operation === "multiply" ? "Multiplier" : "Virtual units"
              }
              value={data.value}
              change={(value) => change({ ...data, value })}
            />
          )}
        </>
      );
    case "progression": {
      const { params, model } = data;
      function setParams(patch: Partial<Params>) {
        if (data.kind === "progression")
          change({ ...data, params: { ...params, ...patch } });
      }
      return (
        <>
          <label>
            Stake rule
            <select
              value={model}
              onChange={(e) =>
                change({
                  ...data,
                  model: e.target.value as typeof model,
                  params: paramsSchema.safeParse(params).success
                    ? params
                    : defaultParams,
                })
              }
            >
              <option value="state">Use current stake</option>
              {modelIds.map((id) => (
                <option key={id} value={id}>
                  {models[id]}
                </option>
              ))}
            </select>
          </label>
          {model === "martingale" && (
            <NumberField
              label="Loss multiplier"
              value={params.factor}
              change={(factor) => setParams({ factor })}
            />
          )}
          {model === "fibonacci" && (
            <label>
              After a win
              <select
                value={params.reset ? "reset" : "back"}
                onChange={(e) =>
                  setParams({ reset: e.target.value === "reset" })
                }
              >
                <option value="reset">Reset</option>
                <option value="back">Step back twice</option>
              </select>
            </label>
          )}
          {model === "dAlembert" && (
            <>
              <NumberField
                label="Increase after loss"
                value={params.increase}
                change={(increase) => setParams({ increase })}
              />
              <NumberField
                label="Decrease after win"
                value={params.decrease}
                change={(decrease) => setParams({ decrease })}
              />
            </>
          )}
          {model === "kelly" && (
            <>
              <NumberField
                label="Estimated win chance (%)"
                value={params.estimate}
                change={(estimate) => setParams({ estimate })}
              />
              <NumberField
                label="Kelly fraction"
                value={params.fraction}
                change={(fraction) => setParams({ fraction })}
              />
            </>
          )}
          <p>
            {model === "state"
              ? "Issue the current stake, including any state updates."
              : "This model replaces the current stake. Its own history advances only when visited, using the last result."}
          </p>
        </>
      );
    }
  }
}

function nodeLabel(node: GraphNode, index: number) {
  return `${index + 1}. ${titles[node.data.kind]} · ${summary(node.data)}`;
}

interface Props {
  graph: Graph;
  selected?: GraphNode;
  select: (id: string) => void;
  edit: (graph: Graph) => void;
  duplicate: (node: GraphNode) => void;
}

export function Inspector({ graph, selected, select, edit, duplicate }: Props) {
  return (
    <section className="rule-inspector">
      <h2>Inspector</h2>
      <label>
        Selected node
        <select
          value={selected?.id ?? ""}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Select a node</option>
          {graph.nodes.map((n, i) => (
            <option key={n.id} value={n.id}>
              {nodeLabel(n, i)}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <>
          <Settings
            data={selected.data}
            change={(data) =>
              edit({
                ...graph,
                nodes: graph.nodes.map((n) =>
                  n === selected ? { ...n, data } : n,
                ),
              })
            }
          />
          {ports[selected.data.kind].map((port) => {
            const source = selected.id;
            const current = graph.edges.find(
              (e) => e.source === source && e.port === port,
            );
            return (
              <label key={port}>
                {port[0]!.toUpperCase() + port.slice(1)} output
                <select
                  value={current?.target ?? ""}
                  onChange={(e) =>
                    edit(
                      setOutput(graph, {
                        source,
                        port,
                        target: e.target.value,
                      }),
                    )
                  }
                >
                  <option value="">Disconnected</option>
                  {graph.nodes.map(
                    (n, i) =>
                      setOutput(graph, { source, port, target: n.id }) !==
                        graph && (
                        <option key={n.id} value={n.id}>
                          {nodeLabel(n, i)}
                        </option>
                      ),
                  )}
                </select>
              </label>
            );
          })}
          <div className="actions">
            <button
              disabled={
                selected.data.kind === "initial" || graph.nodes.length >= 64
              }
              onClick={() => duplicate(selected)}
            >
              Duplicate node
            </button>
            <button onClick={() => edit(removeNode(graph, selected.id))}>
              Delete node
            </button>
          </div>
        </>
      )}
    </section>
  );
}
