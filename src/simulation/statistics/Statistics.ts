import type {
    BetResult,
    SimulationResult,
    SimulationStatistics,
    StopReason,
} from "../types/simulation";

import type { SimulationConfig } from "@/features/simulator/types";

/**
 * Creates the initial statistics object.
 */
export class Statistics {
    static create(initialBalance: number): SimulationStatistics {
        return {
            wins: 0,
            losses: 0,
            totalBets: 0,
            totalWagered: 0,
            maximumBalance: initialBalance,
            minimumBalance: initialBalance,
        };
    }

    /**
     * Updates statistics after each bet.
     */
    static update(
        statistics: SimulationStatistics,
        bet: BetResult
    ): void {
        statistics.totalBets++;
        statistics.totalWagered += bet.betAmount;

        if (bet.isWin) {
            statistics.wins++;
        } else {
            statistics.losses++;
        }

        statistics.maximumBalance = Math.max(
            statistics.maximumBalance,
            bet.balanceAfter
        );

        statistics.minimumBalance = Math.min(
            statistics.minimumBalance,
            bet.balanceAfter
        );
    }

    /**
     * Builds the final simulation result.
     */
    static buildResult(
        config: SimulationConfig,
        statistics: SimulationStatistics,
        finalBalance: number,
        stopReason: StopReason,
        history: BetResult[]
    ): SimulationResult {
        const totalProfit =
            finalBalance - config.bet.startingBankroll;

        const winRate =
            statistics.totalBets === 0
                ? 0
                : (statistics.wins / statistics.totalBets) * 100;

        return {
            config,
            finalBalance,
            totalProfit,

            wins: statistics.wins,
            losses: statistics.losses,

            winRate,

            totalBets: statistics.totalBets,
            totalWagered: statistics.totalWagered,

            maximumBalance: statistics.maximumBalance,
            minimumBalance: statistics.minimumBalance,

            stopReason,

            history,
        };
    }
}