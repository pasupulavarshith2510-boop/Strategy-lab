export function LibraryPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Strategy Library
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Explore curated strategies and learn how they behave.
          </h1>
          <p className="text-zinc-400">
            Browse a collection of common mathematical betting strategies and
            understand how each one approaches risk and reward.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Martingale</h2>
          <p className="mt-3 text-sm text-zinc-400">
            A progressive approach that increases stakes after each loss to
            recover prior losses.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Fibonacci</h2>
          <p className="mt-3 text-sm text-zinc-400">
            A sequence-based method that recovers losses over multiple steps.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Flat Betting</h2>
          <p className="mt-3 text-sm text-zinc-400">
            A conservative strategy that keeps the same stake size across bets.
          </p>
        </div>
      </section>
    </main>
  );
}
