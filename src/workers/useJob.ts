import { freeze } from "@/lib/freeze";
import { useEffect, useRef, useState } from "react";
import type { RequestMessage, ResponseMessage } from "./protocol";
import type { SimulationConfig } from "@/features/simulator/types";
import type { Result } from "@/simulation/types/simulation";
import { useLab } from "@/state/lab";

export function useJob() {
  const limit = useLab((s) => s.preferences.workload);
  const active = useRef<{ worker: Worker; timer: number } | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  function terminate() {
    active.current?.worker.terminate();
    clearTimeout(active.current?.timer);
    active.current = null;
  }
  useEffect(() => terminate, []);
  function cancel(message = "Cancelled. No partial results saved.") {
    terminate();
    setProgress(null);
    setError(message);
  }
  function run(configs: SimulationConfig[]) {
    terminate();
    setResults([]);
    setError("");
    setProgress(0);
    if (configs.reduce((a, c) => a + c.trials * c.rounds, 0) > limit) {
      cancel(
        "Batch exceeds your workload limit of " +
          limit.toLocaleString() +
          " rounds. Reduce the size or change Settings.",
      );
      return;
    }
    try {
      const id = crypto.randomUUID();
      const worker = new Worker(
        new URL("./simulation.worker.ts", import.meta.url),
        { type: "module" },
      );
      active.current = {
        worker,
        timer: window.setTimeout(
          () =>
            cancel("Time limit reached after 60 seconds. Try a smaller batch."),
          60000,
        ),
      };
      worker.onmessage = ({ data }: MessageEvent<ResponseMessage>) => {
        if (data.id !== id || worker !== active.current?.worker) return;
        if (data.type === "progress") {
          setProgress(data.progress);
          return;
        }
        if (data.type === "error") {
          cancel(data.message);
          return;
        }
        terminate();
        setProgress(null);
        data.results.forEach((r) => freeze(r.config));
        setResults(data.results);
      };
      worker.onerror = worker.onmessageerror = () => {
        if (worker === active.current?.worker)
          cancel("Worker failed. Run again to restart.");
      };
      worker.postMessage({ id, configs } satisfies RequestMessage);
    } catch {
      cancel(
        "Unable to start worker. Retry in a browser with Web Workers enabled.",
      );
    }
  }
  function clear() {
    cancel("");
    setResults([]);
  }
  return {
    results,
    progress,
    error,
    run,
    cancel,
    clear,
    busy: progress !== null,
  };
}
