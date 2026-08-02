export function ComparisonPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Strategy Comparison
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Compare outcomes across multiple strategy approaches.
          </h1>
          <p className="text-zinc-400">
            Evaluate risk, reward and expected results side by side to find the
            best fit for your simulation goals.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-xl font-semibold text-white">Comparison snapshot</h2>
        <p className="mt-3 text-sm text-zinc-400">
          This page is designed to surface key differences between strategies,
          including volatility, average profit and stopping behavior.
        </p>
      </section>
    </main>
  );
}
