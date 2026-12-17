import type { Graph, GraphNode, Rule } from "@/simulation/graph";
import { defaultParams, models, type Model } from "@/simulation/models";
import { nanoid } from "nanoid";

function node(id: string, x: number, y: number, data: Rule): GraphNode {
  return { id, position: { x, y }, data };
}
const start = () => node("start", 0, 0, { kind: "initial" });
function stake(y: number, model: Model | "state") {
  return node("stake", 0, y, {
    kind: "progression",
    model,
    params: { ...defaultParams },
  });
}
export function builtInGraph(model: Model): Graph {
  return {
    version: 1,
    id: nanoid(),
    name: models[model],
    nodes: [start(), stake(150, model)],
    edges: [{ source: "start", port: "next", target: "stake" }],
  };
}

export function outcomeGraph(): Graph {
  return {
    version: 1,
    id: nanoid(),
    name: "Reset after a win",
    nodes: [
      start(),
      node("event", 0, 125, { kind: "outcome" }),
      node("reset", -115, 255, {
        kind: "update",
        operation: "reset",
        value: 1,
      }),
      node("double", 115, 255, {
        kind: "update",
        operation: "multiply",
        value: 2,
      }),
      stake(390, "state"),
    ],
    edges: [
      { source: "start", port: "next", target: "event" },
      { source: "event", port: "first", target: "reset" },
      { source: "event", port: "win", target: "reset" },
      { source: "event", port: "loss", target: "double" },
      { source: "reset", port: "next", target: "stake" },
      { source: "double", port: "next", target: "stake" },
    ],
  };
}

export function stopGraph(): Graph {
  return {
    version: 1,
    id: nanoid(),
    name: "Stop after three consecutive losses",
    nodes: [
      start(),
      node("test", 0, 125, {
        kind: "condition",
        metric: "losses",
        operator: "gte",
        value: 3,
      }),
      node("end", -110, 265, { kind: "stop" }),
      node("stake", 110, 265, {
        kind: "progression",
        model: "state",
        params: { ...defaultParams },
      }),
    ],
    edges: [
      { source: "start", port: "next", target: "test" },
      { source: "test", port: "yes", target: "end" },
      { source: "test", port: "no", target: "stake" },
    ],
  };
}

export function copyGraph(graph: Graph): Graph {
  return { ...graph, id: nanoid(), name: graph.name.slice(0, 73) + " (copy)" };
}
export const modelIds = Object.keys(models) as Model[];
