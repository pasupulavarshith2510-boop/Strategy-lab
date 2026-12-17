import { z } from "zod";
export const models = {
  flat: "Flat Betting",
  martingale: "Martingale",
  fibonacci: "Fibonacci",
  dAlembert: "D’Alembert",
  kelly: "Kelly",
} as const;
export type Model = keyof typeof models;
export const amount = z.number().min(0).max(1e8).multipleOf(0.0001);
export const percent = z.number().min(0).max(100).multipleOf(0.01);
export const paramsSchema = z.strictObject({
  factor: z.number().gt(1).max(100),
  reset: z.boolean(),
  increase: amount.positive(),
  decrease: amount.positive(),
  estimate: percent,
  fraction: z.number().positive().max(1),
});
export type Params = z.infer<typeof paramsSchema>;
export const defaultParams: Params = {
  factor: 2,
  reset: true,
  increase: 1,
  decrease: 1,
  estimate: 52,
  fraction: 0.5,
};
