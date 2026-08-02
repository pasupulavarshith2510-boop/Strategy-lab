import { useMemo, useState } from "react";

import { AutoBetConfiguration } from "./components/AutoBetConfiguration";
import { BetConfiguration } from "./components/BetConfiguration";
import { ResultsCard } from "./components/ResultsCard";
import { RunSimulationCard } from "./components/RunSimulationCard";
import { StopConditions } from "./components/StopConditions";
import { StrategyParameters } from "./components/StrategyParameters";
import { StrategySelector } from "./components/StrategySelector";

import { SimulationEngine } from "@/simulation/engine/SimulationEngine";
import type { SimulationResult } from "@/simulation/types/simulation";

import type { SimulationConfig, StrategyType } from "./types";
import { BetHistoryTable } from "./components/BetHistoryTable";

const initialConfig: SimulationConfig = {
  bet: {
    baseBet: 1,
    startingBankroll: 1000,
    winChance: 48,
    rollCondition: "over",
    numberOfSimulations: 1000,
    seed: "",
  },
  strategy: {
    type: "flat",
    martingaleMultiplier: 2,
    fibonacciResetOnWin: true,
    dAlembertIncreaseAmount: 1,
    dAlembertDecreaseAmount: 1,
    kellyEstimatedEdge: 2,
    kellyFraction: 0.5,
  },
  autoBet: {
    numberOfBets: 50,
    infiniteMode: false,
    delay: 100,
    autoStart: false,
  },
  stopConditions: {
    targetProfit: 500,
    stopLoss: 250,
    maximumBets: 200,
    maximumBetSize: 100,
    minimumBankroll: 10,
  },
};

export function SimulatorPage() {
  const [configuration, setConfiguration] =
    useState<SimulationConfig>(initialConfig);

  const [statusMessage, setStatusMessage] = useState(
    "Ready to simulate your strategy.",
  );

  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];

    if (configuration.bet.baseBet <= 0) {
      errors.push("Base bet must be greater than 0.");
    }

    if (configuration.bet.startingBankroll <= 0) {
      errors.push("Starting bankroll must be greater than 0.");
    }

    if (configuration.bet.winChance < 1 || configuration.bet.winChance > 95) {
      errors.push("Win chance must be between 1 and 95.");
    }

    if (
      configuration.bet.numberOfSimulations < 100 ||
      configuration.bet.numberOfSimulations > 5000
    ) {
      errors.push("Number of simulations must be between 100 and 5000.");
    }

    return errors;
  }, [configuration]);

  const isValid = validationErrors.length === 0;

  const updateBet = <K extends keyof typeof configuration.bet>(
    key: K,
    value: (typeof configuration.bet)[K],
  ) => {
    setConfiguration((current) => ({
      ...current,
      bet: {
        ...current.bet,
        [key]: value,
      },
    }));
  };

  const updateStrategy = <K extends keyof typeof configuration.strategy>(
    key: K,
    value: (typeof configuration.strategy)[K],
  ) => {
    setConfiguration((current) => ({
      ...current,
      strategy: {
        ...current.strategy,
        [key]: value,
      },
    }));
  };

  const updateAutoBet = <K extends keyof typeof configuration.autoBet>(
    key: K,
    value: (typeof configuration.autoBet)[K],
  ) => {
    setConfiguration((current) => ({
      ...current,
      autoBet: {
        ...current.autoBet,
        [key]: value,
      },
    }));
  };

  const updateStopConditions = <
    K extends keyof typeof configuration.stopConditions,
  >(
    key: K,
    value: (typeof configuration.stopConditions)[K],
  ) => {
    setConfiguration((current) => ({
      ...current,
      stopConditions: {
        ...current.stopConditions,
        [key]: value,
      },
    }));
  };

  const handleStrategySelect = (strategy: StrategyType) => {
    setConfiguration((current) => ({
      ...current,
      strategy: {
        ...current.strategy,
        type: strategy,
      },
    }));
  };

  const handleRun = () => {
    if (!isValid || isRunning) return;

    setRunError(null);
    setIsRunning(true);

    try {
      const simulationResult = SimulationEngine.run(configuration);
      setResult(simulationResult);
      setStatusMessage(
        `Simulation completed. ${simulationResult.totalBets} bets executed.`,
      );
    } catch (error) {
      setRunError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while running the simulation.",
      );
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-primary">
              Day 4 Simulator Setup
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Configure the dice simulator experience.
            </h1>

            <p className="mt-4 text-zinc-400">
              This interface captures a single configuration object for the
              upcoming simulation engine. Every input updates the shared state
              immediately.
            </p>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary">
            <p className="font-semibold">State ready</p>

            <p className="mt-1 text-primary/80">{statusMessage}</p>
          </div>
        </div>
      </section>

      {validationErrors.length > 0 && (
        <section className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          <p className="font-semibold">Validation issues</p>

          <ul className="mt-2 list-inside list-disc space-y-1">
            {validationErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-8">
        <BetConfiguration bet={configuration.bet} onBetChange={updateBet} />

        <StrategySelector
          selectedStrategy={configuration.strategy.type}
          onStrategySelect={handleStrategySelect}
        />

        <StrategyParameters
          strategy={configuration.strategy}
          onStrategyChange={updateStrategy}
        />

        <AutoBetConfiguration
          autoBet={configuration.autoBet}
          onAutoBetChange={updateAutoBet}
        />

        <StopConditions
          stopConditions={configuration.stopConditions}
          onStopConditionsChange={updateStopConditions}
        />

        <RunSimulationCard
          configuration={configuration}
          isValid={isValid}
          isRunning={isRunning}
          onRun={handleRun}
        />

        {runError ? (
          <section className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <p className="font-semibold">Simulation error</p>
            <p className="mt-2">{runError}</p>
          </section>
        ) : null}

        {result ? (
          <>
            <ResultsCard result={result} />
            <BetHistoryTable history={result.history} />
          </>
        ) : (
          <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-zinc-400">
            <p className="font-semibold text-white">No simulation results yet</p>
            <p className="mt-2">
              Run a simulation to see detailed strategy performance and bet history.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
