import { mcDonaldsFoodById } from "./restaurant-food";

export type FoodItem = {
  id: string;
  name: string;
  brand: string;
  image: string | null;
  icon: string;
  basis: string;
  calories: number;
  protein: number | null;
  source: "Open Food Facts" | "USDA FoodData Central" | "McDonald’s U.S. nutrition" | "Your log";
  sourceUrl: string | null;
};

const asText = (v: unknown, limit: number) => typeof v === "string" ? v.trim().slice(0, limit) : "";
const asNumber = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 10000 ? n : null;
};
const round = (n: number) => Math.round(n * 10) / 10;
export function safeFoodImage(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && (u.hostname === "images.openfoodfacts.org" || u.hostname === "images.openfoodfacts.net") ? u.toString() : null;
  } catch { return null; }
}

/** Nutrients are associated with a clearly named serving; missing protein stays unknown. */
export function normalizeOFFProduct(input: unknown): FoodItem | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const p = input as Record<string, unknown>;
  const name = asText(p.product_name, 80);
  const code = asText(p.code, 30);
  if (!name || !/^\d{5,30}$/.test(code)) return null;
  const n = p.nutriments && typeof p.nutriments === "object" ? p.nutriments as Record<string, unknown> : {};
  const label = asText(p.serving_size, 45);
  const quantity = asNumber(p.serving_quantity);
  const perServing = asNumber(n["energy-kcal_serving"]);
  const per100 = asNumber(n["energy-kcal_100g"]);
  const proteinServing = asNumber(n.proteins_serving);
  const protein100 = asNumber(n.proteins_100g);
  let basis: string, calories: number, protein: number | null;
  if (label && perServing !== null) {
    basis = label; calories = perServing; protein = proteinServing;
  } else if (per100 !== null && label && quantity !== null && quantity > 0 && asText(p.serving_quantity_unit, 8).toLowerCase() === "g") {
    basis = label; calories = per100 * quantity / 100; protein = protein100 === null ? null : protein100 * quantity / 100;
  } else if (per100 !== null) {
    basis = "100 g"; calories = per100; protein = protein100;
  } else return null;
  return { id: "off:" + code, name, brand: asText(p.brands, 70), image: safeFoodImage(p.image_front_small_url), icon: "🍽️", basis,
    calories: round(calories), protein: protein === null ? null : round(protein), source: "Open Food Facts", sourceUrl: "https://world.openfoodfacts.org/product/" + code };
}
export function scaleFood(food: FoodItem, servings: number) {
  return { calories: Math.round(food.calories * servings), protein: food.protein === null ? null : round(food.protein * servings) };
}
const common = (id: string, name: string, icon: string, calories: number, protein: number): FoodItem => ({
  id: "usda:" + id, name, icon, brand: "USDA standard food", basis: "100 g", image: null,
  calories, protein, source: "USDA FoodData Central", sourceUrl: "https://fdc.nal.usda.gov/food-details/" + id + "/nutrients",
});
export const COMMON_FOODS: FoodItem[] = [
  common("173944", "Banana, raw", "🍌", 89, 1.09),
  common("171477", "Chicken breast, roasted", "🍗", 165, 31),
  common("168878", "White rice, cooked", "🍚", 130, 2.69),
  common("172470", "Peanut butter, smooth", "🥜", 598, 22.2),
  common("171265", "Whole milk", "🥛", 61, 3.15),
  common("174924", "White bread", "🍞", 266, 8.85),
  common("173905", "Oatmeal, cooked with water", "🥣", 71, 2.54),
];

/** Accept a previously saved product snapshot, without trusting remote image or link URLs. */
export function savedFood(input: unknown): FoodItem | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const p = input as Record<string, unknown>;
  const name = asText(p.name, 80), id = asText(p.id, 60), basis = asText(p.basis, 45);
  const calories = asNumber(p.calories), protein = asNumber(p.protein);
  if (!name || !id || !basis || calories === null) return null;
  const menu = mcDonaldsFoodById(id);
  if (menu) return { ...menu, calories, protein };
  let source: FoodItem["source"], sourceUrl: string | null = null;
  if (/^off:\d{5,30}$/.test(id)) { source = "Open Food Facts"; sourceUrl = "https://world.openfoodfacts.org/product/" + id.slice(4); }
  else if (/^usda:\d{1,15}$/.test(id)) { source = "USDA FoodData Central"; sourceUrl = "https://fdc.nal.usda.gov/food-details/" + id.slice(5) + "/nutrients"; }
  else if (/^log:[a-zA-Z0-9-]{1,50}$/.test(id)) source = "Your log";
  else return null;
  return { id, name, brand: asText(p.brand, 70), image: safeFoodImage(p.image), icon: asText(p.icon, 8) || "🍽️", basis, calories, protein, source, sourceUrl };
}
