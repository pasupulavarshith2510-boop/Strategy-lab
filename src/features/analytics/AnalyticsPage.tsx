export function AnalyticsPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Analytics Overview
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Understand strategy performance at a deeper level.
          </h1>
          <p className="text-zinc-400">
            Use analytics to track simulation outcome distributions, winning
            patterns and comparative performance metrics.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Performance metrics</h2>
          <p className="mt-3 text-sm text-zinc-400">
            Review overall win rates, bankroll growth and result stability over
            multiple runs.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Trend analysis</h2>
          <p className="mt-3 text-sm text-zinc-400">
            Identify which strategies perform consistently and which rely on
            short-term streaks.
          </p>
        </div>
      </section>
    </main>
  );
}
