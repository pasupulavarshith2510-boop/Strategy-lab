import type { SimulationConfig } from "@/features/simulator/types";

/**
 * Flat Betting Strategy
 *
 * Always returns the configured base bet.
 * No progression or recovery logic is applied.
 */
export class FlatBettingStrategy {
    static getBetAmount(config: SimulationConfig): number {
        return config.bet.baseBet;
    }
}