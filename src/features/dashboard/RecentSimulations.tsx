import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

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
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
            Activity
          </p>
          <h2 className="text-xl font-semibold text-white">Recent Simulations</h2>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-blue-400"
          onClick={() => navigate("/simulator")}
        >
          View Simulator
        </Button>
      </div>

      <div className="space-y-3">
        {simulations.map((simulation) => (
          <div
            key={simulation.name}
            className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 transition hover:border-blue-500/30 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-blue-600/10 p-3 text-blue-400">
                <Play className="h-4 w-4" />
              </div>

              <div>
                <p className="font-medium">{simulation.name}</p>

                <p className="text-sm text-zinc-400">
                  {simulation.strategy}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm">{simulation.status}</p>

              <p className="text-sm text-zinc-400">
                {simulation.profit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
