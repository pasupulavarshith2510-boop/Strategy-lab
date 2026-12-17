export class RollEvaluator {
  static isWin(roll: number, chance: number, side: "over" | "under") {
    return side === "under"
      ? roll < chance
      : Math.round(roll * 100) >= 10000 - Math.round(chance * 100);
  }
}
