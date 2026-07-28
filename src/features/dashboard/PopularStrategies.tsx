import { ArrowUpRight } from "lucide-react";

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
  return (
    <section className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Library
          </p>
          <h2 className="text-xl font-semibold">Popular Strategies</h2>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {strategies.map((strategy) => (
          <div
            key={strategy.title}
            className="rounded-2xl border border-white/10 bg-background/30 p-5 transition-all duration-200 hover:border-primary/30"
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
            <p className="mt-2 text-sm text-muted-foreground">
              {strategy.description}
            </p>

            <button className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:gap-3">
              Open
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
