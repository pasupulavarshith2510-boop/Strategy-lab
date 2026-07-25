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
    <section className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Guidance
        </p>
        <h2 className="text-xl font-semibold">Strategy Tips</h2>
      </div>

      <div className="space-y-3">
        {tips.map((tip) => (
          <div
            key={tip}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-background/30 px-4 py-3"
          >
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span className="text-sm">{tip}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
