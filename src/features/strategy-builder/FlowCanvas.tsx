import { useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  canConnect,
  ports,
  type Graph,
  type GraphEdge,
  type Rule,
} from "@/simulation/graph";
import { summary, titles } from "./editor";
import "./builder.css";

type RuleNode = Node<{ rule: Rule; index: number }, "rule">;
function Card({ data: { rule, index } }: NodeProps<RuleNode>) {
  const outputs = ports[rule.kind];
  return (
    <div className={"rule-card rule-" + rule.kind}>
      {rule.kind !== "initial" && (
        <Handle type="target" position={Position.Top} />
      )}
      <strong>
        {index + 1}. {titles[rule.kind]}
      </strong>
      <span>{summary(rule)}</span>
      <div className="rule-outputs">
        {outputs.map((port, i) => (
          <div key={port}>
            {port}
            <Handle
              type="source"
              position={Position.Bottom}
              id={port}
              style={{ left: ((i + 0.5) / outputs.length) * 100 + "%" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
const nodeTypes = { rule: Card };

interface Props {
  graph: Graph;
  selected?: string;
  select: (id: string) => void;
  edit: (next: Graph) => void;
  drop: (kind: Rule["kind"], position: { x: number; y: number }) => void;
}

export function FlowCanvas({ graph, selected, select, edit, drop }: Props) {
  const [flow, setFlow] = useState<ReactFlowInstance<RuleNode>>();
  const [moving, setMoving] = useState<Graph["nodes"]>();
  const [sizes, setSizes] = useState(
    new Map<string, { width: number; height: number }>(),
  );
  const nodes: RuleNode[] = (moving ?? graph.nodes).map((node, index) => ({
    ...node,
    measured: sizes.get(node.id),
    type: "rule",
    data: { rule: node.data, index },
    selected: node.id === selected,
    ariaLabel: `${index + 1}. ${titles[node.data.kind]}, ${summary(node.data)}`,
  }));
  const edges = graph.edges.map((edge) => ({
    id: edge.source + ":" + edge.port,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.port,
    markerEnd: { type: MarkerType.ArrowClosed, color: "var(--muted)" },
  }));
  return (
    <div
      className="rule-canvas"
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDrop={(event) => {
        event.preventDefault();
        const kind = event.dataTransfer.getData("application/strategy-node");
        if (!flow || !Object.hasOwn(titles, kind)) return;
        const position = flow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        drop(kind as Rule["kind"], { x: position.x - 90, y: position.y - 40 });
      }}
    >
      <ReactFlow<RuleNode>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={setFlow}
        fitView
        fitViewOptions={{ padding: 0.15, maxZoom: 1.15 }}
        minZoom={0.05}
        deleteKeyCode={null}
        multiSelectionKeyCode={null}
        selectionKeyCode={null}
        onNodeClick={(_, node) => select(node.id)}
        onEdgeClick={(_, edge) => select(edge.source)}
        onNodesChange={(changes) => {
          let updated = moving ?? graph.nodes;
          let dragging = false;
          const measured = new Map(sizes);
          for (const change of changes) {
            if (change.type === "dimensions" && change.dimensions)
              measured.set(change.id, change.dimensions);
            if (change.type === "select" && change.selected) select(change.id);
            if (change.type === "position" && change.position) {
              const position = change.position;
              dragging = !!change.dragging;
              updated = updated.map((n) =>
                n.id === change.id ? { ...n, position } : n,
              );
            }
          }
          if (changes.some((c) => c.type === "dimensions")) setSizes(measured);
          if (updated === (moving ?? graph.nodes)) return;
          if (dragging) setMoving(updated);
          else {
            setMoving(undefined);
            edit({ ...graph, nodes: updated });
          }
        }}
        isValidConnection={({ source, target, sourceHandle }) =>
          canConnect(graph, {
            source,
            target,
            port: sourceHandle as GraphEdge["port"],
          })
        }
        onConnect={({ source, target, sourceHandle }) => {
          const edge = {
            source,
            target,
            port: sourceHandle as GraphEdge["port"],
          };
          if (canConnect(graph, edge))
            edit({ ...graph, edges: [...graph.edges, edge] });
        }}
      >
        <Background gap={20} size={1.4} color="var(--border)" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
