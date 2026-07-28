import type { SimulationConfig } from "@/features/simulator/types";
import type { BettingStrategy } from "./BettingStrategy";
import { FlatBettingStrategy } from "./FlatBettingStrategy";
import { MartingaleStrategy } from "./MartingaleStrategy";

export class StrategyFactory {
  static create(config: SimulationConfig): BettingStrategy {
    switch (config.strategy.type) {
      case "flat":
        return new FlatBettingStrategy();

      case "martingale":
        return new MartingaleStrategy();

      default:
        throw new Error(`Unsupported strategy: ${config.strategy.type}`);
    }
  }
}
