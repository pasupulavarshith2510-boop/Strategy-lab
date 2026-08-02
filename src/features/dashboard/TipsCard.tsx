import { CheckCircle2 } from "lucide-react";

const tips = [
  "Never chase losses",
  "Test before using real money",
  "Track every simulation",
  "Use bankroll management",
  "Compare strategies frequently",
];

export function TipsCard() {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
          Guidance
        </p>
        <h2 className="text-xl font-semibold text-white">Strategy Tips</h2>
      </div>

      <div className="space-y-3">
        {tips.map((tip) => (
          <div
            key={tip}
            className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span className="text-sm text-zinc-200">{tip}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
