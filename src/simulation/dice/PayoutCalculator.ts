/**
 * Calculates the payout multiplier for a given win chance.
 *
 * Formula:
 * multiplier = (100 - houseEdge) / winChance
 */
export class PayoutCalculator {
    private static readonly HOUSE_EDGE = 0;

    static getMultiplier(winChance: number): number {
        if (winChance <= 0 || winChance >= 100) {
            throw new Error("Win chance must be between 0 and 100.");
        }

        const multiplier =
            (100 - this.HOUSE_EDGE) / winChance;

        return Number(multiplier.toFixed(4));
    }
}ok 