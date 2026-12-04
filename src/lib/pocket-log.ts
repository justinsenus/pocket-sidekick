import { scaleFood, type FoodItem } from "./food";

export const LOG_TITLES = {
  food: "Log food", drink: "Log drink", sleep: "Log sleep", workout: "Log movement", weight: "Log weight",
} as const;
export type LogKind = keyof typeof LOG_TITLES;
export type NutritionKind = Extract<LogKind, "food" | "drink">;
export type LogDraft = { day: string; kind: LogKind; payload: Record<string, unknown> };

export function isLogKind(kind: string): kind is LogKind { return Object.hasOwn(LOG_TITLES, kind); }
export function isNutritionKind(kind: string): kind is NutritionKind { return kind === "food" || kind === "drink"; }
export const logNumber = (value: unknown) => Number(value) || 0;
export const logAmount = (value: number) => String(Math.round(value * 10) / 10);

export function pickedNutrition(food: FoodItem, servings: number, day: string, kind: NutritionKind): LogDraft {
  const nutrients = scaleFood(food, servings);
  const quantity = food.basis === "100 g" ? logAmount(servings * 100) + " g" :
    logAmount(servings) + (servings === 1 ? " serving" : " servings") + " (" + food.basis + ")";
  return { day, kind, payload: { name: food.name, quantity, ...nutrients, isWater: false, product: food } };
}
