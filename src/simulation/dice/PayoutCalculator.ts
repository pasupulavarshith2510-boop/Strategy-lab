import { percent } from "../models";
export class PayoutCalculator {
  static getMultiplier(chance: number, edge = 0) {
    const numerator = 10000 - Math.round(percent.parse(edge) * 100);
    const denominator = Math.round(percent.positive().parse(chance) * 100);
    if (numerator <= denominator) throw Error("Gross payout must exceed one");
    return numerator / denominator;
  }
}
// Round winning net to the nearest ledger tick. Large products need exact division.
export function winningTicks(
  stake: number,
  numerator: number,
  denominator: number,
) {
  const product = stake * numerator;
  if (product > Number.MAX_SAFE_INTEGER - 10000)
    return Number(
      (BigInt(stake) * BigInt(numerator) + BigInt(denominator >> 1)) /
        BigInt(denominator),
    );
  return Math.floor((product + (denominator >> 1)) / denominator);
}
