export function AboutPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            About Strategy Lab
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            A strategy simulation platform for data-driven decision making.
          </h1>
          <p className="text-zinc-400">
            Strategy Lab helps you design, test and compare mathematical betting
            strategies with statistical simulations. It is built to support
            careful analysis rather than gambling advice (Its just version 1.0, so expect more features and improvements in the future).
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">What it does</h2>
          <p className="mt-3 text-sm text-zinc-400">
            Simulate strategy performance, compare outcomes and explore how
            different risk settings affect results.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Built with</h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-400">
            <li>React + TypeScript</li>
            <li>Tailwind CSS</li>
            <li>React Router</li>
            <li>Zustand state management</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-semibold text-white">Use case</h2>
          <p className="mt-3 text-sm text-zinc-400">
            Strategy Lab is intended for educational and analytical purposes.
            It is not financial advice and should be used as a simulation tool
            only.
          </p>
        </div>
      </section>
    </main>
  );
}
