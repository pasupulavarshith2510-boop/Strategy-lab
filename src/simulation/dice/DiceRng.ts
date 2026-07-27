/**
 * Generates a random dice roll between 0.00 and 99.99.
 */
export class DiceRng {
    static roll(): number {
        console.log(DiceRng.roll());
console.log(DiceRng.roll());
console.log(DiceRng.roll());
        return Number((Math.random() * 99.99).toFixed(2));
    }
}