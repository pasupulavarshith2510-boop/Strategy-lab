export class DiceRng {
  static roll(): number {
    return Number((Math.random() * 99.99).toFixed(2));
  }
}
