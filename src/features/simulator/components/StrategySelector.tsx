import type { StrategyType } from "../types";
import { SectionCard } from "./SectionCard";

interface StrategySelectorProps {
  selectedStrategy: StrategyType;
  onStrategySelect: (strategy: StrategyType) => void;
}

const strategies: Array<{
  id: StrategyType;
  label: string;
  description: string;
}> = [
  {
    id: "flat",
    label: "Flat Betting",
    description: "Keep the stake constant for every round.",
  },
  {
    id: "martingale",
    label: "Martingale",
    description: "Double after a loss to recover faster.",
  },
  {
    id: "fibonacci",
    label: "Fibonacci",
    description: "Use a progressive sequence after losses.",
  },
  {
    id: "dAlembert",
    label: "D’Alembert",
    description: "Increase and decrease by small fixed amounts.",
  },
  {
    id: "kelly",
    label: "Kelly Criterion",
    description: "Scale the stake by estimated edge and fraction.",
  },
];

export function StrategySelector({
  selectedStrategy,
  onStrategySelect,
}: StrategySelectorProps) {
  return (
    <SectionCard
      title="Strategy Selection"
      description="Choose the base progression model for the simulation."
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {strategies.map((strategy) => {
          const active = strategy.id === selectedStrategy;

          return (
            <button
              key={strategy.id}
              type="button"
              onClick={() => onStrategySelect(strategy.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-white/10 bg-background/40 hover:border-primary/30 hover:bg-card/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">
                  {strategy.label}
                </span>
                {active ? (
                  <span className="rounded-full bg-primary/15 px-2 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-primary">
                    Active
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {strategy.description}
              </p>
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}
