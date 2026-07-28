import type { SimulationConfig } from "@/features/simulator/types";
import type { BettingStrategy } from "./BettingStrategy";

/**
 * Martingale Betting Strategy
 *
 * Win  -> Reset to base bet
 * Lose -> Multiply current bet
 */
export class MartingaleStrategy implements BettingStrategy {
  private baseBet = 0;
  private currentBet = 0;
  private multiplier = 2;

  initialize(config: SimulationConfig): void {
    this.baseBet = config.bet.baseBet;
    this.currentBet = config.bet.baseBet;
    this.multiplier = config.strategy.martingaleMultiplier;
  }

  onResult(isWin: boolean): void {
    if (isWin) {
      this.currentBet = this.baseBet;
    } else {
      this.currentBet *= this.multiplier;
    }
  }

  getCurrentBet(): number {
    return this.currentBet;
  }
}
