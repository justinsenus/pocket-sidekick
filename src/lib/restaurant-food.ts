import type { FoodItem } from "./food";
import type { NutritionKind } from "./pocket-log";

const MCD = "https://www.mcdonalds.com/us/en-us/";
const BAD_BRGR_MENU = "https://order.badbrgr.com/order/bad-brgr-elm-st-1015-elm-street";

function mcdFood(id: string, name: string, basis: string, icon: string, calories: number, protein: number, page: string): FoodItem {
  return { id: "mcd:" + id, name, brand: "McDonald’s", basis, icon, calories, protein,
    image: null, source: "McDonald’s U.S. nutrition", sourceUrl: MCD + page };
}

const BIG_MAC = mcdFood("big-mac", "Big Mac", "1 burger", "🍔", 580, 25, "product/big-mac.html");

export const MCD_FRIES = {
  none: null,
  small: mcdFood("fries-small", "Small fries", "1 small fries", "🍟", 230, 3, "product/small-french-fries.html"),
  medium: mcdFood("fries-medium", "Medium fries", "1 medium fries", "🍟", 320, 5, "product/medium-french-fries.html"),
  large: mcdFood("fries-large", "Large fries", "1 large fries", "🍟", 480, 7, "product/large-french-fries.html"),
} as const;
export const MCD_DRINKS = {
  none: null,
  medium: mcdFood("coke-medium", "Medium Coca-Cola", "1 medium drink", "🥤", 270, 0, "product/coca-cola-medium.html"),
  large: mcdFood("coke-large", "Large Coca-Cola", "1 large drink", "🥤", 380, 0, "product/coca-cola-large.html"),
} as const;

export function bigMacMeal(fries: keyof typeof MCD_FRIES, drink: keyof typeof MCD_DRINKS): FoodItem {
  const sides = [MCD_FRIES[fries], MCD_DRINKS[drink]].filter(item => item !== null);
  const items = [BIG_MAC, ...sides];
  return mcdFood(
    `big-mac-meal:${fries}:${drink}`, items.map(item => item.name).join(" + "),
    "1 meal", "🍔", items.reduce((total, item) => total + item.calories, 0),
    items.reduce((total, item) => total + (item.protein ?? 0), 0),
    "about-our-food/nutrition-calculator.html",
  );
}

const MCD_FOOD = [BIG_MAC, MCD_FRIES.small, MCD_FRIES.medium, MCD_FRIES.large];
const MCD_BEVERAGES = [MCD_DRINKS.medium, MCD_DRINKS.large];

export function mcDonaldsFoodById(id: string): FoodItem | null {
  const single = [...MCD_FOOD, ...MCD_BEVERAGES].find(food => food.id === id);
  if (single) return single;
  const match = /^mcd:big-mac-meal:(none|small|medium|large):(none|medium|large)$/.exec(id);
  return match ? bigMacMeal(match[1] as keyof typeof MCD_FRIES, match[2] as keyof typeof MCD_DRINKS) : null;
}

export const BAD_BRGR_SECTIONS = ["Burgers & specials", "Fries & tots", "Kids", "Desserts"] as const;
type BadBrgrSection = typeof BAD_BRGR_SECTIONS[number];

export const BAD_BRGR_ITEMS = {
  signature: { name: "BAD BRGR", section: "Burgers & specials", description: "Two smash patties with Whiz, bacon, onion, jalapeño and Manky Sauce." },
  buildSingle: { name: "Build-a-Brgr (Single)", section: "Burgers & specials", description: "One patty on a sesame bun with your choice of toppings." },
  buildDouble: { name: "Build-a-Brgr (Double)", section: "Burgers & specials", description: "Two patties on a sesame bun with your choice of toppings." },
  beach: { name: "Beach Brgr", section: "Burgers & specials", description: "Two patties with American cheese, cucumber salad and mayo." },
  black: { name: "Black Brgr", section: "Burgers & specials", description: "Two patties with cheese, black garlic mayo, hot sauce, pickles and onion." },
  sliders: { name: "Sliders", section: "Burgers & specials", description: "Four classic cheeseburger sliders." },
  badSliders: { name: "Bad Sliders", section: "Burgers & specials", description: "Four sliders with bacon, Whiz, jalapeño, onion and Manky Sauce." },
  chopChz: { name: "Chop Chz", section: "Burgers & specials", description: "Chopped beef and Whiz on a sub roll." },
  badBird: { name: "Bad Bird", section: "Burgers & specials", description: "Fried chicken and hot honey sandwich." },
  tenders: { name: "Terrible Tenders", section: "Burgers & specials", description: "Four chicken tenders with fries, pickles and Manky Sauce." },
  badDog: { name: "Bad Dog", section: "Burgers & specials", description: "Beef hot dog with chili, cheese and toppings." },
  salad: { name: "GTFO Salad", section: "Burgers & specials", description: "Iceberg salad with bacon, avocado, cucumber, tomato and onion." },
  fries: { name: "Small fries", section: "Fries & tots", description: "Single portion of shoestring fries." },
  largeFries: { name: "Large fries", section: "Fries & tots", description: "Shareable portion of shoestring fries." },
  smallTots: { name: "Small tots", section: "Fries & tots", description: "Single portion of tater tots." },
  largeTots: { name: "Large tots", section: "Fries & tots", description: "Shareable portion of tater tots." },
  smallSweetFries: { name: "Small sweet fries", section: "Fries & tots", description: "Single portion of sweet fries." },
  largeSweetFries: { name: "Large sweet fries", section: "Fries & tots", description: "Shareable portion of sweet fries." },
  nuggets: { name: "Kids nuggets", section: "Kids", description: "Six chicken nuggets." },
  littleDog: { name: "Bad Little Doggie", section: "Kids", description: "Kids hot dog." },
  kidsBrgr: { name: "Kids Brgr", section: "Kids", description: "Kids burger." },
  applePie: { name: "Apple pie", section: "Desserts", description: "" },
  cherryPie: { name: "Cherry pie", section: "Desserts", description: "" },
  cookie: { name: "Chocolate chip cookie", section: "Desserts", description: "" },
} as const satisfies Record<string, { name: string; section: BadBrgrSection; description: string }>;

export type BadBrgrItem = keyof typeof BAD_BRGR_ITEMS;
export const isBadBrgrItem = (value: unknown): value is BadBrgrItem => typeof value === "string" && Object.hasOwn(BAD_BRGR_ITEMS, value);

export const RESTAURANTS = {
  mcd: { label: "McDonald’s", url: MCD + "about-our-food/nutrition-calculator.html" },
  badbrgr: { label: "BAD BRGR", url: BAD_BRGR_MENU },
} as const;

export function restaurantFoods(kind: NutritionKind) {
  return kind === "food" ? MCD_FOOD : MCD_BEVERAGES;
}

const searchable = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function matchRestaurantFood(query: string, kind: NutritionKind) {
  const key = searchable(query);
  const contains = (label: string) => key.length > 1 && searchable(label).includes(key);
  const mcd = contains("McDonald’s") || key.startsWith("mcdonalds");
  const badBrgr = key.startsWith("badbrgr") || key.startsWith("badburger");
  return {
    mcd: mcd ? restaurantFoods(kind) : restaurantFoods(kind).filter(food => contains(food.name)),
    meal: kind === "food" && (mcd || contains("Big Mac Meal") || key === "combo"),
    badBrgr: kind === "food" ? (Object.keys(BAD_BRGR_ITEMS) as BadBrgrItem[])
      .filter(id => badBrgr || contains(BAD_BRGR_ITEMS[id].name)) : [],
  };
}
