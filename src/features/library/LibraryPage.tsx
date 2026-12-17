import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Workflow, Plus } from "lucide-react";
import { useLab } from "@/state/lab";
import { models, type Model } from "@/simulation/models";
import type { Graph } from "@/simulation/graph";
import { download } from "@/lib/files";
import {
  builtInGraph,
  copyGraph,
  modelIds,
} from "../strategy-builder/templates";
import { GraphImport } from "../strategy-builder/GraphImport";
import { summary, titles } from "../strategy-builder/editor";
import "./library.css";

interface Notes {
  rule: string;
  assumption: string;
  limit: string;
  failure: string;
}
const notes: Record<Model, Notes> = {
  flat: {
    rule: "Repeat the base stake every round.",
    assumption: "The same number of virtual units is available each round.",
    limit: "The stake stays fixed as the balance changes.",
    failure:
      "A losing streak can leave too little balance for even one more stake.",
  },
  martingale: {
    rule: "Multiply the stake after a loss and return to the base after a win.",
    assumption:
      "The classic doubling example assumes an even payout and room to double.",
    limit:
      "Doubling grows exponentially. A payout below twice the stake can leave losses after a win.",
    failure:
      "With a base of 1, ten consecutive losses at 2× consume 1,023 units. The next request is 1,024.",
  },
  fibonacci: {
    rule: "Step forward through 1, 1, 2, 3, 5, 8… after losses. Reset or step back twice on wins.",
    assumption: "Each term represents a multiple of the base stake.",
    limit: "Sequence position ignores the actual payout and remaining balance.",
    failure: "A long run of losses can exceed a stake cap before a win occurs.",
  },
  dAlembert: {
    rule: "Add a fixed amount after losses. Subtract after wins, down to the base stake.",
    assumption: "Each change is measured in virtual units.",
    limit:
      "Linear increases still accumulate. Equal counts of wins and losses need not balance.",
    failure:
      "Repeated losses raise the requested stake as available units shrink.",
  },
  kelly: {
    rule: "Use a fraction of the balance based on estimated win probability and payout.",
    assumption:
      "The estimated probability is accurate and rounds are independent.",
    limit:
      "The estimate changes stake sizing only. It does not change simulated odds.",
    failure:
      "An inflated estimate can lead to large drawdowns. A nonpositive estimated advantage gives a zero stake.",
  },
};
function graphNotes(graph: Graph): Notes {
  const rules = graph.nodes
    .filter((n) => n.data.kind === "progression")
    .map((n) => summary(n.data));
  return {
    rule: `${graph.nodes.length} nodes · ${graph.edges.length} connections · ${[...new Set(rules)].join(", ")}`,
    assumption:
      "Start each round at the initial node. The current stake persists until changed or the trial ends.",
    limit:
      "A progression using a built-in model replaces state updates. Each model node tracks only its own visits.",
    failure: graph.nodes.some((n) => n.data.kind === "stop")
      ? "A stop path can end a trial before any rounds. A stake can also exceed the remaining balance."
      : "Without a stop node, only simulator limits or insufficient funds can interrupt the requested rounds.",
  };
}

interface Entry {
  model?: Model;
  graph?: Graph;
  name: string;
  notes: Notes;
}
export function LibraryPage() {
  const { graphs, putGraph, deleteGraph } = useLab();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [rename, setRename] = useState<{ id: string; name: string }>();
  const entries: Entry[] = [
    ...graphs.map((graph) => ({
      graph,
      name: graph.name,
      notes: graphNotes(graph),
    })),
    ...modelIds.map((model) => ({
      model,
      name: models[model],
      notes: notes[model],
    })),
  ];
  const visible = entries.filter(
    (entry) =>
      (filter === "all" || filter === (entry.model ? "built-in" : "custom")) &&
      (entry.name + " " + entry.notes.rule)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  async function save(graph: Graph) {
    if (await putGraph(graph)) {
      setMessage(`Saved “${graph.name}”.`);
      setRename(undefined);
      setFilter("all");
      setQuery("");
    } else setMessage("Could not save the strategy.");
  }
  async function remove(graph: Graph) {
    if (
      window.confirm(
        `Delete “${graph.name}” from your library? This cannot be undone.`,
      )
    ) {
      setMessage(
        (await deleteGraph(graph.id)) ? "Strategy deleted." : "Delete failed.",
      );
    }
  }
  return (
    <div className="strategy-library">
      <h1>Strategy library</h1>
      <p>
        Compare how stake rules respond to the same outcomes. Changing the stake
        cannot change the odds of the next round.
      </p>
      <section className="library-filter">
        <label>
          Search strategies
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name or rule"
          />
        </label>
        <label>
          Strategy type
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All strategies</option>
            <option value="built-in">Built-in</option>
            <option value="custom">Custom</option>
          </select>
        </label>
        <GraphImport graphs={graphs} onImport={save} />
        <button
          className="primary"
          onClick={() => navigate("/strategy-builder")}
        >
          <Plus size={17} />
          Create strategy
        </button>
      </section>
      <p role="status" className="muted">
        {message} {visible.length}{" "}
        {visible.length === 1 ? "strategy" : "strategies"}
      </p>
      {!visible.length && (
        <section>
          <h2>No matching strategies</h2>
          <p>Try another search or create a strategy in the builder.</p>
          <div className="actions">
            <button
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
            >
              Show all strategies
            </button>
          </div>
        </section>
      )}
      <div className="library-cards">
        {visible.map(({ model, graph, name, notes }) => {
          const definition = () => graph ?? builtInGraph(model!);
          return (
            <section key={graph ? "custom-" + graph.id : model}>
              <small>{graph ? "Custom" : "Built-in"}</small>
              <h2>{name}</h2>
              <p>{notes.rule}</p>
              <details>
                <summary>How it works and where it fails</summary>
                <dl>
                  <dt>Assumption</dt>
                  <dd>{notes.assumption}</dd>
                  <dt>Limitation</dt>
                  <dd>{notes.limit}</dd>
                  <dt>Failure mode</dt>
                  <dd>{notes.failure}</dd>
                </dl>
                {graph && (
                  <ol>
                    {graph.nodes.map((n) => (
                      <li key={n.id}>
                        {titles[n.data.kind]} · {summary(n.data)}
                      </li>
                    ))}
                  </ol>
                )}
              </details>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() =>
                    navigate("/simulator", {
                      state: model ? { model } : { graph },
                    })
                  }
                >
                  <Play size={15} />
                  Run in simulator
                </button>
                <button
                  onClick={() =>
                    navigate("/strategy-builder", {
                      state: { graph: definition() },
                    })
                  }
                >
                  <Workflow size={15} />
                  Open in builder
                </button>
              </div>
              <div className="actions">
                <button onClick={() => save(copyGraph(definition()))}>
                  Duplicate
                </button>
                <button
                  onClick={() => {
                    const item = definition();
                    download(item.id + ".json", item);
                  }}
                >
                  Export JSON
                </button>
                {graph && (
                  <>
                    <button onClick={() => setRename({ id: graph.id, name })}>
                      Rename
                    </button>
                    <button className="error" onClick={() => remove(graph)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
              {graph && rename?.id === graph.id && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void save({ ...graph, name: rename.name.trim() });
                  }}
                >
                  <label>
                    New strategy name
                    <input
                      required
                      maxLength={80}
                      value={rename.name}
                      onChange={(e) =>
                        setRename({ ...rename, name: e.target.value })
                      }
                    />
                  </label>
                  <div className="actions">
                    <button className="primary" disabled={!rename.name.trim()}>
                      Save name
                    </button>
                    <button type="button" onClick={() => setRename(undefined)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
