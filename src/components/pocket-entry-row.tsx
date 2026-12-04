import { Trash2 } from "lucide-react";
import { savedFood } from "../lib/food";
import { isBadBrgrItem } from "../lib/restaurant-food";
import type { Entry } from "../lib/pocket";
import { logAmount as fmt, logNumber as num } from "../lib/pocket-log";

const safeText = (value: unknown) => typeof value === "string" ? value : "";

export function EntryRow({ entry, remove, busy }: { entry: Entry; remove: (id: string) => void; busy: boolean }) {
  const p = entry.payload;
  const name = entry.kind === "weight" ? "Weigh-in" : entry.kind === "sleep" ? "Sleep"
    : entry.kind === "mood" ? "Mood check-in" : safeText(p.name) || entry.kind;
  const restaurant = isBadBrgrItem(p.badBrgrItem) ? "BAD BRGR" : savedFood(p.product)?.source === "McDonald’s U.S. nutrition" ? "McDonald’s" : "";
  const calories = typeof p.calories === "number" ? fmt(p.calories) + " cal" : restaurant ? "Calories unlisted" : "";
  const details = entry.kind === "weight" ? fmt(num(p.pounds)) + " lb" : entry.kind === "sleep" ? fmt(num(p.hours)) + " hr"
    : entry.kind === "mood" ? safeText(p.mood) : [
      restaurant === name ? "" : restaurant, safeText(p.quantity), num(p.oz) ? fmt(num(p.oz)) + " oz" : "", calories,
      num(p.protein) ? fmt(num(p.protein)) + " g protein" : "", num(p.minutes) ? fmt(num(p.minutes)) + " min" : ""
    ].filter(Boolean).join(" · ");
  return <div className="entry-row"><span className="entry-dot" /><span className="entry-content"><strong>{name}</strong><small>{details || "Logged"}</small></span>
    <button type="button" className="entry-delete" disabled={busy} onClick={() => remove(entry.id)} aria-label={"Delete " + name}><Trash2 size={17} /></button></div>;
}

