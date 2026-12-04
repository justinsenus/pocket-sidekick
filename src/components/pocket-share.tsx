"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { BriefcaseBusiness, Check } from "lucide-react";
import { careStatus, isDone, isMovementTask, localDay, petActivity, progress, summarize, type Entry, type PocketData, type Task } from "../lib/pocket";
import {
  consoleTheme, EMPTY_GUEST_LOG, guestConfig, guestTrackerTitle, PROFILE_KEY, readGuestProfile, storeGuestProfile,
  type GuestLog, type GuestProfile, type GuestSetup,
} from "../lib/pocket-guest";
import { LOG_TITLES, isLogKind, isNutritionKind, logAmount, type LogDraft } from "../lib/pocket-log";
import { BEDTIME_CLIPS, REACTION_MS, TRAVEL_MS, type PetMode, type PetMotion, type PetTravel } from "../lib/pocket-motion";
import { CopyTrackerLink } from "./pocket-share-link";
import { PocketBackup } from "./pocket-backup";
import { PocketCreator, type CreatorStep } from "./pocket-creator";
import { PocketDialog } from "./pocket-dialog";
import { EntryRow } from "./pocket-entry-row";
import { BedtimeControl, NutritionLog, PocketLogForm } from "./pocket-log-form";
import { ReferenceConsole, type ConsolePage } from "./reference-console";

const TITLES: Record<ConsolePage, string> = {
  ...LOG_TITLES,
  goals: "Goals & routine", history: "Your log", agenda: "Today’s agenda",
  more: "Quick actions", display: "Desk mode", work: "Focus time",
};

function meter(value: number, goal: number | null, unit: string) {
  return {
    progress: progress(value, goal) / 100,
    value: logAmount(value) + (goal ? " / " + logAmount(goal) + " " + unit : " " + unit + " · set goal"),
  };
}

export function PocketTracker() {
  const [profile, setProfile] = useState<GuestProfile | null>(null);
  const setup = profile?.setup ?? null;
  const log = profile?.log ?? EMPTY_GUEST_LOG;
  const [clock, setClock] = useState<number | null>(null);
  const [creator, setCreator] = useState<CreatorStep | null>(null);
  const [panel, setPanel] = useState<ConsolePage | null>(null);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [motion, setMotion] = useState<PetMotion>("idle");
  const [travel, setTravel] = useState<PetTravel | null>(null);
  const [reply, setReply] = useState("");
  const [replay, setReplay] = useState(0);
  const [workTask, setWorkTask] = useState("");
  const profileRef = useRef(profile);
  const unsaved = useRef(false);
  const motionTimer = useRef<number | undefined>(undefined);
  const walkTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = setup ? guestTrackerTitle(setup.character.name) : null;
  useEffect(() => {
    if (!title || creator) return;
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title, creator]);
  useEffect(() => {
    const load = () => { profileRef.current = readGuestProfile(); setProfile(profileRef.current); };
    const sync = (event: StorageEvent) => {
      if (!unsaved.current && (event.key === PROFILE_KEY || event.key === null)) load();
    };
    const resume = () => {
      if (!unsaved.current) load();
      setClock(Date.now());
    };
    const updateClock = () => setClock(Date.now());
    load();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", resume);
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", resume);
      window.clearTimeout(motionTimer.current);
      window.clearTimeout(walkTimer.current);
      window.clearTimeout(noticeTimer.current);
    };
  }, []);

  const notify = (message: string) => {
    window.clearTimeout(noticeTimer.current);
    setReply(message);
    noticeTimer.current = window.setTimeout(() => setReply(""), 3000);
  };
  const react = (action: PetMotion) => {
    window.clearTimeout(motionTimer.current);
    setReplay(n => n + 1);
    setMotion(action);
    const finish = () => setMotion("idle");
    motionTimer.current = action === "brush" ? window.setTimeout(() => {
      setReplay(n => n + 1);
      setMotion("rinse");
      motionTimer.current = window.setTimeout(finish, BEDTIME_CLIPS.rinse.duration);
    }, BEDTIME_CLIPS.brush.duration) : window.setTimeout(finish, REACTION_MS);
  };
  const saveProfile = async (update: (current: GuestProfile | null) => GuestProfile | null) => {
    const commit = () => {
      const current = unsaved.current ? profileRef.current : readGuestProfile();
      const next = update(current);
      if (!next) return false;
      const saved = storeGuestProfile(next);
      profileRef.current = next;
      unsaved.current = !saved;
      setStorageUnavailable(!saved);
      setProfile(next);
      return saved;
    };
    return navigator.locks ? navigator.locks.request(PROFILE_KEY, commit) : commit();
  };
  const persist = (update: (current: GuestLog) => GuestLog) => {
    return saveProfile(current => current && { ...current, log: update(current.log) });
  };
  const record = ({ day, kind, payload }: Omit<LogDraft, "kind"> & { kind: string }) => {
    const entry: Entry = { id: crypto.randomUUID(), localDay: day, createdAt: new Date().toISOString(), kind, payload };
    return persist(current => ({ ...current, entries: [entry, ...current.entries] }));
  };
  const closeCreator = () => {
    setCreator(null);
    window.scrollTo({ top: 0, behavior: "instant" });
    window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const saveSetup = async (next: GuestSetup) => {
    const saved = await saveProfile(current => ({
      setup: creator === "goals" && current ? { ...current.setup, goals: next.goals }
        : creator === "character" && current ? { ...current.setup, character: next.character } : next,
      log: current?.log ?? EMPTY_GUEST_LOG,
    }));
    closeCreator();
    if (!saved) notify("Storage is unavailable. Export a backup to keep your setup.");
  };
  const editSetup = (step: CreatorStep) => {
    setPanel(null);
    setCreator(step);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const open = (page: ConsolePage) => {
    if (page === "goals") editSetup("goals");
    else setPanel(page);
  };
  const display = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setPanel(null);
    } catch {
      notify("Use your browser’s full-screen control.");
      setPanel(null);
    }
  };
  const restore = async (next: GuestProfile) => {
    const saved = await saveProfile(() => next);
    setBackupOpen(false);
    closeCreator();
    notify(saved ? "Backup restored." : "Backup opened for this visit. Storage is unavailable.");
  };
  const backupDialog = backupOpen && <PocketBackup profile={profile} close={() => setBackupOpen(false)} restore={restore} />;

  if (clock === null) return <main className="reference-wrap" aria-busy="true"><p className="pj-share-loading" role="status">Opening your tracker…</p></main>;
  if (!setup || creator) {
    return <><PocketCreator initial={setup} startAt={creator ?? "character"} onSave={next => void saveSetup(next)}
      onCancel={setup ? closeCreator : undefined} onBackup={() => setBackupOpen(true)} />{backupDialog}</>;
  }

  const { character, goals } = setup;
  const now = new Date(clock);
  const today = localDay(now);
  const config = guestConfig(goals);
  const data: PocketData = { ...log, config, revision: 0 };
  const sum = summarize(data, config, today);
  const care = careStatus(data, config, today, now);
  const activity = petActivity(data);
  const mode = activity.mode;
  const rested = mode === "sleep";
  const focusing = mode === "work";
  const tasks = sum.activeTasks.map(task => ({ task, done: isDone(log.checks, today, task.id) }));
  const visibleEntries = log.entries.filter(entry => entry.kind !== "pet_activity");

  const move = async (next: PetMode, task = "") => {
    if (travel || mode === next) return;
    const saved = await record({ day: today, kind: "pet_activity", payload: { mode: next, task, startedAt: next === "work" ? new Date().toISOString() : "" } });
    window.clearTimeout(motionTimer.current);
    setMotion("idle");
    setPanel(null);
    setTravel({ from: mode, to: next });
    walkTimer.current = window.setTimeout(() => setTravel(null), TRAVEL_MS);
    if (!saved) notify("This change lasts for this visit.");
  };
  const saveEntry = async (draft: LogDraft) => {
    setPanel(null);
    const saved = await record(draft);
    if (draft.day === today) react(draft.kind === "weight" ? "cheer" : draft.kind);
    notify(saved ? "Logged" : "Logged for this visit. Browser storage is unavailable.");
  };
  const removeEntry = async (id: string) => {
    const saved = await persist(current => ({ ...current, entries: current.entries.filter(entry => entry.id !== id) }));
    if (!saved) notify("This change lasts for this visit.");
  };
  const onTask = async (task: Task) => {
    let checked = false;
    const saved = await persist(current => {
      checked = !isDone(current.checks, today, task.id);
      return {
        ...current,
        checks: [...current.checks.filter(check => check.localDay !== today || check.taskId !== task.id), { taskId: task.id, localDay: today, checked }],
      };
    });
    if (checked) react(task.id.startsWith("brush") ? "brush" : isMovementTask(task) ? "workout" : "cheer");
    if (!saved) notify("This change lasts for this visit.");
  };
  const showRoutine = () => document.querySelector("[data-routine]")?.scrollIntoView({ block: "nearest" });
  const brush = () => {
    const task = tasks.find(({ task, done }) => task.id.startsWith("brush") && !done)?.task;
    if (task) void onTask(task);
    else react("brush");
  };
  const firstGoal = Object.values(config.goals).every(value => value === null) && !visibleEntries.length && !config.tasks.length;
  const next = rested ? "Wake up" : focusing ? "Focus session" : firstGoal ? "Set your first goal" : care.next;
  const nextAction = () => {
    if (rested) open("sleep");
    else if (focusing) open("work");
    else if (firstGoal) open("goals");
    else if (care.need === "food") open("food");
    else if (care.need === "water") open("drink");
    else if (care.need === "rest") open("sleep");
    else if (care.need === "move") open("workout");
    else showRoutine();
  };
  const startWork = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (workTask.trim()) void move("work", workTask.trim());
  };

  return <main className="reference-wrap pj-demo" data-guest style={consoleTheme(character.theme) as CSSProperties}>
    <div className="pj-demo-bar">
      <div>
        <button className="pj-share-button pj-demo-edit" type="button" onClick={() => editSetup("character")}>Edit sidekick</button>
        <button className="pj-share-button" type="button" onClick={() => setBackupOpen(true)}>Install &amp; backup</button>
        <CopyTrackerLink />
      </div>
    </div>
    {storageUnavailable && <p className="pj-storage-warning" role="alert">Browser storage is unavailable. Export a backup from Install &amp; backup before closing Pocket.</p>}
    <ReferenceConsole open={open} guest={character} headingRef={heading} onBrush={brush} onNext={nextAction} onTask={onTask} busy={false} loading={false}
      day={now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
      time={now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
      meters={[
        { ...meter(sum.calories, goals.calories, "cal"), activate: () => open("food") },
        { ...meter(sum.water, goals.water, "oz"), activate: () => open("drink") },
        { progress: progress(sum.completed, tasks.length) / 100, value: sum.completed + " / " + tasks.length + " done", activate: showRoutine },
        { ...meter(sum.sleep, goals.hours, "hr"), activate: () => open("sleep") },
      ]}
      tasks={tasks} calories={Math.round(sum.calories).toLocaleString()} protein={logAmount(sum.protein)} weight={sum.weight ? logAmount(sum.weight) : "—"}
      message={rested ? "SOUND ASLEEP" : focusing ? "FOCUS TIME" : firstGoal ? "READY TO START" : care.title}
      messageDetail={next} cue={rested ? "rest" : focusing ? "focus" : firstGoal ? "good" : care.need} next={next}
      mood={firstGoal ? "ready" : care.mood} mode={mode} motion={motion} travel={travel} replay={replay}
    />
    {reply && <p className="ref-announcement pj-demo-notice" role="status">{reply}</p>}
    {panel && <PocketDialog title={TITLES[panel]} close={() => setPanel(null)}>
      {panel === "sleep" && <BedtimeControl asleep={rested} busy={!!travel} toggle={() => void move(rested ? "idle" : "sleep")} />}
      {isNutritionKind(panel) && <NutritionLog key={panel} kind={panel} today={today} entries={log.entries} busy={false}
        switchKind={open} save={saveEntry} />}
      {isLogKind(panel) && !isNutritionKind(panel) && <PocketLogForm key={panel} kind={panel} today={today} entries={log.entries} busy={false} save={saveEntry} />}
      {panel === "history" && <div className="entry-list">
        {visibleEntries.length ? visibleEntries.map(entry => <EntryRow entry={entry} key={entry.id} busy={false} remove={removeEntry} />)
          : <p className="empty-copy">Your first log will show up here.</p>}
      </div>}
      {panel === "work" && <div className="work-form">
        {focusing ? <>
          <div className="focus-card"><BriefcaseBusiness /><span><small>In progress</small><strong>{activity.task}</strong></span></div>
          <button type="button" className="primary-button full" disabled={!!travel} onClick={() => void move("idle")}>Finish work <Check size={18} /></button>
        </> : <form className="entry-form" onSubmit={startWork}>
          <label className="field"><span>What are you working on?</span><input required maxLength={80} value={workTask} onChange={event => setWorkTask(event.target.value)} /></label>
          <button className="primary-button submit-button" type="submit" disabled={!!travel}>Start work</button>
        </form>}
      </div>}
      {panel === "more" && <div className="more-grid">
        <button type="button" onClick={() => open("weight")}>Log weight</button>
        <button type="button" onClick={() => open("work")}>Focus time</button>
        <button type="button" onClick={() => editSetup("character")}>Edit sidekick</button>
        <button type="button" onClick={() => open("goals")}>Goals & routine</button>
        <button type="button" onClick={() => open("history")}>Your log</button>
      </div>}
      {panel === "display" && <button type="button" className="primary-button" onClick={() => void display()}>{document.fullscreenElement ? "Exit full screen" : "Full screen"}</button>}
      {panel === "agenda" && <div className="entry-list">
        <p>{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        {tasks.length ? tasks.map(({ task, done }) => <button type="button" key={task.id} role="checkbox" aria-checked={done}
          className="hd-task" onClick={() => void onTask(task)}>
          <span className="hd-check" aria-hidden="true">{done && <Check size={17} />}</span>{task.label}
        </button>) : <p className="empty-copy">Choose the habits you want to see in your daily agenda.</p>}
        <button className="outline-button" type="button" onClick={() => open("goals")}>Edit routine</button>
      </div>}
    </PocketDialog>}
    {backupDialog}
  </main>;
}
