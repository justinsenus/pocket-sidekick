"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Moon } from "lucide-react";
import type { Entry } from "../lib/pocket";
import { LOG_TITLES, logAmount, logNumber, pickedNutrition, type LogDraft, type LogKind, type NutritionKind } from "../lib/pocket-log";
import { FoodPicker } from "./food-picker";
import { BAD_BRGR_ITEMS, RESTAURANTS, type BadBrgrItem } from "../lib/restaurant-food";
import { PocketFoodArt, PocketIcon } from "./pocket-display-art";

type LogProps = { today: string; entries: Entry[]; busy: boolean; save: (draft: LogDraft) => void | Promise<void> };

function FieldNumber({ label, field, min = 0, max, step = 1, required = false, placeholder, value, update }: {
  label: string; field: string; min?: number; max: number; step?: number; required?: boolean; placeholder?: string;
  value?: string; update?: (next: string) => void;
}) {
  return <label className="field"><span>{label} {!required && <small>Optional</small>}</span>
    <input name={field} type="number" inputMode={step < 1 ? "decimal" : "numeric"} required={required} min={min} max={max}
      step={step} placeholder={placeholder} value={value} onChange={update ? event => update(event.target.value) : undefined} />
  </label>;
}

const NUMBERS = new Set(["calories", "protein", "oz", "pounds", "hours", "minutes"]);
function readPayload(data: FormData): Record<string, unknown> {
  return Object.fromEntries(Array.from(data.entries(), ([key, val]) => {
    const value = String(val).trim();
    return [key, NUMBERS.has(key) ? value === "" ? null : Number(value) : value];
  }));
}

export function PocketLogForm({ kind, today, entries, busy, save, badBrgrItem }: LogProps & { kind: LogKind; badBrgrItem?: BadBrgrItem }) {
  const menuItem = badBrgrItem ? BAD_BRGR_ITEMS[badBrgrItem] : null;
  const [day, setDay] = useState(today);
  const [drinkName, setDrinkName] = useState("Water");
  const [oz, setOz] = useState("8");
  const [isWater, setIsWater] = useState(true);
  const lastHours = (date: string) => {
    const entry = entries.find(item => item.kind === "sleep" && item.localDay === date);
    return entry ? logAmount(logNumber(entry.payload.hours)) : "";
  };
  const [hours, setHours] = useState(() => kind === "sleep" ? lastHours(today) : "");
  const nutrition = kind === "food" || kind === "drink";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !day || day > today) return;
    const payload = readPayload(new FormData(event.currentTarget));
    delete payload.day;
    if (kind === "drink") payload.isWater = isWater;
    if (badBrgrItem) payload.badBrgrItem = badBrgrItem;
    if ((nutrition || kind === "workout") && !payload.name) return;
    void save({ day, kind, payload });
  };
  return <form className="entry-form" onSubmit={submit}>
    <label className="field"><span>Date</span><input name="day" type="date" required max={today} value={day}
      onChange={event => { setDay(event.target.value); if (kind === "sleep") setHours(lastHours(event.target.value)); }} /></label>
    {kind === "food" && <>
      {menuItem && <p className="food-menu-note"><strong>BAD BRGR · Manchester</strong><br />
        The <a href={RESTAURANTS.badbrgr.url} target="_blank" rel="noreferrer">Elm Street menu</a> leaves calories and protein unlisted. You can log the meal with those fields blank.</p>}
      <label className="field"><span>What did you eat?</span><input name="name" required maxLength={80} defaultValue={menuItem?.name} placeholder="e.g. eggs and toast" /></label>
      <label className="field"><span>Amount <small>Optional</small></span><input name="quantity" maxLength={50} placeholder="e.g. 2 eggs and 2 slices" /></label>
    </>}
    {kind === "drink" && <>
      <label className="field"><span>What did you drink?</span><input name="name" required maxLength={80} value={drinkName}
        onChange={event => { setDrinkName(event.target.value); setIsWater(event.target.value.trim().toLowerCase() === "water"); }} /></label>
      <FieldNumber label="Amount in fl oz" field="oz" max={500} step={.1} required={isWater} min={isWater ? .1 : 0}
        placeholder="e.g. 16" value={oz} update={setOz} />
      <div className="quick-chips"><span>Quick fill</span>{[8, 16, 24].map(value => <button type="button" key={value} onClick={() => setOz(String(value))}>{value} oz</button>)}</div>
      <label className="check-label"><input type="checkbox" checked={isWater} onChange={event => setIsWater(event.target.checked)} /> Count toward my water goal</label>
    </>}
    {nutrition && <div className="two-fields">
      <FieldNumber label="Calories" field="calories" max={10000} placeholder="—" />
      <FieldNumber label="Protein in g" field="protein" max={1000} step={.1} placeholder="—" />
    </div>}
    {kind === "sleep" && <>
      <FieldNumber label="Total hours slept" field="hours" required min={.1} max={24} step={.1} value={hours} update={setHours} placeholder="e.g. 7.5" />
      <div className="quick-chips"><span>Add a nap</span>{[.5, 1].map((value, i) => <button key={value} type="button" onClick={() => setHours(logAmount(Math.min(24, logNumber(hours) + value)))}>{i ? "+ 1 hr" : "+ 30 min"}</button>)}</div>
      <p className="form-hint">Enter the total for this day, including naps.</p>
    </>}
    {kind === "workout" && <>
      <label className="field"><span>What did you do?</span><input name="name" required maxLength={80} placeholder="e.g. dumbbell workout" /></label>
      <FieldNumber label="Minutes" field="minutes" max={1000} placeholder="e.g. 30" />
    </>}
    {kind === "weight" && <FieldNumber label="Weight in lb" field="pounds" required min={.1} max={1500} step={.1} placeholder="e.g. 195" />}
    <label className="field"><span>Note <small>Optional</small></span><input name="notes" maxLength={240} placeholder="Anything you want to remember" /></label>
    <button className="primary-button submit-button" disabled={busy} type="submit">{busy ? "Saving…" : LOG_TITLES[kind]}</button>
  </form>;
}

export function NutritionLog({ kind, today, entries, busy, save, switchKind }: LogProps & {
  kind: NutritionKind; switchKind: (kind: NutritionKind) => void;
}) {
  const [manual, setManual] = useState<boolean | BadBrgrItem>(kind === "drink");
  const isDrink = kind === "drink";
  return <div className="pocket-nutrition-log">
    <nav className="pocket-nutrition-tabs" aria-label="Food and drink log">
      <button type="button" aria-pressed={!isDrink} onClick={() => switchKind("food")}><PocketIcon name="food" /> Food</button>
      <button type="button" aria-pressed={isDrink} onClick={() => switchKind("drink")}><PocketIcon name="water" /> Drink</button>
    </nav>
    {isDrink && <fieldset className="pocket-water-log"><legend>Quick log water</legend><div>
      {[8, 16, 24].map(oz => <button key={oz} type="button" disabled={busy}
        onClick={() => void save({ kind: "drink", day: today, payload: { name: "Water", oz, isWater: true } })}>
        <PocketFoodArt kind={oz === 8 ? "glass" : "bottle"} /> Log {oz} oz
      </button>)}
    </div></fieldset>}
    {manual ? <>
      <button className="back-link" type="button" onClick={() => setManual(false)}>
        {!isDrink && <ArrowLeft size={17} />}{isDrink ? "Search drinks with nutrition" : "Back to food search"}
      </button>
      <PocketLogForm kind={kind} today={today} entries={entries} busy={busy} save={save} badBrgrItem={typeof manual === "string" ? manual : undefined} />
    </> : <FoodPicker entries={entries} today={today} busy={busy} kind={kind}
      onManual={item => setManual(item ?? true)} onAdd={(food, servings, day) => save(pickedNutrition(food, servings, day, kind))} />}
  </div>;
}

export function BedtimeControl({ asleep, busy, toggle }: { asleep: boolean; busy: boolean; toggle: () => void }) {
  return <div className="bedtime-card">
    <div><Moon size={22} /><span><strong>{asleep ? "Tucked in" : "Bedtime"}</strong><small>{asleep ? "Ready to start the day?" : "Send your character to bed."}</small></span></div>
    <button type="button" className="outline-button" disabled={busy} onClick={toggle}>{asleep ? "Wake up" : "Go to bed"}</button>
  </div>;
}
