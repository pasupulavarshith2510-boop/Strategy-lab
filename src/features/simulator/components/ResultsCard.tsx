import type { SimulationResult } from "@/simulation/types/simulation";

interface ResultsCardProps {
  result: SimulationResult;
}

export function ResultsCard({ result }: ResultsCardProps) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-white">Simulation Results</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Summary of the completed simulation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Final Balance" value={result.finalBalance.toFixed(2)} />

        <Metric label="Total Profit" value={result.totalProfit.toFixed(2)} />

        <Metric label="Wins" value={result.wins} />

        <Metric label="Losses" value={result.losses} />

        <Metric label="Win Rate" value={`${result.winRate}%`} />

        <Metric label="Total Bets" value={result.totalBets} />

        <Metric label="Total Wagered" value={result.totalWagered.toFixed(2)} />

        <Metric
          label="Stop Reason"
          value={formatStopReason(result.stopReason)}
        />
      </div>
    </section>
  );
}

interface MetricProps {
  label: string;
  value: string | number;
}

function Metric({ label, value }: MetricProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function formatStopReason(reason: string) {
  return reason
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
