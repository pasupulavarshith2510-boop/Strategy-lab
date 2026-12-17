import { models, type SimulationConfig } from "@/features/simulator/types";
import type { Trial } from "@/simulation/types/simulation";

export function modelName(config: SimulationConfig) {
  return config.model === "custom"
    ? (config.graph?.name ?? "Custom")
    : models[config.model];
}

interface SavedRun {
  created: number;
  result: {
    config: { ruin: number };
    trials: Pick<Trial, "wins" | "rounds" | "net" | "minimum">[];
  };
}

function counts() {
  return { trials: 0, rounds: 0, wins: 0, net: 0, ruined: 0 };
}

function metrics(c: ReturnType<typeof counts>) {
  return {
    ...c,
    meanNet: c.trials ? c.net / c.trials : null,
    winRate: c.rounds ? (100 * c.wins) / c.rounds : null,
    ruinRate: c.trials ? (100 * c.ruined) / c.trials : null,
  };
}

export function summarize<T extends SavedRun>(experiments: readonly T[]) {
  const all = counts();
  const rows = experiments.map((experiment) => {
    const { config, trials } = experiment.result;
    const run = counts();
    run.trials = trials.length;
    for (const trial of trials) {
      run.rounds += trial.rounds;
      run.wins += trial.wins;
      run.net += trial.net;
      if (trial.minimum <= config.ruin) run.ruined++;
    }
    all.trials += run.trials;
    all.rounds += run.rounds;
    all.wins += run.wins;
    all.net += run.net;
    all.ruined += run.ruined;
    return { experiment, ...metrics(run) };
  });
  rows.sort((a, b) => b.experiment.created - a.experiment.created);
  return { totals: metrics(all), recent: rows.slice(0, 6) };
}
