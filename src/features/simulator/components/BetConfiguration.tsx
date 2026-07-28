import { Button } from "@/components/ui/button";

import type { BetConfig, RollCondition } from "../types";
import { SectionCard } from "./SectionCard";
import { SimulatorInput } from "./SimulatorInput";

interface BetConfigurationProps {
  bet: BetConfig;
  onBetChange: <K extends keyof BetConfig>(key: K, value: BetConfig[K]) => void;
}

const rollOptions: Array<{ label: string; value: RollCondition }> = [
  { label: "Roll Over", value: "over" },
  { label: "Roll Under", value: "under" },
];

export function BetConfiguration({ bet, onBetChange }: BetConfigurationProps) {
  return (
    <SectionCard
      title="Bet Configuration"
      description="Set the core inputs for the simulation run and the dice condition."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <SimulatorInput
          label="Base Bet"
          type="number"
          value={bet.baseBet}
          min={1}
          step={0.01}
          description="Base bet must be greater than zero."
          onChange={(value) => onBetChange("baseBet", Number(value))}
        />

        <SimulatorInput
          label="Starting Bankroll"
          type="number"
          value={bet.startingBankroll}
          min={1}
          step={0.01}
          description="Bankroll must remain positive."
          onChange={(value) => onBetChange("startingBankroll", Number(value))}
        />

        <SimulatorInput
          label="Win Chance"
          type="number"
          value={bet.winChance}
          min={1}
          max={95}
          step={1}
          description="Use a value between 1% and 95%."
          onChange={(value) => onBetChange("winChance", Number(value))}
        />

        <SimulatorInput
          label="Number of Simulations"
          type="number"
          value={bet.numberOfSimulations}
          min={100}
          max={5000}
          step={100}
          description="Allowed range is 100 to 5000."
          onChange={(value) =>
            onBetChange("numberOfSimulations", Number(value))
          }
        />
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Roll Condition</p>
          <div className="flex flex-wrap gap-2">
            {rollOptions.map((option) => {
              const active = bet.rollCondition === option.value;

              return (
                <Button
                  key={option.value}
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="sm"
                  onClick={() => onBetChange("rollCondition", option.value)}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="w-full max-w-sm">
          <SimulatorInput
            label="Optional Seed"
            type="text"
            value={bet.seed}
            placeholder="Leave blank for random"
            onChange={(value) => onBetChange("seed", value)}
          />
        </div>
      </div>
    </SectionCard>
  );
}
