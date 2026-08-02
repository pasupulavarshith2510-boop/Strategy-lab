export function SettingsPage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Settings
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Manage your experience and simulation preferences.
          </h1>
          <p className="text-zinc-400">
            Strategy Lab currently offers a streamlined interface with a focus
            on configuration and analysis. Additional preference options will be
            available as the platform evolves.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-xl font-semibold text-white">Current settings</h2>
        <p className="mt-3 text-sm text-zinc-400">
          Your default theme is dark mode, and core simulation settings are
          available directly on the simulator page.
        </p>
      </section>
    </main>
  );
}
