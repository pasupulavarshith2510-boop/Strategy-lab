import { z } from "zod";
import { paramsSchema, models } from "./models";
import { createModel } from "./strategies/StrategyFactory";

const id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const coordinate = z.number().min(-100000).max(100000);
const dataSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("initial") }),
  z.strictObject({ kind: z.literal("outcome") }),
  z.strictObject({
    kind: z.literal("condition"),
    metric: z.enum(["balance", "stake", "rounds", "losses"]),
    operator: z.enum(["gte", "lte"]),
    value: z.number().min(0).max(1e12),
  }),
  z.strictObject({
    kind: z.literal("update"),
    operation: z.enum(["reset", "set", "add", "multiply"]),
    value: z.number().min(0.0001).max(1e9),
  }),
  z.strictObject({
    kind: z.literal("progression"),
    model: z.union([z.literal("state"), z.enum(modelsKeyMap())]),
    params: paramsSchema,
  }),
  z.strictObject({ kind: z.literal("stop") }),
]);

function modelsKeyMap() {
  return Object.keys(models) as Array<keyof typeof models>;
}

const shape = z.strictObject({
  version: z.literal(1),
  id,
  name: z.string().trim().min(1, "Name your strategy.").max(80),
  nodes: z
    .array(
      z.strictObject({
        id,
        position: z.strictObject({ x: coordinate, y: coordinate }),
        data: dataSchema,
      }),
    )
    .min(1)
    .max(64),
  edges: z
    .array(
      z.strictObject({
        source: id,
        target: id,
        port: z.enum(["next", "first", "win", "loss", "yes", "no"]),
      }),
    )
    .max(192),
});
export type Graph = z.infer<typeof shape>;
export type GraphNode = Graph["nodes"][number];
export type GraphEdge = Graph["edges"][number];
export type Rule = GraphNode["data"];
export const ports: Record<Rule["kind"], GraphEdge["port"][]> = {
  initial: ["next"],
  outcome: ["first", "win", "loss"],
  condition: ["yes", "no"],
  update: ["next"],
  progression: [],
  stop: [],
};

function reaches(edges: GraphEdge[], start: string, target: string) {
  const seen = new Set<string>();
  const stack = [start];
  while (stack.length) {
    const current = stack.pop()!;
    if (current === target) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const e of edges) if (e.source === current) stack.push(e.target);
  }
  return false;
}

function connectionProblem(graph: Graph, edge: GraphEdge) {
  const { source, target, port } = edge;
  const from = graph.nodes.find((n) => n.id === source);
  const to = graph.nodes.find((n) => n.id === target);
  if (!from || !to) return "Connection refers to a missing node.";
  if (!ports[from.data.kind].includes(port) || to.data.kind === "initial")
    return "Connection uses an invalid port.";
  if (graph.edges.some((e) => e.source === source && e.port === port))
    return "Disconnect this output first.";
  if (reaches(graph.edges, target, source))
    return "A connection would create a cycle.";
}
export function canConnect(graph: Graph, edge: GraphEdge) {
  return !connectionProblem(graph, edge);
}

function topologyProblem(graph: Graph) {
  const { nodes, edges } = graph;
  if (new Set(nodes.map((n) => n.id)).size !== nodes.length)
    return "Node IDs must be unique.";
  const starts = nodes.filter((n) => n.data.kind === "initial");
  if (starts.length !== 1) return "Use exactly one initial node.";
  const start = starts[0]!;
  if (!nodes.some((n) => n.data.kind === "progression"))
    return "Add a progression node to issue a stake.";
  const accepted: Graph = { ...graph, edges: [] };
  for (const edge of edges) {
    const problem = connectionProblem(accepted, edge);
    if (problem) return problem;
    accepted.edges.push(edge);
  }
  for (const [index, node] of nodes.entries()) {
    if (!reaches(edges, start.id, node.id))
      return `Connect node ${index + 1} (${node.data.kind}) to the initial path.`;
    for (const port of ports[node.data.kind]) {
      if (!edges.some((e) => e.source === node.id && e.port === port))
        return `Connect the “${port}” output on node ${index + 1} (${node.data.kind}).`;
    }
  }
}

export const graphSchema = shape.superRefine((graph, ctx) => {
  const message = topologyProblem(graph);
  if (message) ctx.addIssue({ code: "custom", message });
});

// Each decision starts at the initial node. The stake and individual model
// histories persist between decisions, and are reset for each simulation.
export function compileGraph(input: Graph, base: number, multiplier: number) {
  const { nodes, edges } = graphSchema.parse(input);
  const lookup = new Map(nodes.map((node) => [node.id, node]));
  const outputs = new Map(
    edges.map((e) => [e.source + ":" + e.port, lookup.get(e.target)!]),
  );
  const start = nodes.find((n) => n.data.kind === "initial")!;
  return function beginTrial() {
    const strategies = new Map<string, ReturnType<typeof createModel>>();
    for (const { id, data } of nodes)
      if (data.kind === "progression" && data.model !== "state") {
        strategies.set(
          id,
          createModel(data.model, data.params, base, multiplier),
        );
      }
    let stake = base,
      rounds = 0,
      losses = 0;
    return (
      balance: number,
      previous: boolean | null,
    ): number | null | "precision" => {
      if (previous !== null) rounds++;
      losses = previous === false ? losses + 1 : 0;
      let node = start;
      for (let i = 0; i < nodes.length; i++) {
        const { data, id } = node;
        let port: GraphEdge["port"] = "next";
        switch (data.kind) {
          case "initial":
            break;
          case "outcome":
            port = previous === null ? "first" : previous ? "win" : "loss";
            break;
          case "condition": {
            const actual = { balance, stake, rounds, losses }[data.metric];
            const matches =
              data.operator === "gte"
                ? actual >= data.value
                : actual <= data.value;
            port = matches ? "yes" : "no";
            break;
          }
          case "update":
            switch (data.operation) {
              case "reset":
                stake = base;
                break;
              case "set":
                stake = data.value;
                break;
              case "add":
                stake += data.value;
                break;
              case "multiply":
                stake *= data.value;
                break;
            }
            if (stake === 0) return "precision";
            if (!Number.isFinite(stake)) return "precision";
            break;
          case "progression": {
            const amount =
              data.model === "state"
                ? stake
                : strategies.get(id)!(balance, previous);
            if (amount !== null) stake = Math.round(amount * 10000) / 10000;
            return amount;
          }
          case "stop":
            return null;
        }
        node = outputs.get(id + ":" + port)!;
      }
      throw new Error("Graph step limit exceeded.");
    };
  };
}
export function createGraphStrategy(
  input: Graph,
  base: number,
  multiplier: number,
) {
  return compileGraph(input, base, multiplier)();
}
