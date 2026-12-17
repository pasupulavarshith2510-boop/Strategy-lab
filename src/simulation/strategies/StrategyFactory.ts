import type { Model, Params } from "../models";
type Strategy = (balance: number, previous: boolean | null) => number;
type Factory = (params: Params, base: number, multiplier: number) => Strategy;
// Each invocation owns one trial's progression. Round the stake before compounding.
const registry: Record<Model, Factory> = {
  flat: (_, base) => () => base,
  martingale: ({ factor }, base) => {
    let stake = base;
    return (_, previous) =>
      (stake =
        previous === false ? Math.round(stake * factor * 10000) / 10000 : base);
  },
  fibonacci: ({ reset }, base) => {
    const sequence = [1, 1];
    let i = 0;
    return (_, previous) => {
      if (previous === false) i++;
      if (previous) i = reset ? 0 : Math.max(0, i - 2);
      if (i === sequence.length)
        sequence.push(sequence[i - 1] + sequence[i - 2]);
      return base * sequence[i];
    };
  },
  dAlembert: ({ increase, decrease }, base) => {
    let stake = base;
    return (_, previous) =>
      (stake =
        previous === null
          ? base
          : Math.max(
              base,
              Math.round((stake + (previous ? -decrease : increase)) * 10000) /
                10000,
            ));
  },
  kelly: ({ estimate, fraction }, _, gross) => {
    const advantage = (gross * estimate) / 100 - 1;
    const weight =
      advantage <= Number.EPSILON ? 0 : (fraction * advantage) / (gross - 1);
    return (balance) => balance * Math.min(1, weight);
  },
};
export function createModel(
  type: Model,
  params: Params,
  base: number,
  multiplier: number,
) {
  return registry[type](params, base, multiplier);
}
