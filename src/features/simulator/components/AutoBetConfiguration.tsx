import { Button } from "@/components/ui/button";

import type { AutoBetConfig } from "../types";
import { SectionCard } from "./SectionCard";
import { SimulatorInput } from "./SimulatorInput";

interface AutoBetConfigurationProps {
  autoBet: AutoBetConfig;
  onAutoBetChange: <K extends keyof AutoBetConfig>(
    key: K,
    value: AutoBetConfig[K],
  ) => void;
}

export function AutoBetConfiguration({
  autoBet,
  onAutoBetChange,
}: AutoBetConfigurationProps) {
  return (
    <SectionCard
      title="Auto Bet Configuration"
      description="Configure how the simulation should progress automatically."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SimulatorInput
          label="Number of Bets"
          type="number"
          value={autoBet.numberOfBets}
          min={1}
          step={1}
          disabled={autoBet.infiniteMode}
          onChange={(value) => onAutoBetChange("numberOfBets", Number(value))}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Infinite Mode</p>
          <Button
            type="button"
            variant={autoBet.infiniteMode ? "default" : "outline"}
            size="sm"
            onClick={() =>
              onAutoBetChange("infiniteMode", !autoBet.infiniteMode)
            }
          >
            {autoBet.infiniteMode ? "Enabled" : "Disabled"}
          </Button>
        </div>

        <SimulatorInput
          label="Simulation Speed / Delay"
          type="number"
          value={autoBet.delay}
          min={0}
          step={10}
          description="Delay in milliseconds."
          onChange={(value) => onAutoBetChange("delay", Number(value))}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Auto Start</p>
          <Button
            type="button"
            variant={autoBet.autoStart ? "default" : "outline"}
            size="sm"
            onClick={() => onAutoBetChange("autoStart", !autoBet.autoStart)}
          >
            {autoBet.autoStart ? "Enabled" : "Disabled"}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
