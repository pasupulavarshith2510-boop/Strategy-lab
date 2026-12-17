import { migrate } from "@/state/storage";
import { SimulationEngine } from "@/simulation/engine/SimulationEngine";
import { resultSchema } from "@/simulation/types/simulation";

self.onmessage = async ({ data: file }: MessageEvent<File>) => {
  try {
    if (file.size > 192 * 1024 * 1024) throw Error("File too large");
    const backup = migrate(JSON.parse(await file.text()));
    for (const { result } of backup.experiments) {
      const replay = resultSchema.parse(SimulationEngine.run(result.config));
      if (JSON.stringify(replay) !== JSON.stringify(result))
        throw Error("Mismatched result");
    }
    self.postMessage(backup);
  } catch {
    self.postMessage(null);
  }
};
