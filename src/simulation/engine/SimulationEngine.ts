import type { SimulationConfig } from "@/features/simulator/types";

import { DiceRng } from "../dice/DiceRng";
import { RollEvaluator } from "../dice/RollEvaluator";
import { PayoutCalculator } from "../dice/PayoutCalculator";

import { StrategyFactory } from "../strategies/StrategyFactory";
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
    const strategy = StrategyFactory.create(config);

    strategy.initialize(config);

    let stopReason: StopReason = "MAX_BETS";

    const maxBets = config.autoBet.infiniteMode
      ? Number.MAX_SAFE_INTEGER
      : config.autoBet.numberOfBets;

    for (let betNumber = 1; betNumber <= maxBets; betNumber++) {
      const betAmount = strategy.getCurrentBet();

      // Stop before placing an oversized bet
      if (
        config.stopConditions.maximumBetSize > 0 &&
        betAmount > config.stopConditions.maximumBetSize
      ) {
        stopReason = "MAXIMUM_BET_SIZE";
        break;
      }

      const balanceBefore = balance;

      const roll = DiceRng.roll();

      const isWin = RollEvaluator.isWin(
        roll,
        config.bet.winChance,
        config.bet.rollCondition,
      );

      const multiplier = PayoutCalculator.getMultiplier(config.bet.winChance);

      const profit = isWin ? betAmount * (multiplier - 1) : -betAmount;

      balance += profit;

      const currentProfit = balance - config.bet.startingBankroll;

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
      strategy.onResult(isWin);

      // Target Profit
      if (
        config.stopConditions.targetProfit > 0 &&
        currentProfit >= config.stopConditions.targetProfit
      ) {
        stopReason = "TARGET_PROFIT";
        break;
      }

      // Stop Loss
      if (
        config.stopConditions.stopLoss > 0 &&
        -currentProfit >= config.stopConditions.stopLoss
      ) {
        stopReason = "STOP_LOSS";
        break;
      }

      // Minimum Bankroll
      if (
        config.stopConditions.minimumBankroll > 0 &&
        balance <= config.stopConditions.minimumBankroll
      ) {
        stopReason = "MINIMUM_BANKROLL";
        break;
      }
    }

    return Statistics.buildResult(
      config,
      statistics,
      balance,
      stopReason,
      history,
    );
  }
}
