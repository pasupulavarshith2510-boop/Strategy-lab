export type RollCondition = "over" | "under";

export type StrategyType =
  "flat" | "martingale" | "fibonacci" | "dAlembert" | "kelly";

export interface BetConfig {
  baseBet: number;
  startingBankroll: number;
  winChance: number;
  rollCondition: RollCondition;
  numberOfSimulations: number;
  seed: string;
}

export interface StrategyConfig {
  type: StrategyType;
  martingaleMultiplier: number;
  fibonacciResetOnWin: boolean;
  dAlembertIncreaseAmount: number;
  dAlembertDecreaseAmount: number;
  kellyEstimatedEdge: number;
  kellyFraction: number;
}

export interface AutoBetConfig {
  numberOfBets: number;
  infiniteMode: boolean;
  delay: number;
  autoStart: boolean;
}

export interface StopConditions {
  targetProfit: number;
  stopLoss: number;
  maximumBets: number;
  maximumBetSize: number;
  minimumBankroll: number;
}

export interface SimulationConfig {
  bet: BetConfig;
  strategy: StrategyConfig;
  autoBet: AutoBetConfig;
  stopConditions: StopConditions;
}
