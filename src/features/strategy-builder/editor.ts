import {
  canConnect,
  type Graph,
  type GraphEdge,
  type Rule,
} from "@/simulation/graph";
import { models, defaultParams } from "@/simulation/models";

export function removeNode(graph: Graph, id: string): Graph {
  return {
    ...graph,
    nodes: graph.nodes.filter((n) => n.id !== id),
    edges: graph.edges.filter((e) => e.source !== id && e.target !== id),
  };
}
export function setOutput(graph: Graph, edge: GraphEdge) {
  const next = {
    ...graph,
    edges: graph.edges.filter(
      (e) => e.source !== edge.source || e.port !== edge.port,
    ),
  };
  if (!edge.target) return next;
  if (!canConnect(next, edge)) return graph;
  return { ...next, edges: [...next.edges, edge] };
}
interface History {
  graph: Graph;
  past: Graph[];
  future: Graph[];
}
export function historyReducer(
  history: History,
  action: Graph | "undo" | "redo",
): History {
  const { past, graph, future } = history;
  if (action === "undo")
    return past.length
      ? {
          past: past.slice(0, -1),
          graph: past.at(-1)!,
          future: [graph, ...future],
        }
      : history;
  if (action === "redo")
    return future.length
      ? { past: [...past, graph], graph: future[0]!, future: future.slice(1) }
      : history;
  return graph === action
    ? history
    : { graph: action, past: [...past.slice(-49), graph], future: [] };
}
export const titles = {
  initial: "Initial state",
  outcome: "Outcome",
  condition: "Condition",
  update: "State update",
  progression: "Progression",
  stop: "Stop",
};
export const metrics = {
  balance: "Balance",
  stake: "Stake",
  losses: "Loss streak",
  rounds: "Completed rounds",
};
export const defaults: Record<Rule["kind"], Rule> = {
  initial: { kind: "initial" },
  outcome: { kind: "outcome" },
  condition: {
    kind: "condition",
    metric: "balance",
    operator: "lte",
    value: 100,
  },
  update: { kind: "update", operation: "add", value: 1 },
  progression: { kind: "progression", model: "state", params: defaultParams },
  stop: { kind: "stop" },
};
export function summary(data: Rule) {
  switch (data.kind) {
    case "initial":
      return "Start each round";
    case "outcome":
      return "Previous result";
    case "condition":
      return (
        metrics[data.metric] +
        (data.operator === "gte" ? " ≥ " : " ≤ ") +
        data.value
      );
    case "update":
      return data.operation === "reset"
        ? "Reset to base"
        : { multiply: "Stake × ", set: "Stake = ", add: "Stake + " }[
            data.operation
          ] + data.value;
    case "progression":
      return data.model === "state" ? "Use current stake" : models[data.model];
    case "stop":
      return "End simulation";
  }
}
