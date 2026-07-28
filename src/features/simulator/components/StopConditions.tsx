import type { StopConditions } from "../types";
import { SectionCard } from "./SectionCard";
import { SimulatorInput } from "./SimulatorInput";

interface StopConditionsProps {
  stopConditions: StopConditions;
  onStopConditionsChange: <K extends keyof StopConditions>(
    key: K,
    value: StopConditions[K],
  ) => void;
}

export function StopConditions({
  stopConditions,
  onStopConditionsChange,
}: StopConditionsProps) {
  return (
    <SectionCard
      title="Stop Conditions"
      description="Define thresholds for ending the simulation run."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SimulatorInput
          label="Target Profit"
          type="number"
          value={stopConditions.targetProfit}
          step={0.01}
          onChange={(value) =>
            onStopConditionsChange("targetProfit", Number(value))
          }
        />
        <SimulatorInput
          label="Stop Loss"
          type="number"
          value={stopConditions.stopLoss}
          step={0.01}
          onChange={(value) =>
            onStopConditionsChange("stopLoss", Number(value))
          }
        />
        <SimulatorInput
          label="Maximum Bets"
          type="number"
          value={stopConditions.maximumBets}
          min={1}
          step={1}
          onChange={(value) =>
            onStopConditionsChange("maximumBets", Number(value))
          }
        />
        <SimulatorInput
          label="Maximum Bet Size"
          type="number"
          value={stopConditions.maximumBetSize}
          min={1}
          step={0.01}
          onChange={(value) =>
            onStopConditionsChange("maximumBetSize", Number(value))
          }
        />
        <SimulatorInput
          label="Minimum Bankroll"
          type="number"
          value={stopConditions.minimumBankroll}
          min={1}
          step={0.01}
          onChange={(value) =>
            onStopConditionsChange("minimumBankroll", Number(value))
          }
        />
      </div>
    </SectionCard>
  );
}
