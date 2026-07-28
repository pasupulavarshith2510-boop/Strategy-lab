import type { SimulationConfig } from "@/features/simulator/types";
import type { BettingStrategy } from "./BettingStrategy";

export class FlatBettingStrategy implements BettingStrategy {
  private baseBet = 0;

  initialize(config: SimulationConfig): void {
    this.baseBet = config.bet.baseBet;
  }

  onResult(_: boolean): void {
    // Flat betting never changes its wager.
  }

  getCurrentBet(): number {
    return this.baseBet;
  }
}
