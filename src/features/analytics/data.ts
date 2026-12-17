import type { Reason, Round, Trial } from "@/simulation/types/simulation";

export const stops: Record<Reason, [label: string, explanation: string]> = {
  rounds: ["Completed", "The trial reached its planned round count."],
  limit: ["Round limit", "The configured limit ended the trial early."],
  target: ["Profit target", "Net profit reached the target."],
  loss: ["Stop loss", "Net loss reached the loss threshold."],
  floor: ["Balance floor", "The bankroll reached its lower limit."],
  cap: ["Stake cap", "The next stake exceeded the configured cap."],
  funds: ["Insufficient funds", "The bankroll could not cover the next stake."],
  precision: [
    "Precision limit",
    "The calculation exceeded the supported numeric range.",
  ],
  kelly: ["Kelly stop", "The Kelly model produced no positive stake."],
  graph: ["Graph stop", "A stop rule in the custom strategy fired."],
};

// Only numeric fields and closed engine enums enter these files. User text stays in JSON.
export function trialCSV(rows: Trial[]) {
  return [
    "trial,rounds,wins,losses,wagered,net,balance,minimum,maxDrawdown,reason",
    ...rows.map((t, i) =>
      [
        i + 1,
        t.rounds,
        t.wins,
        t.losses,
        t.wagered,
        t.net,
        t.balance,
        t.minimum,
        t.drawdown,
        t.reason,
      ].join(","),
    ),
  ].join("\r\n");
}

export function roundCSV(rows: Round[]) {
  return [
    "round,roll,outcome,stake,net,balance,drawdown",
    ...rows.map((r) =>
      [
        r.round,
        r.roll,
        r.win ? "win" : "loss",
        r.stake,
        r.net,
        r.balance,
        r.drawdown,
      ].join(","),
    ),
  ].join("\r\n");
}

/** Equal-width bins, left inclusive. Only the last bin includes its upper endpoint. */
export function histogram(
  trials: Trial[],
  size = Math.ceil(Math.log2(trials.length) + 1),
) {
  if (!trials.length) return [];
  let min = Infinity;
  let max = -Infinity;
  for (const t of trials) {
    min = Math.min(min, t.net);
    max = Math.max(max, t.net);
  }
  if (min === max) return [{ start: min, end: max, count: trials.length }];

  const width = (max - min) / size;
  const bins = Array.from({ length: size }, (_, i) => ({
    start: min + i * width,
    end: i === size - 1 ? max : min + (i + 1) * width,
    count: 0,
  }));
  for (const t of trials) {
    bins[Math.min(size - 1, Math.floor((t.net - min) / width))].count++;
  }
  return bins;
}
