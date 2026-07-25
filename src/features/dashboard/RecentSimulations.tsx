import { Play } from "lucide-react";

const simulations = [
  {
    name: "Martingale Test",
    strategy: "Martingale",
    status: "Completed",
    profit: "+$245",
  },
  {
    name: "Fibonacci Run",
    strategy: "Fibonacci",
    status: "Running",
    profit: "-",
  },
  {
    name: "Flat Betting",
    strategy: "Flat Betting",
    status: "Completed",
    profit: "+$87",
  },
  {
    name: "Kelly Criterion",
    strategy: "Kelly",
    status: "Queued",
    profit: "-",
  },
];

export function RecentSimulations() {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Recent Simulations
        </h2>

        <button className="text-sm text-primary hover:underline">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {simulations.map((simulation) => (
          <div
            key={simulation.name}
            className="flex items-center justify-between rounded-xl border border-white/5 bg-background/30 p-4 transition hover:border-primary/30"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <Play className="h-4 w-4" />
              </div>

              <div>
                <p className="font-medium">
                  {simulation.name}
                </p>

                <p className="text-sm text-muted-foreground">
                  {simulation.strategy}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm">
                {simulation.status}
              </p>

              <p className="text-sm text-muted-foreground">
                {simulation.profit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}