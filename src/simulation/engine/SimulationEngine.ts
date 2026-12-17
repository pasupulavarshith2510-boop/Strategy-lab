import { freeze } from "@/lib/freeze";
import {
  configSchema,
  type SimulationConfig,
} from "@/features/simulator/types";
import { dice } from "../dice/DiceRng";
import { RollEvaluator } from "../dice/RollEvaluator";
import { PayoutCalculator, winningTicks } from "../dice/PayoutCalculator";
import { createModel } from "../strategies/StrategyFactory";
import { compileGraph } from "../graph";
import { version, type Reason, type Result } from "../types/simulation";

const scale = 10000;
const ticks = (units: number) => Math.round(units * scale);
const ceiling = 1e15;

// Synchronous kernel for a dedicated worker. No DOM or ambient random draws in a seeded run.
export class SimulationEngine {
  static run(
    input: SimulationConfig,
    progress?: (fraction: number) => void,
  ): Result {
    const config = configSchema.parse(input);
    if (!config.seed) config.seed = crypto.randomUUID();
    freeze(config);
    const {
      base,
      edge,
      chance,
      side,
      model,
      params,
      bankroll,
      trials,
      rounds,
      limit,
    } = config;
    const result: Result = {
      version,
      config,
      trials: [],
      history: [],
      streaks: { win: {}, loss: {} },
    };
    const gross = PayoutCalculator.getMultiplier(chance, edge);
    const denominator = Math.round(chance * 100);
    const numerator = 10000 - Math.round(edge * 100) - denominator;
    const initial = ticks(bankroll),
      floor = ticks(config.floor),
      cap = ticks(config.cap),
      target = ticks(config.target),
      loss = ticks(config.loss);
    const maximum = Math.min(limit || rounds, rounds);
    const stride = Math.ceil(maximum / 2000);
    const graphFactory = config.graph
      ? compileGraph(config.graph, base, gross)
      : null;
    for (let index = 0; index < trials; index++) {
      const roll = dice(config.seed, index);
      const next =
        model === "custom"
          ? graphFactory!()
          : createModel(model, params, base, gross);
      let balance = initial,
        peak = initial,
        minimum = initial,
        drawdown = 0,
        wagered = 0,
        wins = 0,
        n = 0;
      let reason: Reason = maximum < rounds ? "limit" : "rounds";
      let previous: boolean | null = null,
        length = 0;
      function finishStreak() {
        if (!length) return;
        const counts = previous ? result.streaks.win : result.streaks.loss;
        const key = Math.min(length, 100);
        counts[key] = (counts[key] ?? 0) + 1;
        length = 0;
      }
      let lastRoll = 0,
        lastStake = 0,
        lastNet = 0;
      const record = () =>
        result.history.push({
          round: n,
          win: previous!,
          roll: lastRoll,
          stake: lastStake / scale,
          net: lastNet / scale,
          balance: balance / scale,
          drawdown: (peak - balance) / scale,
        });
      while (n < maximum) {
        if (balance <= floor && floor > 0) {
          reason = "floor";
          break;
        }
        if (!balance) {
          reason = "funds";
          break;
        }
        const requested = next(balance / scale, previous);
        if (requested === "precision") {
          reason = "precision";
          break;
        }
        if (requested === null) {
          reason = "graph";
          break;
        }
        if (requested === 0) {
          reason = "kelly";
          break;
        }
        const stake = ticks(requested);
        if (!Number.isSafeInteger(stake) || stake < 1) {
          reason = "precision";
          break;
        }
        if (cap && stake > cap) {
          reason = "cap";
          break;
        }
        if (stake > balance) {
          reason = "funds";
          break;
        }
        const gain = winningTicks(stake, numerator, denominator);
        // Check both possible settlements before drawing to avoid conditioning on the result.
        if (balance + gain > ceiling || wagered + stake > ceiling) {
          reason = "precision";
          break;
        }
        lastRoll = roll();
        const win = RollEvaluator.isWin(lastRoll, chance, side);
        if (win !== previous) finishStreak();
        previous = win;
        length++;
        lastStake = stake;
        lastNet = win ? gain : -stake;
        balance += lastNet;
        wagered += stake;
        n++;
        if (win) wins++;
        peak = Math.max(balance, peak);
        minimum = Math.min(balance, minimum);
        drawdown = Math.max(drawdown, peak - balance);
        if (!index && n % stride === 0) record();
        if (n % 16384 === 0) progress?.((index + n / maximum) / trials);
        if (target && balance - initial >= target) {
          reason = "target";
          break;
        }
        if (loss && initial - balance >= loss) {
          reason = "loss";
          break;
        }
        if (floor && balance <= floor) {
          reason = "floor";
          break;
        }
        if (!balance) {
          reason = "funds";
          break;
        }
      }
      if (!index && n % stride !== 0) record();
      finishStreak();
      result.trials.push({
        rounds: n,
        wins,
        losses: n - wins,
        net: (balance - initial) / scale,
        balance: balance / scale,
        wagered: wagered / scale,
        drawdown: drawdown / scale,
        minimum: minimum / scale,
        reason,
      });
      progress?.((index + 1) / trials);
    }
    return result;
  }
}
