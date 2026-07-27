import type { SimulationConfig } from "@/features/simulator/types";

export type StopReason =
    | "MAX_BETS"
    | "TARGET_PROFIT"
    | "STOP_LOSS"
    | "MAXIMUM_BET_SIZE"
    | "MINIMUM_BANKROLL";

/**
 * Result of a single simulated bet.
 */
export interface BetResult {
    betNumber: number;

    betAmount: number;

    balanceBefore: number;
    balanceAfter: number;

    diceRoll: number;

    isWin: boolean;

    payoutMultiplier: number;

    profit: number;
}

/**
 * Internal statistics collected while the simulation runs.
 */
export interface SimulationStatistics {
    wins: number;
    losses: number;

    totalBets: number;

    totalWagered: number;

    maximumBalance: number;
    minimumBalance: number;
}

/**
 * Final simulation output.
 */
export interface SimulationResult {
    finalBalance: number;

    totalProfit: number;

    wins: number;
    losses: number;

    winRate: number;

    totalBets: number;

    totalWagered: number;

    maximumBalance: number;
    minimumBalance: number;

    stopReason: StopReason;

    history: BetResult[];
}