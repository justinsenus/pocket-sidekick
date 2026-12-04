"use client";
import { useMemo, useState, type FormEvent, type SyntheticEvent } from "react";
import { ArrowLeft, ChevronRight, Minus, Plus, Search, Utensils } from "lucide-react";
import { COMMON_FOODS, savedFood, scaleFood, type FoodItem } from "../lib/food";
import type { Entry } from "../lib/pocket";
import { BAD_BRGR_ITEMS, BAD_BRGR_SECTIONS, MCD_DRINKS, MCD_FRIES, RESTAURANTS, bigMacMeal, matchRestaurantFood, restaurantFoods, type BadBrgrItem } from "../lib/restaurant-food";
import { LOG_TITLES, type NutritionKind } from "../lib/pocket-log";

function Thumb({ food }: { food: FoodItem }) {
  const [broken, setBroken] = useState(false);
  const fail = (_event: SyntheticEvent<HTMLImageElement>) => setBroken(true);
  return <span className="food-thumb" aria-hidden="true">{food.image && !broken ? <img src={food.image} alt="" loading="lazy" onError={fail} /> : <span>{food.icon}</span>}</span>;
}
function FoodCard({ food, choose }: { food: FoodItem; choose: (food: FoodItem) => void }) {
  return <button className="food-card" type="button" onClick={() => choose(food)}>
    <Thumb food={food} /><span className="food-card-copy"><strong>{food.name}</strong><small>{food.brand || food.source} · {food.basis}</small><b>{Math.round(food.calories)} cal{food.protein !== null ? " · " + food.protein + "g protein" : ""}</b></span><ChevronRight size={19} />
  </button>;
}
function recentFoods(entries: Entry[], kind: NutritionKind): FoodItem[] {
  const result: FoodItem[] = [], seen = new Set<string>();
  for (const entry of entries) {
    if (entry.kind !== kind) continue;
    let item = savedFood(entry.payload.product);
    if (!item && typeof entry.payload.name === "string" && typeof entry.payload.calories === "number") {
      item = savedFood({ id: "log:" + entry.id, name: entry.payload.name, brand: "Added before", icon: "🍽️",
        basis: typeof entry.payload.quantity === "string" && entry.payload.quantity ? entry.payload.quantity : "last logged amount",
        calories: entry.payload.calories, protein: entry.payload.protein });
    }
    if (item) {
      const key = item.id.startsWith("log:") ? item.name.toLowerCase() : item.id;
      if (!seen.has(key)) { seen.add(key); result.push(item); }
    }
    if (result.length === 5) break;
  }
  return result;
}
export function FoodPicker({ entries, today, busy, kind, onManual, onAdd }: {
  entries: Entry[]; today: string; busy: boolean; kind: NutritionKind; onManual: (item?: BadBrgrItem) => void;
  onAdd: (food: FoodItem, servings: number, day: string) => void | Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodItem[] | null>(null);
  const [searchError, setSearchError] = useState("");
  const [food, setFood] = useState<FoodItem | null>(null);
  const [restaurant, setRestaurant] = useState<keyof typeof RESTAURANTS | null>(null);
  const [menuMatches, setMenuMatches] = useState<ReturnType<typeof matchRestaurantFood> | null>(null);
  const [buildingMeal, setBuildingMeal] = useState(false);
  const [fries, setFries] = useState<keyof typeof MCD_FRIES>("medium");
  const [drink, setDrink] = useState<keyof typeof MCD_DRINKS>("medium");
  const selected = buildingMeal ? bigMacMeal(fries, drink) : food;
  const [amount, setAmount] = useState("1");
  const [day, setDay] = useState(today);
  const recent = useMemo(() => recentFoods(entries, kind), [entries, kind]);
  const drinks = kind === "drink";
  const quick = drinks ? COMMON_FOODS.filter(item => item.name === "Whole milk") : COMMON_FOODS.filter(item => item.name !== "Whole milk");
  const itemLabel = drinks ? "drink" : "food";
  const choose = (food: FoodItem) => { setFood(food); setAmount(food.basis === "100 g" ? "100" : "1"); };
  const browse = (next: keyof typeof RESTAURANTS) => {
    setRestaurant(current => current === next ? null : next);
    setMenuMatches(null);
    setResults(null);
    setSearchError("");
    setQuery("");
  };
  const pickMeal = () => { setFries("medium"); setDrink("medium"); setAmount("1"); setBuildingMeal(true); };
  const menu = restaurant === "mcd" ? { mcd: restaurantFoods(kind), meal: !drinks, badBrgr: [] }
    : restaurant === "badbrgr" ? { mcd: [], meal: false, badBrgr: Object.keys(BAD_BRGR_ITEMS) as BadBrgrItem[] }
    : menuMatches;
  const search = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    if (term.length < 2) { setSearchError("Type at least 2 letters to search."); return; }
    setSearchError("");
    setRestaurant(null);
    const menuResults = matchRestaurantFood(term, kind);
    if (menuResults.mcd.length || menuResults.meal || menuResults.badBrgr.length) {
      setMenuMatches(menuResults);
      setResults(null);
      return;
    }
    setMenuMatches(null);
    const key = term.toLowerCase();
    setResults([...recent, ...quick].filter(item => item.name.toLowerCase().includes(key))
      .filter((item, index, items) => items.findIndex(other => other.id === item.id) === index));
  };
  const numericAmount = Number(amount);
  const isGrams = selected?.basis === "100 g";
  const servings = isGrams ? numericAmount / 100 : numericAmount;
  const valid = Number.isFinite(servings) && servings > 0 && servings <= 20;
  const nutrients = selected && valid ? scaleFood(selected, servings) : null;
  const nudge = (increment: number) => setAmount(String(Math.max(isGrams ? 1 : 0.25, Math.min(isGrams ? 2000 : 20, Math.round(((Number(amount) || 0) + increment) * 100) / 100))));
  if (selected) return <div className="food-detail">
    <button className="back-link" type="button" onClick={() => { setFood(null); setBuildingMeal(false); }}><ArrowLeft size={17} /> BACK TO {drinks ? "DRINKS" : "FOODS"}</button>
    <div className="selected-food"><Thumb food={selected} /><div><span className="food-caption">YOUR PICK</span><h3>{buildingMeal ? "Big Mac Meal" : selected.name}</h3><p>{selected.brand || selected.source}</p></div></div>
    {buildingMeal && <div className="two-fields food-meal-options">
      <label className="field"><span>Fries</span><select value={fries} onChange={e => setFries(e.target.value as keyof typeof MCD_FRIES)}>
        {Object.entries(MCD_FRIES).map(([size, item]) => <option key={size} value={size}>{item ? item.name : "No fries"}</option>)}
      </select></label>
      <label className="field"><span>Drink</span><select value={drink} onChange={e => setDrink(e.target.value as keyof typeof MCD_DRINKS)}>
        {Object.entries(MCD_DRINKS).map(([size, item]) => <option key={size} value={size}>{item ? item.name : "No drink"}</option>)}
      </select></label>
    </div>}
    <p className="serving-note">Nutrition is based on <strong>{selected.basis}</strong>{isGrams ? ". Change the grams below." : ". Choose how many servings you had."}</p>
    <div className="amount-heading"><span>{isGrams ? "HOW MANY GRAMS?" : "HOW MANY SERVINGS?"}</span><small>1 serving = {selected.basis}</small></div>
    <div className="amount-stepper"><button type="button" aria-label="Decrease amount" onClick={() => nudge(isGrams ? -25 : -0.5)}><Minus /></button><input aria-label={isGrams ? "Amount in grams" : "Number of servings"} type="number" min={isGrams ? "1" : "0.01"} max={isGrams ? "2000" : "20"} step={isGrams ? "1" : "0.25"} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /><b>{isGrams ? "g" : "servings"}</b><button type="button" aria-label="Increase amount" onClick={() => nudge(isGrams ? 25 : 0.5)}><Plus /></button></div>
    <div className="nutrition-preview"><div><small>CALORIES</small><strong>{nutrients ? nutrients.calories : "—"}</strong></div><div><small>PROTEIN</small><strong>{nutrients && nutrients.protein !== null ? nutrients.protein + " g" : "—"}</strong></div></div>
    {selected.protein === null && <p className="food-footnote">Protein isn’t listed for this item.</p>}
    <label className="field"><span>Date</span><input type="date" required max={today} value={day} onChange={e => setDay(e.target.value)} /></label>
    <button className="primary-button submit-button" disabled={busy || !valid || !day || day > today || (nutrients?.calories ?? 0) > 10000 || (nutrients?.protein ?? 0) > 1000} type="button" onClick={() => void onAdd(selected, servings, day)}>
      {busy ? "Saving…" : LOG_TITLES[kind]}
    </button>
    <p className="food-footnote">From {selected.sourceUrl ? <a href={selected.sourceUrl} target="_blank" rel="noreferrer">{selected.source}</a> : selected.source}. Values can vary; check the package or serving.</p>
  </div>;
  return <div className="food-picker">
    <form className="food-search" onSubmit={search}><label className="sr-only" htmlFor="food-search">Search {itemLabel}s</label><Search size={20} /><input id="food-search" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} placeholder={`Search restaurants, quick ${itemLabel}s or recent entries`} autoComplete="off" /><button type="submit">SEARCH</button></form>
    {searchError && <div className="form-error food-search-error" role="alert">{searchError}</div>}
    <div className="food-restaurant-bar" role="group" aria-label="Restaurants">
      <Utensils size={16} aria-hidden="true" />
      {Object.entries(RESTAURANTS).filter(([key]) => !drinks || key !== "badbrgr").map(([key, info]) =>
        <button key={key} type="button" aria-pressed={restaurant === key}
          onClick={() => browse(key as keyof typeof RESTAURANTS)}>{info.label}</button>)}
    </div>
    {menu ? <div className="food-menu-groups">
      {(menu.mcd.length > 0 || menu.meal) && <section className="food-group" aria-label="McDonald’s menu">
        <div className="food-group-head"><h3>McDonald’s</h3><a href={RESTAURANTS.mcd.url} target="_blank" rel="noreferrer">U.S. nutrition</a></div>
        <div className="food-list">
          {menu.meal && <button className="food-card" type="button" onClick={pickMeal}>
            <span className="food-thumb" aria-hidden="true">🍔</span><span className="food-card-copy"><strong>Build a Big Mac Meal</strong>
              <small>Pick your fries and drink</small><b>{bigMacMeal("medium", "medium").calories.toLocaleString("en-US")} cal with medium fries and Coke</b></span><ChevronRight size={19} />
          </button>}
          {menu.mcd.map(item => <FoodCard key={item.id} food={item} choose={choose} />)}
        </div>
      </section>}
      {menu.badBrgr.length > 0 && <section className="food-group" aria-label="BAD BRGR menu">
        <div className="food-group-head"><h3>BAD BRGR · Manchester</h3><a href={RESTAURANTS.badbrgr.url} target="_blank" rel="noreferrer">Elm Street menu</a></div>
        {BAD_BRGR_SECTIONS.map(section => {
          const items = menu.badBrgr.filter(id => BAD_BRGR_ITEMS[id].section === section);
          if (!items.length) return null;
          const icon = section === "Fries & tots" ? "🍟" : section === "Desserts" ? "🍪" : "🍔";
          return <section className="food-menu-section" key={section} aria-label={section}>
            <h4>{section}</h4>
            <div className="food-list">{items.map(id => {
              const item = BAD_BRGR_ITEMS[id];
              return <button key={id} className="food-card" type="button" onClick={() => onManual(id)}>
                <span className="food-thumb" aria-hidden="true">{icon}</span>
                <span className="food-card-copy"><strong>{item.name}</strong>{item.description && <small>{item.description}</small>}<b>Enter calories if known</b></span>
                <ChevronRight size={19} />
              </button>;
            })}</div>
          </section>;
        })}
      </section>}
    </div> : results !== null ? <section className="food-group"><div className="food-group-head"><h3>SEARCH RESULTS</h3><button type="button" onClick={() => { setResults(null); setSearchError(""); }}>CLEAR</button></div>
      {results.length ? <div className="food-list">{results.map((item) => <FoodCard key={item.id} food={item} choose={choose} />)}</div> : <p className="food-empty">No matching {itemLabel}s. Try a different name or enter one manually.</p>}
    </section> : <>
      {recent.length > 0 && <section className="food-group"><div className="food-group-head"><h3>Recent {itemLabel}s</h3></div><div className="food-list">{recent.map((item) => <FoodCard key={item.id} food={item} choose={choose} />)}</div></section>}
      <section className="food-group"><div className="food-group-head"><h3>Quick {itemLabel}s</h3></div><div className="quick-food-grid">{quick.map((item) => <button key={item.id} type="button" onClick={() => choose(item)}><Thumb food={item} /><strong>{item.name.split(",")[0]}</strong><small>{Math.round(item.calories)} cal / 100g</small></button>)}</div></section>
    </>}
    <button className="outline-button full manual-button" type="button" onClick={() => onManual()}>Enter {itemLabel} manually</button>
    <p className="food-footnote">Quick foods use USDA FoodData Central.</p>
  </div>;
}
