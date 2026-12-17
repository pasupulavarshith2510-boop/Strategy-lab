import { describe, expect, it } from "vitest";
import {
  createGraphStrategy,
  graphSchema,
  canConnect,
  type Graph,
} from "@/simulation/graph";
import {
  builtInGraph,
  outcomeGraph,
  stopGraph,
} from "@/features/strategy-builder/templates";
import {
  historyReducer,
  removeNode,
  setOutput,
} from "@/features/strategy-builder/editor";

describe("strategy graph", () => {
  it("counts only consecutive losses and stops without issuing another stake", () => {
    const run = createGraphStrategy(stopGraph(), 1, 2);
    expect(
      [null, false, true, false, false, false].map((outcome) =>
        run(100, outcome),
      ),
    ).toEqual([1, 1, 1, 1, 1, null]);
  });
  it("restores incident edges after delete and clears redo when editing history", () => {
    const initial = outcomeGraph();
    const deleted = removeNode(initial, "reset");
    expect(
      deleted.edges.some((e) => e.source === "reset" || e.target === "reset"),
    ).toBe(false);
    const edit = historyReducer(
      { graph: initial, past: [], future: [] },
      deleted,
    );
    const undone = historyReducer(edit, "undo");
    expect(undone.graph).toEqual(initial);
    expect(historyReducer(undone, "redo").graph).toEqual(deleted);
    const rerouted = setOutput(undone.graph, {
      source: "event",
      port: "win",
      target: "stake",
    });
    expect(historyReducer(undone, rerouted).future).toEqual([]);
    const run = createGraphStrategy(rerouted, 1, 2);
    expect([run(100, null), run(99, false), run(101, true)]).toEqual([1, 2, 2]);
  });
  it("routes a first event, losses and wins through persistent stake updates", () => {
    const graph = graphSchema.parse(JSON.parse(JSON.stringify(outcomeGraph())));
    const run = createGraphStrategy(graph, 2, 2);
    expect([
      run(100, null),
      run(98, false),
      run(94, false),
      run(102, true),
    ]).toEqual([2, 4, 8, 2]);
    expect(createGraphStrategy(graph, 5, 2)(100, null)).toBe(5);
  });

  it("stops at an inclusive threshold before another progression", () => {
    const graph: Graph = builtInGraph("flat");
    graph.nodes.push(
      {
        id: "limit",
        position: { x: 1, y: 1 },
        data: {
          kind: "condition",
          metric: "balance",
          operator: "lte",
          value: 25,
        },
      },
      { id: "end", position: { x: 2, y: 2 }, data: { kind: "stop" } },
    );
    graph.edges = [
      { source: "start", port: "next", target: "limit" },
      { source: "limit", port: "yes", target: "end" },
      { source: "limit", port: "no", target: "stake" },
    ];
    const run = createGraphStrategy(graph, 1, 2);
    expect(run(26, null)).toBe(1);
    expect(run(25, false)).toBeNull();
  });

  it("uses the model parameters embedded in the graph", () => {
    const graph = builtInGraph("martingale");
    for (const node of graph.nodes)
      if (node.data.kind === "progression") node.data.params.factor = 3;
    const run = createGraphStrategy(graph, 5, 2);
    expect([
      run(100, null),
      run(95, false),
      run(80, false),
      run(125, true),
    ]).toEqual([5, 15, 45, 5]);
  });

  it("rejects a back edge in the editor and at the execution boundary", () => {
    const graph = outcomeGraph();
    const back = { source: "double", port: "next", target: "event" } as const;
    graph.edges = graph.edges.filter((edge) => edge.source !== "double");
    expect(canConnect(graph, back)).toBe(false);
    graph.edges.push(back);
    expect(() => createGraphStrategy(graph, 1, 2)).toThrow(/cycle/i);
  });
  it("allows converging branches while rejecting occupied outputs and self loops", () => {
    const graph = outcomeGraph();
    const [edge] = graph.edges.splice(0, 1);
    expect(canConnect(graph, edge!)).toBe(true);
    graph.edges.push(edge!);
    expect(canConnect(graph, edge!)).toBe(false);
    expect(
      canConnect(graph, { source: "event", target: "event", port: "loss" }),
    ).toBe(false);
  });
  it("rejects malformed, ambiguous, disconnected and unsupported programs", () => {
    const graph = builtInGraph("flat");
    const [start, stake] = graph.nodes;
    const [next] = graph.edges;
    for (const changes of [
      { version: 2 },
      { id: "../abc" },
      { name: " " },
      { script: "alert(1)" },
      { nodes: [start, start, stake] },
      { nodes: [stake] },
      { nodes: [start, stake, { ...stake, id: "unused" }] },
      { nodes: [start, { ...stake, data: { kind: "script" } }] },
      {
        nodes: [
          start,
          { ...stake, data: { ...stake!.data, model: "unknown" } },
        ],
      },
      { nodes: [start, { ...stake, position: { x: NaN, y: 0 } }] },
      { edges: [] },
      { edges: [next, next] },
      { edges: [{ ...next, port: "win" }] },
      { edges: [{ ...next, target: "missing" }] },
    ])
      expect(graphSchema.safeParse({ ...graph, ...changes }).success).toBe(
        false,
      );
  });
});
