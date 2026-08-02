export function StrategyBuilderPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Strategy Builder
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Create and refine your custom strategy logic.
          </h1>
          <p className="text-zinc-400">
            Combine parameters, risk controls and bet progression rules to
            design a tailored simulation workflow.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-xl font-semibold text-white">Design process</h2>
        <p className="mt-3 text-sm text-zinc-400">
          Choose your base model, adjust progression settings, and validate
          results through repeated simulations.
        </p>
      </section>
    </main>
  );
}
