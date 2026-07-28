import { Button } from "@/components/ui/button";

import type { SimulationConfig } from "../types";
import { SectionCard } from "./SectionCard";

interface RunSimulationCardProps {
  configuration: SimulationConfig;
  isValid: boolean;
  onRun: () => void;
}

export function RunSimulationCard({
  configuration,
  isValid,
  onRun,
}: RunSimulationCardProps) {
  return (
    <SectionCard
      title="Configuration Preview"
      description="Live configuration data for debugging and integration."
    >
      <div className="space-y-4">
        <pre className="max-h-80 overflow-auto rounded-2xl border border-white/10 bg-background/70 p-4 text-sm text-muted-foreground">
          {JSON.stringify(configuration, null, 2)}
        </pre>

        <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-foreground">Ready to run</p>
            <p className="text-sm text-muted-foreground">
              {isValid
                ? "The current configuration is ready for the next simulation milestone."
                : "Please fix the highlighted validation issues before running."}
            </p>
          </div>
          <Button type="button" size="lg" onClick={onRun} disabled={!isValid}>
            Run Simulation
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
