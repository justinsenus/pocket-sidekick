"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Clock, CalendarDays, Check, Maximize } from "lucide-react";
import type { CareNeed, Mood, Task } from "../lib/pocket";
import { LOG_TITLES } from "../lib/pocket-log";
import { consoleTheme, guestTrackerTitle, type GuestCharacter } from "../lib/pocket-guest";
import { REACTION_MS, type PetMode, type PetMotion, type PetTravel } from "../lib/pocket-motion";
import { PocketScene } from "./guest-room";
import { PocketMark, PocketPet } from "./pocket-pet";
import { PocketFoodArt, PocketIcon, type SymbolName } from "./pocket-display-art";

export type ConsolePage = "food" | "drink" | "weight" | "sleep" | "workout" | "goals" | "history" | "more" | "display" | "work" | "agenda";
type MeterData = { progress: number; value: string; activate: () => void };

const METERS: ReadonlyArray<{ label: string; icon: SymbolName }> = [
  { label: "Food", icon: "food" },
  { label: "Water", icon: "water" },
  { label: "Routine", icon: "move" },
  { label: "Rest", icon: "rest" },
];
const DOCK: ReadonlyArray<{ label: string; icon: SymbolName; page: ConsolePage | null }> = [
  { label: LOG_TITLES.food, icon: "food", page: "food" },
  { label: LOG_TITLES.drink, icon: "water", page: "drink" },
  { label: "Brush teeth", icon: "brush", page: null },
  { label: LOG_TITLES.workout, icon: "move", page: "workout" },
  { label: LOG_TITLES.sleep, icon: "rest", page: "sleep" },
  { label: "Edit goals", icon: "settings", page: "goals" },
];
const QUICK_LOG = [
  { label: "Open food log", art: "meal", page: "food" },
  { label: "Open drink log", art: "bottle", page: "drink" },
] as const;

function ConsoleTitle({ title, headingRef, onMenu, onDisplay }: {
  title: string; headingRef?: React.Ref<HTMLHeadingElement>; onMenu?: () => void; onDisplay?: () => void;
}) {
  return <header className="hd-console-header">
    {onMenu ? <button type="button" className="hd-vent" onClick={onMenu} aria-label={"Open " + title + " menu"} title="Menu"><i /><i /><i /></button> : <span className="hd-vent" aria-hidden="true"><i /><i /><i /></span>}
    <div className="hd-wordmark">
      <PocketMark width={35} height={24} />
      <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined} dir="auto">{title}</h1>
    </div>
    {onDisplay ? <button type="button" className="hd-vent hd-display" onClick={onDisplay} aria-label="Desk mode and full screen" title="Display"><Maximize size={20} /></button> : <span className="hd-vent hd-vent-end" aria-hidden="true"><i /><i /><i /></span>}
  </header>;
}

function PocketRoom({ mode, mood, motion, travel, replay, guest }: {
  mode: PetMode; mood: Mood; motion: PetMotion; travel: PetTravel | null; replay: number; guest: GuestCharacter;
}) {
  const name = guest.name;
  const atBed = mode === "sleep" && !travel;
  return <svg viewBox="0 0 760 500" width="760" height="500" className="hd-room-art" role="img"
    aria-label={atBed ? name + " is tucked into bed" : mode === "work" && !travel ? name + " is working at the desk" : name + " in the room"}>
    <PocketScene night={atBed} guest={guest} />
    <PocketPet mode={mode} mood={mood} action={motion} travel={travel} replay={replay} guest={guest} />
  </svg>;
}

type ReferenceConsoleProps = {
  open: (page: ConsolePage) => void;
  onBrush: () => void;
  onNext: () => void;
  onTask: (task: Task) => void;
  busy: boolean;
  loading: boolean;
  day: string;
  time: string;
  meters: readonly [MeterData, MeterData, MeterData, MeterData];
  tasks: { task: Task; done: boolean }[];
  calories: string;
  protein: string;
  weight: string;
  message: string;
  messageDetail: string;
  cue?: CareNeed | "focus";
  next: string;
  mood: Mood;
  motion: PetMotion;
  travel: PetTravel | null;
  mode: PetMode;
  replay: number;
  guest: GuestCharacter;
  headingRef?: React.Ref<HTMLHeadingElement>;
};

export function ReferenceConsole(props: ReferenceConsoleProps) {
  const { open, onBrush, onNext, onTask, busy, loading, day, time, meters, tasks,
    calories, protein, weight, message, messageDetail, cue, next, mood, motion, travel, mode, replay, guest, headingRef } = props;
  const cueIcon = cue === "food" ? "food" : cue === "water" ? "water" : cue === "move" ? "move" : cue === "rest" ? "rest" : cue === "focus" ? "diary" : null;
  const name = guest.name;
  const title = guestTrackerTitle(name);
  const [wave, setWave] = useState(0);
  const waveTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(waveTimer.current), []);
  const sayHi = () => {
    window.clearTimeout(waveTimer.current);
    setWave((count) => count + 1);
    waveTimer.current = window.setTimeout(() => setWave(0), REACTION_MS);
  };
  const canWave = mode === "idle" && !travel && motion === "idle";
  const roomMotion = canWave && wave ? "wave" : motion;
  const completed = tasks.filter(({ done }) => done).length;
  const stats = [
    { label: "Calories", value: calories, unit: "", icon: "flame", page: "food" },
    { label: "Protein", value: protein, unit: "g", icon: "move", page: "food" },
    { label: "Weight", value: weight, unit: "lb", icon: "scale", page: "weight" },
  ] as const;

  return <div className="hd-console" aria-label={title} aria-busy={loading} style={consoleTheme(guest.theme) as CSSProperties}>
    <ConsoleTitle title={title} headingRef={headingRef} onMenu={() => open("more")} onDisplay={() => open("display")} />
    <div className="hd-lcd" aria-hidden="true" />

    <section className="hd-meters" aria-label="Today’s progress">
      {METERS.map(({ label, icon }, index) => {
        const meter = meters[index];
        const total = icon === "rest" ? 4 : 5;
        return <button key={label} type="button" className="hd-meter" data-cue={icon} onClick={meter.activate}
          aria-label={label + ": " + meter.value} title={label + ": " + meter.value}>
          <PocketIcon name={icon} />
          <span className="hd-meter-content">
            <span className="hd-meter-line"><strong>{label}</strong><small>{meter.value}</small></span>
            <span className="hd-pips" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }} aria-hidden="true">
              {Array.from({ length: total }, (_, i) => <span key={i}><i style={{ width: `${Math.max(0, Math.min(100, (meter.progress * total - i) * 100))}%` }} /></span>)}
            </span>
          </span>
        </button>;
      })}
      <button className="hd-day" type="button" aria-label={day + ". Open today’s agenda"} onClick={() => open("agenda")} title="Today’s agenda"><CalendarDays size={17} /><span>{day}</span></button>
    </section>

    <section className="hd-stage" data-room={guest.room} data-night={mode === "sleep" && !travel ? "true" : undefined} aria-label={name + "’s room"}>
      <div className="hd-room">
        <PocketRoom mode={mode} mood={mood} motion={roomMotion} travel={travel} replay={roomMotion === "wave" ? wave : replay} guest={guest} />
        {canWave && <button type="button" className="hd-pet-hit" onClick={sayHi} aria-label={"Wave at " + name} title={"Wave at " + name} />}
        <span className="hd-clock"><Clock size={15} /><time>{time}</time></span>
        <button type="button" className="hd-speech" data-cue={loading ? undefined : cue} disabled={loading} onClick={onNext} title={messageDetail}>
          {!loading && cueIcon && <PocketIcon name={cueIcon} />}<span>{loading ? "LOADING…" : message}</span>
        </button>
      </div>
    </section>

    <button className="hd-next" data-cue={loading ? undefined : cue} type="button" onClick={onNext} disabled={loading} title={next}>
      <span>{cueIcon && !loading && <PocketIcon name={cueIcon} />}Next up</span><strong>{loading ? "Getting your day ready" : next}</strong>
    </button>

    <nav className="hd-dock" aria-label="Quick actions">
      {DOCK.map(({ label, icon, page }) => (
        <button key={label} type="button" onClick={page ? () => open(page) : onBrush}><PocketIcon name={icon} /><span>{label}</span></button>
      ))}
    </nav>

    <section className="hd-routine hd-panel" data-routine aria-labelledby="hd-routine-title">
      <header className="hd-panel-title"><h2 id="hd-routine-title">Today’s routine</h2><span title={completed + " of " + tasks.length + " completed"}>{completed}/{tasks.length}</span></header>
      <div className="hd-tasks">
        {tasks.length ? tasks.map(({ task, done }) => (
          <button className="ref-task hd-task" key={task.id} role="checkbox" type="button" data-task-label={task.label} aria-checked={done} disabled={busy} onClick={() => onTask(task)}>
            <span className="hd-check" aria-hidden="true">{done && <Check size={20} strokeWidth={3.7} />}</span><span className="hd-task-label">{task.label}</span>
          </button>
        )) : <p className="hd-empty-routine">{loading ? "Loading…" : "No tasks today"}</p>}
      </div>
      <button className="hd-panel-button hd-edit-routine" type="button" onClick={() => open("goals")}><PocketIcon name="settings" /><span>Edit routine</span></button>
    </section>

    <section className="hd-tracker hd-panel" aria-label="Calories, protein, and weight">
      <div className="hd-stat-list">
        {stats.map(({ label, value, unit, icon, page }) => (
          <button key={label} type="button" className="hd-stat" onClick={() => open(page)}
            aria-label={label + ": " + value + " " + unit + ". " + (page === "food" ? LOG_TITLES.food : LOG_TITLES.weight)}>
            <PocketIcon name={icon} />
            <span className="hd-stat-copy"><span>{label}</span><strong>{value}{unit && value !== "—" && <small> {unit}</small>}</strong></span>
            <span className="hd-log-label" aria-hidden="true">Log</span>
          </button>
        ))}
      </div>
      <button type="button" className="hd-panel-button hd-diary" onClick={() => open("history")}><PocketIcon name="diary" /><span>Your log</span></button>
      <div className="hd-food-shortcuts" aria-label="Food and drink shortcuts">
        {QUICK_LOG.map(({ label, art, page }) => <button key={label} type="button" onClick={() => open(page)} aria-label={label} title={label}><PocketFoodArt kind={art} /></button>)}
      </div>
    </section>
  </div>;
}
