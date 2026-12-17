import { useReducer, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { nanoid } from "nanoid";
import { Plus, Undo2, Redo2, Play, Save } from "lucide-react";
import { download } from "@/lib/files";
import { graphSchema, type Graph, type Rule } from "@/simulation/graph";
import { models } from "@/simulation/models";
import { useLab } from "@/state/lab";
import { defaults, historyReducer, titles } from "./editor";
import {
  builtInGraph,
  outcomeGraph,
  stopGraph,
  modelIds,
  copyGraph,
} from "./templates";
import { FlowCanvas } from "./FlowCanvas";
import { Inspector } from "./Inspector";
import { GraphImport } from "./GraphImport";

const kinds = Object.keys(titles) as Rule["kind"][];
function initialGraph(state: unknown) {
  if (state && typeof state === "object") {
    if ("graph" in state) {
      const parsed = graphSchema.safeParse(state.graph);
      if (parsed.success) return parsed.data;
    }
    if ("model" in state) {
      const model = modelIds.find((id) => id === state.model);
      if (model) return builtInGraph(model);
    }
  }
  return outcomeGraph();
}
function validation(graph: Graph) {
  const parsed = graphSchema.safeParse(graph);
  if (parsed.success)
    return {
      graph: parsed.data,
      message: "All paths connected. Ready to simulate.",
    };
  const issue = parsed.error.issues[0]!;
  const index = issue.path[1];
  const prefix =
    issue.path[0] === "nodes" && typeof index === "number"
      ? `Node ${index + 1} · ${String(issue.path.at(-1))} — `
      : "";
  return { graph: null, message: prefix + issue.message };
}

export function StrategyBuilderPage() {
  const { graphs, putGraph } = useLab();
  const navigate = useNavigate();
  const location = useLocation();
  const [{ graph, past, future }, dispatch] = useReducer(
    historyReducer,
    location.state,
    (state) => ({ graph: initialGraph(state), past: [], future: [] }),
  );
  const [id, select] = useState(
    graph.nodes.find(
      (n) => n.data.kind === "outcome" || n.data.kind === "progression",
    )?.id ?? "",
  );
  const [status, setStatus] = useState("");
  const selected = graph.nodes.find((n) => n.id === id);
  const checked = validation(graph);
  const saved = graphs.find((g) => g.id === graph.id);
  function edit(action: Graph | "undo" | "redo") {
    setStatus("");
    dispatch(action);
  }
  function load(next: Graph) {
    edit(next);
    select(
      next.nodes.find(
        (n) => n.data.kind === "outcome" || n.data.kind === "progression",
      )?.id ?? "",
    );
  }
  function choose(value: string) {
    const savedGraph = graphs.find((g) => "saved-" + g.id === value);
    const model = modelIds.find((m) => m === value);
    if (savedGraph) load(savedGraph);
    else if (model) load(builtInGraph(model));
    else if (value === "stop") load(stopGraph());
    else if (value === "outcome") load(outcomeGraph());
    else if (value === "new")
      load({
        version: 1,
        id: nanoid(),
        name: "Untitled strategy",
        nodes: [
          { id: "start", position: { x: 0, y: 0 }, data: { kind: "initial" } },
        ],
        edges: [],
      });
  }
  function add(data: Rule, position?: { x: number; y: number }) {
    if (
      graph.nodes.length >= 64 ||
      (data.kind === "initial" &&
        graph.nodes.some((n) => n.data.kind === "initial"))
    )
      return;
    const point = position ?? {
      x: selected?.position.x ?? 0,
      y: selected?.position.y ?? 0,
    };
    if (!position)
      while (
        graph.nodes.some(
          (n) =>
            Math.abs(n.position.x - point.x) < 190 &&
            Math.abs(n.position.y - point.y) < 105,
        )
      )
        point.x += 220;
    const id = nanoid();
    edit({ ...graph, nodes: [...graph.nodes, { id, position: point, data }] });
    select(id);
  }
  async function save() {
    if (!checked.graph) return;
    if (saved && !window.confirm(`Replace “${saved.name}” in your library?`))
      return;
    setStatus(
      (await putGraph(checked.graph))
        ? "Saved to your library."
        : "Save failed.",
    );
  }
  return (
    <div className="builder-page">
      <h1>Strategy builder</h1>
      <p>
        Start with a template or connect your own rules. Every round follows one
        path to a virtual stake or a stop.
      </p>
      <section>
        <div className="builder-toolbar">
          <label>
            Strategy name
            <input
              value={graph.name}
              maxLength={80}
              onChange={(e) => edit({ ...graph, name: e.target.value })}
            />
          </label>
          <label>
            Load strategy
            <select value="" onChange={(e) => choose(e.target.value)}>
              <option value="" disabled>
                Templates and saved strategies
              </option>
              <option value="new">New strategy</option>
              <optgroup label="Templates">
                <option value="outcome">Reset after a win</option>
                <option value="stop">
                  Stop after three consecutive losses
                </option>
                {modelIds.map((model) => (
                  <option key={model} value={model}>
                    {models[model]}
                  </option>
                ))}
              </optgroup>
              {graphs.length > 0 && (
                <optgroup label="Saved strategies">
                  {graphs.map((g) => (
                    <option key={g.id} value={"saved-" + g.id}>
                      {g.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
          <button disabled={!checked.graph} onClick={save}>
            <Save size={16} />
            Save strategy
          </button>
          <button
            className="primary"
            disabled={!checked.graph}
            onClick={() =>
              navigate("/simulator", { state: { graph: checked.graph } })
            }
          >
            <Play size={16} />
            Run in simulator
          </button>
        </div>
        <div className="actions">
          <GraphImport graphs={graphs} onImport={load} />
          <button
            disabled={!checked.graph}
            onClick={() => download(graph.id + ".json", checked.graph)}
          >
            Export JSON
          </button>
          <button
            disabled={!checked.graph}
            onClick={() => load(copyGraph(graph))}
          >
            Duplicate strategy
          </button>
          <span
            role="status"
            className={checked.graph ? "builder-status" : "error"}
          >
            {status || checked.message}
          </span>
        </div>
      </section>
      <div className="builder-tools">
        {kinds.map((kind) => {
          const disabled =
            graph.nodes.length >= 64 ||
            (kind === "initial" &&
              graph.nodes.some((n) => n.data.kind === "initial"));
          return (
            <button
              key={kind}
              aria-label={"Add " + titles[kind]}
              disabled={disabled}
              draggable={!disabled}
              onDragStart={(event) => {
                event.dataTransfer.setData("application/strategy-node", kind);
                event.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => add(defaults[kind])}
            >
              <Plus size={15} />
              {titles[kind]}
            </button>
          );
        })}
        <button
          className="undo"
          disabled={!past.length}
          onClick={() => edit("undo")}
        >
          <Undo2 size={16} />
          Undo
        </button>
        <button disabled={!future.length} onClick={() => edit("redo")}>
          <Redo2 size={16} />
          Redo
        </button>
      </div>
      <p className="muted">
        Click or drag to add a node. Connect bottom dots to top dots, or choose
        outputs in the inspector. Each output needs one destination. Loops are
        blocked.
      </p>
      <div className="builder-workspace">
        <FlowCanvas
          key={graph.id + ":" + graph.nodes.length}
          graph={graph}
          selected={id}
          select={select}
          edit={edit}
          drop={(kind, point) => add(defaults[kind], point)}
        />
        <Inspector
          graph={graph}
          selected={selected}
          select={select}
          edit={edit}
          duplicate={(node) => add(node.data)}
        />
      </div>
    </div>
  );
}
