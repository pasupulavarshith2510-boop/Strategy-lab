import type { SimulationConfig } from "@/features/simulator/types";
import type { BettingStrategy } from "./BettingStrategy";

export class FibonacciStrategy implements BettingStrategy {
  private baseBet = 0;
  private currentBet = 0;
  private sequenceIndex = 0;
  private resetOnWin = true;

  initialize(config: SimulationConfig): void {
    this.baseBet = config.bet.baseBet;
    this.currentBet = this.baseBet;
    this.sequenceIndex = 0;
    this.resetOnWin = config.strategy.fibonacciResetOnWin;
  }

  onResult(isWin: boolean): void {
    if (isWin) {
      if (this.resetOnWin) {
        this.sequenceIndex = 0;
        this.currentBet = this.baseBet;
      }
      return;
    }

    this.sequenceIndex += 1;
    this.currentBet = this.baseBet * this.getFibonacciValue(this.sequenceIndex);
  }

  getCurrentBet(): number {
    return this.currentBet;
  }

  private getFibonacciValue(index: number): number {
    if (index <= 0) {
      return 1;
    }

    let previous = 1;
    let current = 1;

    for (let step = 2; step <= index; step += 1) {
      const next = previous + current;
      previous = current;
      current = next;
    }

    return current;
  }
}
