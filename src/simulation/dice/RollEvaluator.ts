import type { RollCondition } from "@/features/simulator/types";

/**
 * Evaluates whether a dice roll is a win based on the
 * selected roll condition and win chance.
 */
export class RollEvaluator {
    static isWin(
        roll: number,
        winChance: number,
        rollCondition: RollCondition
    ): boolean {
        switch (rollCondition) {
            case "under":
                return roll < winChance;

            case "over":
                return roll > winChance;

            default:
                return false;
        }
    }
}