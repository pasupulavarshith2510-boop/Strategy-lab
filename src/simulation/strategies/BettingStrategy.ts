import type { SimulationConfig } from "@/features/simulator/types";

export interface BettingStrategy {
  /**
   * Reset the strategy to its initial state.
   */
  initialize(config: SimulationConfig): void;

  /**
   * Update the strategy after a completed bet.
   */
  onResult(isWin: boolean): void;

  /**
   * Get the amount to wager on the next bet.
   */
  getCurrentBet(): number;
}
