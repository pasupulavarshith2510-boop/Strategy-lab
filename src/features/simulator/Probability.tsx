import type { SimulationConfig } from "./types";

export function Probability({ config: c }: { config: SimulationConfig }) {
  const over = c.side === "over";
  const range = over
    ? (100 - c.chance).toFixed(2) + "–99.99"
    : "0.00–" + (c.chance - 0.01).toFixed(2);
  return (
    <div className="probability">
      <div>
        <strong>{c.chance}% win</strong> · {range}
        <span>{(100 - c.chance).toFixed(2)}% loss</span>
      </div>
      <div className="ticket-scale" aria-hidden="true">
        <div
          style={{
            width: c.chance + "%",
            marginInlineStart: over ? "auto" : 0,
          }}
        />
      </div>
      <div className="muted">
        {((100 - c.edge) / c.chance).toFixed(4)}× gross payout ·{" "}
        {c.trials === 1
          ? "Single path"
          : c.trials.toLocaleString() + " independent trials"}{" "}
        · Up to{" "}
        {(Math.min(c.rounds, c.limit || c.rounds) * c.trials).toLocaleString()}{" "}
        rounds
      </div>
    </div>
  );
}
