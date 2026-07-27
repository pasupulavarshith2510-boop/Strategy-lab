import type { SimulationConfig } from "@/features/simulator/types";

import { DiceRng } from "../dice/DiceRng";
import { RollEvaluator } from "../dice/RollEvaluator";
import { PayoutCalculator } from "../dice/PayoutCalculator";

import { FlatBettingStrategy } from "../strategies/FlatBettingStrategy";
import { Statistics } from "../statistics/Statistics";

import type {
    BetResult,
    SimulationResult,
    StopReason,
} from "../types/simulation";

export class SimulationEngine {
    static run(config: SimulationConfig): SimulationResult {
        let balance = config.bet.startingBankroll;

        const statistics = Statistics.create(balance);

        const history: BetResult[] = [];

        let stopReason: StopReason = "MAX_BETS";

        for (let betNumber = 1; betNumber <= config.autoBet.numberOfBets; betNumber++) {
            const betAmount = FlatBettingStrategy.getBetAmount(config);

            const balanceBefore = balance;

            const roll = DiceRng.roll();

            const isWin = RollEvaluator.isWin(
                roll,
                config.bet.winChance,
                config.bet.rollCondition
            );

            const multiplier = PayoutCalculator.getMultiplier(
                config.bet.winChance
            );

            const profit = isWin
                ? betAmount * (multiplier - 1)
                : -betAmount;

            balance += profit;

            const bet: BetResult = {
                betNumber,
                betAmount,

                balanceBefore,
                balanceAfter: balance,

                diceRoll: roll,

                isWin,

                payoutMultiplier: multiplier,

                profit,
            };

            history.push(bet);

            Statistics.update(statistics, bet);
            if (
                balance - config.bet.startingBankroll >=
                config.stopConditions.targetProfit
            ) {
                stopReason = "TARGET_PROFIT";
                break;
            }

            if (
                config.bet.startingBankroll - balance >=
                config.stopConditions.stopLoss
            ) {
                stopReason = "STOP_LOSS";
                break;
            }

            if (
                balance <=
                config.stopConditions.minimumBankroll
            ) {
                stopReason = "MINIMUM_BANKROLL";
                break;
            }

            if (
                betAmount >=
                config.stopConditions.maximumBetSize
            ) {
                stopReason = "MAXIMUM_BET_SIZE";
                break;
            }

            // Stop conditions come next...
        }

        return Statistics.buildResult(
            config,
            statistics,
            balance,
            stopReason,
            history
        );
    }
}