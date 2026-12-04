"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, CircleOff, Footprints, Hand, Moon, Play, X } from "lucide-react";
import {
  DEFAULT_GUEST, GUEST_GOAL_FIELDS, GUEST_HEADWEAR, GUEST_LAYERS, GUEST_NAME_LIMIT, GUEST_PETS, GUEST_PRESETS,
  GUEST_ROOMS, GUEST_TASKS, GUEST_THEMES, cleanGuestName, consoleTheme, guestTrackerTitle,
  optionImage, presetImage, type GuestCharacter, type GuestGoals, type GuestPreset, type GuestSetup, type PresetGroup,
} from "../lib/pocket-guest";
import { BEDTIME_CLIPS, BEDTIME_ORDER, REACTION_MS, TRAVEL_MS, type PetMotion, type PetMode, type PetTravel } from "../lib/pocket-motion";
import { PocketIcon } from "./pocket-display-art";
import { PocketScene } from "./guest-room";
import { CapArt, TopArt } from "./preset-wardrobe";
import { PocketMark, PocketPet } from "./pocket-pet";

export type CreatorStep = "character" | "goals";
const PRESETS = Object.entries(GUEST_PRESETS) as [GuestPreset, (typeof GUEST_PRESETS)[GuestPreset]][];

function Options({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <fieldset className={"pj-creator-options " + className}>
    <legend>{label}</legend>
    <div>{children}</div>
  </fieldset>;
}

export function PocketCreator({ initial, startAt, onSave, onCancel, onBackup }: {
  initial: GuestSetup | null; startAt: CreatorStep; onSave: (setup: GuestSetup) => void; onCancel?: () => void; onBackup: () => void;
}) {
  const [step, setStep] = useState(startAt);
  const [character, setCharacter] = useState((initial ?? DEFAULT_GUEST).character);
  const [goals, setGoals] = useState((initial ?? DEFAULT_GUEST).goals);
  const [tab, setTab] = useState<"looks" | "wardrobe" | "room">("looks");
  const [group, setGroup] = useState<PresetGroup>(GUEST_PRESETS[character.preset].group);
  const [motion, setMotion] = useState<PetMotion>("idle");
  const [mode, setMode] = useState<PetMode>("idle");
  const [travel, setTravel] = useState<PetTravel | null>(null);
  const [previewStatus, setPreviewStatus] = useState("");
  const [replay, setReplay] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const waveTimer = useRef<number | undefined>(undefined);
  const isCharacter = step === "character";
  const name = cleanGuestName(character.name);
  const title = name ? guestTrackerTitle(name) : "Your sidekick";
  useEffect(() => () => window.clearTimeout(waveTimer.current), []);

  const updateLook = (update: Partial<GuestCharacter>) => setCharacter(current => ({ ...current, ...update }));

  const startPreview = (action: PetMotion) => {
    setReplay(value => value + 1);
    setMotion(action);
  };
  const resetPreview = () => {
    window.clearTimeout(waveTimer.current);
    setMode("idle");
    setTravel(null);
    setPreviewStatus("");
  };
  const play = (action: PetMotion) => {
    resetPreview();
    startPreview(action);
    waveTimer.current = window.setTimeout(() => setMotion("idle"), REACTION_MS);
  };
  const playBedtime = () => {
    resetPreview();
    const step = (index: number) => {
      const action = BEDTIME_ORDER[index];
      if (action) {
        startPreview(action);
        setPreviewStatus(BEDTIME_CLIPS[action].label);
        waveTimer.current = window.setTimeout(() => step(index + 1), BEDTIME_CLIPS[action].duration);
        return;
      }
      setMotion("idle");
      setMode("sleep");
      setTravel({ from: "idle", to: "sleep" });
      setPreviewStatus("Getting into bed");
      waveTimer.current = window.setTimeout(() => { setTravel(null); setPreviewStatus("Asleep"); }, TRAVEL_MS);
    };
    step(0);
  };

  const changeStep = (next: CreatorStep) => {
    setStep(next);
    window.requestAnimationFrame(() => heading.current?.focus());
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name) {
      nameInput.current?.setCustomValidity("Enter a name for your sidekick.");
      nameInput.current?.reportValidity();
      return;
    }
    if (isCharacter) {
      if (initial) onSave({ character: { ...character, name }, goals });
      else changeStep("goals");
      return;
    }
    onSave({ character: { ...character, name }, goals });
  };

  const toggleHabit = (id: string) => setGoals(current => ({
    ...current,
    tasks: current.tasks.includes(id) ? current.tasks.filter(task => task !== id) : [...current.tasks, id],
  }));
  const setGoal = (key: keyof Omit<GuestGoals, "tasks">, value: number | null) => setGoals(current => ({ ...current, [key]: value }));

  return <main className="reference-wrap pj-creator-wrap">
    <article className="pj-creator" style={consoleTheme(character.theme) as CSSProperties}>
      <header className="pj-creator-top">
        <div className="pj-creator-brand"><PocketMark width={27} height={19} /><span>Character Creator</span></div>
        {onCancel ? <button className="pj-creator-exit" type="button" onClick={onCancel}><X size={18} /> Back to tracker</button>
          : <button className="pj-share-button" type="button" onClick={onBackup}>Install or restore</button>}
      </header>
      {!initial && <ol className="pj-creator-steps" role="list" aria-label="Setup steps">
        <li aria-current={isCharacter ? "step" : undefined}>
          <span className="pj-step-number" aria-hidden="true">{isCharacter ? "1" : <Check size={16} strokeWidth={3} />}</span>
          <span>Name &amp; character</span>
        </li>
        <li aria-current={!isCharacter ? "step" : undefined}>
          <span className="pj-step-number" aria-hidden="true">2</span>
          <span>Goals</span>
        </li>
      </ol>}
      <div className="pj-creator-main">
        <section className="pj-creator-preview" aria-label="Character preview">
          <div className="pj-creator-lcd">
            <svg className="pj-avatar-preview" viewBox={mode === "sleep" ? "0 22 560 458" : "163 22 430 458"} role="img" aria-label={title + " in the room"}>
              <PocketScene night={mode === "sleep" && !travel} guest={character} companionX={453} />
              <PocketPet mode={mode} mood="ready" action={motion} travel={travel} replay={replay} guest={character} />
            </svg>
            <span className="pj-creator-live-name" dir="auto" aria-live="polite">{title}{previewStatus ? " · " + previewStatus : ""}</span>
            {isCharacter && <div className="pj-preview-controls" aria-label="Preview movement">
              <button type="button" className="pj-creator-wave" aria-label="Greet your sidekick" title="Greet" onClick={() => play("wave")}><Hand size={19} /></button>
              <button type="button" className="pj-creator-wave" aria-label="Preview walk" title="Walk" onClick={() => play("walk")}><Footprints size={19} /></button>
              <button type="button" className="pj-creator-wave" aria-label="Preview run" title="Run" onClick={() => play("run")}><Play size={17} fill="currentColor" /></button>
              <button type="button" className="pj-creator-wave" aria-label="Preview bedtime routine" title="Bedtime" onClick={playBedtime}><Moon size={19} /></button>
            </div>}
          </div>
        </section>

        <form className="pj-creator-form" onSubmit={submit}>
          <div className="pj-creator-heading">
            <h1 ref={heading} tabIndex={-1}>{isCharacter ? initial ? "Edit your sidekick" : "Make it yours" : "Pick your goals"}</h1>
            {!isCharacter && <p>Set the targets you want to track. Leave the others blank.</p>}
          </div>

          {isCharacter ? <div className="pj-creator-fields" key="character">
            <label className="pj-name-label">Name your sidekick
              <span className="pj-name-control">
                <span aria-hidden="true">Pocket</span>
                <input name="characterName" required autoComplete="nickname" autoCapitalize="words" maxLength={GUEST_NAME_LIMIT}
                  value={character.name} placeholder="Enter a name" ref={nameInput}
                  onChange={event => {
                    event.currentTarget.setCustomValidity("");
                    updateLook({ name: event.currentTarget.value });
                  }} />
              </span>
            </label>
            <nav className="pj-maker-tabs" aria-label="Customization">
              <button aria-pressed={tab === "looks"} type="button" onClick={() => setTab("looks")}>Character looks</button>
              <button aria-pressed={tab === "wardrobe"} type="button" onClick={() => setTab("wardrobe")}>Wardrobe</button>
              <button aria-pressed={tab === "room"} type="button" onClick={() => setTab("room")}>Room &amp; colors</button>
            </nav>
            {tab === "looks" ? <div className="pj-preset-picker">
              <div className="pj-preset-groups" role="group" aria-label="Character styles">
                <button type="button" aria-pressed={group === "boy"} onClick={() => setGroup("boy")}>Boy looks</button>
                <button type="button" aria-pressed={group === "girl"} onClick={() => setGroup("girl")}>Girl looks</button>
              </div>
              <fieldset className="pj-creator-options pj-preset-grid">
                <legend className="sr-only">Choose a look</legend>
                <div>{PRESETS.filter(([, preset]) => preset.group === group).map(([id, preset]) =>
                  <button key={id} type="button" aria-pressed={character.preset === id} onClick={() => updateLook({ preset: id })}>
                    <img src={presetImage(id)} alt="" decoding="async" /><span>{preset.label}<small>{preset.hair}</small></span>
                  </button>
                )}</div>
              </fieldset>
            </div> : tab === "wardrobe" ? <>
              <Options label="Hats" className="pj-illustrated-options pj-merch-options">
                <button type="button" aria-pressed={!character.headwear} onClick={() => updateLook({ headwear: undefined })}><CircleOff size={22} />Preset hat</button>
                {Object.entries(GUEST_HEADWEAR).map(([key, label]) =>
                  <button key={key} type="button" aria-pressed={character.headwear === key}
                    onClick={() => updateLook({ headwear: key as GuestCharacter["headwear"] })}>
                    <svg viewBox="0 0 160 88" aria-hidden="true"><CapArt branded={key === "badbrgr"} cream={key === "cream"} /></svg><span>{label}</span>
                  </button>
                )}
              </Options>
              <Options label="Sweatshirts" className="pj-illustrated-options pj-merch-options">
                <button type="button" aria-pressed={!character.layer} onClick={() => updateLook({ layer: undefined })}><CircleOff size={22} />Preset top</button>
                {Object.entries(GUEST_LAYERS).map(([key, label]) =>
                  <button key={key} type="button" aria-pressed={character.layer === key}
                    onClick={() => updateLook({ layer: key as GuestCharacter["layer"] })}>
                    <svg viewBox="0 0 160 144" aria-hidden="true"><TopArt branded={key === "badbrgr"} orange={key === "orange"} /></svg><span>{label}</span>
                  </button>
                )}
              </Options>
            </> : <>
              <Options label="Room background" className="pj-illustrated-options pj-options-room">
                {Object.entries(GUEST_ROOMS).map(([key, label]) =>
                  <button key={key} type="button" aria-pressed={character.room === key}
                    onClick={() => updateLook({ room: key as GuestCharacter["room"] })}>
                    <img src={optionImage(key)} alt="" decoding="async" /><span>{label}</span>
                  </button>
                )}
              </Options>
              <Options label="Console color" className="pj-illustrated-options pj-palette-options">
                {Object.entries(GUEST_THEMES).map(([key, theme]) =>
                  <button key={key} type="button" aria-pressed={character.theme === key}
                    onClick={() => updateLook({ theme: key as GuestCharacter["theme"] })}>
                    <span className="pj-theme-chip" style={{ background: `linear-gradient(145deg, ${theme.shade} 33%, ${theme.base} 33% 65%, ${theme.highlight} 65%)` }} /><span>{theme.label}</span>
                  </button>
                )}
              </Options>
              <Options label="Room companion" className="pj-illustrated-options">
                {Object.entries(GUEST_PETS).map(([key, label]) =>
                  <button key={key} type="button" aria-pressed={character.pet === key}
                    onClick={() => updateLook({ pet: key as GuestCharacter["pet"] })}>
                    {key === "none" ? <CircleOff size={22} /> : <img src={optionImage(key)} alt="" decoding="async" />}<span>{label}</span>
                  </button>
                )}
              </Options>
            </>}
          </div> : <div className="pj-creator-fields pj-creator-goals" key="goals">
            <div className="pj-goal-fields">
              {GUEST_GOAL_FIELDS.map(({ key, label, unit, icon, min, max, step: increment }) => (
                <label className="pj-goal-field" key={key}>
                  <span><PocketIcon name={icon} /> {label}</span>
                  <span className="pj-goal-value">
                    <input type="number" name={key} min={min} max={max} step={increment}
                      inputMode={increment < 1 ? "decimal" : "numeric"}
                      placeholder="Set goal" value={goals[key] ?? ""} onChange={event => setGoal(key, event.target.value === "" ? null : event.target.valueAsNumber)} />
                    <span>{unit}</span>
                  </span>
                </label>
              ))}
            </div>
            <fieldset className="pj-habit-options">
              <legend>Habits to track</legend>
              {GUEST_TASKS.map(task => (
                <label key={task.id}><input type="checkbox" checked={goals.tasks.includes(task.id)} onChange={() => toggleHabit(task.id)} /><span>{task.label}{task.id === "workout" && <small>Mon, Wed, Fri</small>}</span></label>
              ))}
            </fieldset>
            <p className="pj-creator-note">Your sidekick, goals, and logs save on this device.</p>
          </div>}

          <div className="pj-creator-buttons">
            {!initial && !isCharacter && <button type="button" className="pj-creator-secondary" onClick={() => changeStep("character")}><ArrowLeft size={19} /> Back</button>}
            <button className="pj-creator-primary" type="submit">
              {initial ? isCharacter ? "Save sidekick" : "Save goals" : isCharacter ? "Set my goals" : "Open " + title}
              {isCharacter && !initial ? <ArrowRight size={18} /> : <Check size={18} />}
            </button>
          </div>
        </form>
      </div>
    </article>
  </main>;
}
