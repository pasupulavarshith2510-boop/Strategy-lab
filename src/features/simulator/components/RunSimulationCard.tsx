import { Button } from "@/components/ui/button";

import type { SimulationConfig } from "../types";
import { SectionCard } from "./SectionCard";

interface RunSimulationCardProps {
  configuration: SimulationConfig;
  isValid: boolean;
  isRunning: boolean;
  onRun: () => void;
}

export function RunSimulationCard({
  configuration,
  isValid,
  isRunning,
  onRun,
}: RunSimulationCardProps) {
  return (
    <SectionCard
      title="Configuration Preview"
      description="Live configuration data for the current simulation setup."
    >
      <div className="space-y-4">
        <pre className="max-h-80 overflow-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
          {JSON.stringify(configuration, null, 2)}
        </pre>

        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-white">Ready to run</p>
            <p className="text-sm text-zinc-400">
              {isValid
                ? "The current configuration is ready for the next simulation run."
                : "Please fix validation issues before running."}
            </p>
          </div>
          <Button type="button" size="lg" onClick={onRun} disabled={!isValid || isRunning}>
            {isRunning ? "Running..." : "Run Simulation"}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
