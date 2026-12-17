import type { Result } from "@/simulation/types/simulation";
import {
  configSchema,
  maxWork,
  type SimulationConfig,
} from "@/features/simulator/types";
import { SimulationEngine } from "@/simulation/engine/SimulationEngine";
export interface RequestMessage {
  id: string;
  configs: SimulationConfig[];
}
export type ResponseMessage = { id: string } & (
  | { type: "progress"; progress: number }
  | { type: "done"; results: Result[] }
  | { type: "error"; message: string }
);

export function execute(
  { id, configs }: RequestMessage,
  post: (response: ResponseMessage) => void,
) {
  try {
    if (!configs.length || configs.length > 32)
      throw Error("Choose 1–32 configurations.");
    const validated = configs.map((c) => configSchema.parse(c));
    const total = validated.reduce((s, c) => s + c.rounds * c.trials, 0);
    if (total > maxWork)
      throw Error("Reduce batch size to 10 million requested rounds or fewer.");
    let completed = 0,
      last = -Infinity;
    const results = validated.map((c) => {
      const work = c.rounds * c.trials;
      const result = SimulationEngine.run(c, (fraction) => {
        const now = performance.now();
        if (now - last >= 60) {
          last = now;
          post({
            id,
            type: "progress",
            progress: (completed + fraction * work) / total,
          });
        }
      });
      completed += work;
      return result;
    });
    post({ id, type: "done", results });
  } catch (error) {
    post({
      id,
      type: "error",
      message: error instanceof Error ? error.message : "Simulation failed.",
    });
  }
}
