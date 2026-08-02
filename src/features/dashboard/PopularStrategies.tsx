import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const strategies = [
  {
    title: "Martingale",
    description: "A classic progression that doubles after each loss.",
    risk: "High",
    returnRate: "+14.2%",
  },
  {
    title: "Fibonacci",
    description: "A measured sequence designed to recover losses gradually.",
    risk: "Medium",
    returnRate: "+10.8%",
  },
  {
    title: "Kelly Criterion",
    description: "A proportional betting model tuned to edge and variance.",
    risk: "Medium",
    returnRate: "+18.6%",
  },
  {
    title: "Flat Betting",
    description: "A disciplined approach that keeps stake size constant.",
    risk: "Low",
    returnRate: "+7.4%",
  },
];

function getRiskClasses(risk: string) {
  switch (risk) {
    case "High":
      return "bg-rose-500/10 text-rose-400";
    case "Medium":
      return "bg-amber-500/10 text-amber-400";
    default:
      return "bg-emerald-500/10 text-emerald-400";
  }
}

export function PopularStrategies() {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
          Library
        </p>
        <h2 className="text-xl font-semibold text-white">Popular Strategies</h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {strategies.map((strategy) => (
          <div
            key={strategy.title}
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition duration-200 hover:border-blue-600/30"
          >
            <div className="mb-4 flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${getRiskClasses(strategy.risk)}`}
              >
                {strategy.risk}
              </span>
              <span className="text-sm font-semibold text-primary">
                {strategy.returnRate}
              </span>
            </div>

            <h3 className="font-semibold">{strategy.title}</h3>
            <p className="mt-2 text-sm text-zinc-400">
              {strategy.description}
            </p>

            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:gap-3"
              onClick={() => navigate("/library")}
            >
              Open
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
