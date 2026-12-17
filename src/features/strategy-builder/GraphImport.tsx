import { useRef, useState } from "react";
import { readJSON } from "@/lib/files";
import { graphSchema, type Graph } from "@/simulation/graph";
import { copyGraph } from "./templates";

interface Props {
  graphs: Graph[];
  onImport: (graph: Graph) => void | Promise<void>;
}

export function GraphImport({ graphs, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function load(file: File) {
    setError("");
    try {
      const result = graphSchema.safeParse(await readJSON(file));
      if (!result.success) {
        setError("Invalid strategy file. " + result.error.issues[0]?.message);
        return;
      }
      const graph = result.data;
      await onImport(
        graphs.some((g) => g.id === graph.id) ? copyGraph(graph) : graph,
      );
    } catch {
      setError(
        "Could not import this file. Choose a Strategy Lab JSON export.",
      );
    }
  }
  return (
    <>
      <input
        ref={input}
        hidden
        aria-label="Strategy JSON file"
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void load(file);
        }}
      />
      <button onClick={() => input.current?.click()}>Import JSON</button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
