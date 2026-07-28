import { Button } from "@/components/ui/button";

import type { StrategyConfig, StrategyType } from "../types";
import { SectionCard } from "./SectionCard";
import { SimulatorInput } from "./SimulatorInput";

interface StrategyParametersProps {
  strategy: StrategyConfig;
  onStrategyChange: <K extends keyof StrategyConfig>(
    key: K,
    value: StrategyConfig[K],
  ) => void;
}

function ParameterRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-background/40 p-4">
      <div className="mb-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description ? (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function StrategyParameters({
  strategy,
  onStrategyChange,
}: StrategyParametersProps) {
  const renderByStrategy = (type: StrategyType) => {
    switch (type) {
      case "martingale":
        return (
          <ParameterRow
            label="Increase Multiplier"
            description="Value applied after every loss."
          >
            <SimulatorInput
              label="Multiplier"
              type="number"
              value={strategy.martingaleMultiplier}
              min={1}
              step={0.1}
              onChange={(value) =>
                onStrategyChange("martingaleMultiplier", Number(value))
              }
            />
          </ParameterRow>
        );
      case "fibonacci":
        return (
          <ParameterRow
            label="Reset On Win"
            description="Reset the sequence when a win occurs."
          >
            <Button
              type="button"
              variant={strategy.fibonacciResetOnWin ? "default" : "outline"}
              size="sm"
              onClick={() =>
                onStrategyChange(
                  "fibonacciResetOnWin",
                  !strategy.fibonacciResetOnWin,
                )
              }
            >
              {strategy.fibonacciResetOnWin ? "Enabled" : "Disabled"}
            </Button>
          </ParameterRow>
        );
      case "dAlembert":
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <ParameterRow
              label="Increase Amount"
              description="Amount to add after a loss."
            >
              <SimulatorInput
                label="Increase"
                type="number"
                value={strategy.dAlembertIncreaseAmount}
                min={0}
                step={0.1}
                onChange={(value) =>
                  onStrategyChange("dAlembertIncreaseAmount", Number(value))
                }
              />
            </ParameterRow>
            <ParameterRow
              label="Decrease Amount"
              description="Amount to subtract after a win."
            >
              <SimulatorInput
                label="Decrease"
                type="number"
                value={strategy.dAlembertDecreaseAmount}
                min={0}
                step={0.1}
                onChange={(value) =>
                  onStrategyChange("dAlembertDecreaseAmount", Number(value))
                }
              />
            </ParameterRow>
          </div>
        );
      case "kelly":
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <ParameterRow
              label="Estimated Edge %"
              description="Expected edge used for the stake sizing."
            >
              <SimulatorInput
                label="Edge"
                type="number"
                value={strategy.kellyEstimatedEdge}
                min={0}
                step={0.1}
                onChange={(value) =>
                  onStrategyChange("kellyEstimatedEdge", Number(value))
                }
              />
            </ParameterRow>
            <ParameterRow
              label="Kelly Fraction"
              description="Fraction of the edge to use."
            >
              <SimulatorInput
                label="Fraction"
                type="number"
                value={strategy.kellyFraction}
                min={0}
                max={1}
                step={0.01}
                onChange={(value) =>
                  onStrategyChange("kellyFraction", Number(value))
                }
              />
            </ParameterRow>
          </div>
        );
      default:
        return (
          <div className="rounded-2xl border border-dashed border-white/10 bg-background/40 p-6 text-sm text-muted-foreground">
            Flat betting uses no additional parameters.
          </div>
        );
    }
  };

  return (
    <SectionCard
      title="Dynamic Strategy Parameters"
      description="Adjust the inputs that only apply to the active strategy."
    >
      {renderByStrategy(strategy.type)}
    </SectionCard>
  );
}
