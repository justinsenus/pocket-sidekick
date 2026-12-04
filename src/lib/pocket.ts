export type Mood = "ready" | "happy" | "tired" | "hungry" | "thirsty" | "frustrated" | "weak";
export type CareNeed = "food" | "water" | "rest" | "move" | "routine" | "good";
export type CareState = { mood: Mood; need: CareNeed; title: string; message: string; action: string; next: string; marker: string };
export type Task = { id: string; label: string; days: number[] };
export type Goals = { calories: number | null; protein: number | null; water: number | null; sleep: number | null; weight: number | null };
export type Config = { goals: Goals; tasks: Task[] };
export type Entry = { id: string; localDay: string; kind: string; payload: Record<string, unknown>; createdAt: string };
export type Check = { localDay: string; taskId: string; checked: number | boolean; updatedAt?: string };
export type PocketData = { config: Config | null; revision: number; entries: Entry[]; checks: Check[] };

export type PetActivity = { mode: "idle" | "sleep" | "work"; task: string; startedAt: string };
export type AlarmSound = "classic" | "digital" | "chime";
export type AlarmConfig = { enabled: boolean; time: string; days: number[]; sound: AlarmSound; volume: number };
export const DEFAULT_ALARM: AlarmConfig = { enabled: false, time: "08:00", days: [0, 1, 2, 3, 4, 5, 6], sound: "classic", volume: 70 };
const latestEntry = (data: PocketData, kinds: string[]) => data.entries.filter((entry) => kinds.includes(entry.kind))
  .reduce<Entry | undefined>((best, event) => !best || event.createdAt > best.createdAt ? event : best, undefined);

/** Game state is shared between devices and never counts as a health measurement. */
export function petActivity(data: PocketData): PetActivity {
  const latest = latestEntry(data, ["pet_activity", "pet_sleep"]);
  if (!latest) return { mode: "idle", task: "", startedAt: "" };
  if (latest.kind === "pet_sleep") return { mode: latest.payload.asleep === true ? "sleep" : "idle", task: "", startedAt: "" };
  const mode = latest.payload.mode === "sleep" || latest.payload.mode === "work" ? latest.payload.mode : "idle";
  return { mode, task: typeof latest.payload.task === "string" ? latest.payload.task : "", startedAt: typeof latest.payload.startedAt === "string" ? latest.payload.startedAt : "" };
}
export function isPetAsleep(data: PocketData): boolean { return petActivity(data).mode === "sleep"; }

export function alarmConfig(data: PocketData): AlarmConfig {
  const payload = latestEntry(data, ["alarm_setting"])?.payload;
  if (!payload) return DEFAULT_ALARM;
  const sound: AlarmSound = payload.sound === "digital" || payload.sound === "chime" ? payload.sound : "classic";
  return {
    enabled: payload.enabled === true,
    time: typeof payload.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(payload.time) ? payload.time : "08:00",
    days: Array.isArray(payload.days) ? payload.days.filter((day): day is number => Number.isInteger(day) && day >= 0 && day <= 6) : [...DEFAULT_ALARM.days],
    sound,
    volume: typeof payload.volume === "number" ? Math.max(10, Math.min(100, payload.volume)) : 70,
  };
}

/** Alarm decisions use the device's local clock, so no timezone is silently fixed. */
export function alarmDue(alarm: AlarmConfig, now: Date, lastFired: string): boolean {
  const hourMinute = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  return alarm.enabled && alarm.days.includes(now.getDay()) && alarm.time === hourMinute && lastFired !== localDay(now) + "|" + alarm.time;
}

export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
export const DEFAULT_CONFIG: Config = {
  goals: { calories: null, protein: null, water: null, sleep: null, weight: null },
  tasks: [
    { id: "brush_am", label: "Brush teeth · AM", days: [...EVERY_DAY] },
    { id: "breakfast", label: "Eat breakfast", days: [...EVERY_DAY] },
    { id: "workout", label: "Dumbbell workout", days: [1, 3, 5] },
    { id: "brush_pm", label: "Brush teeth · PM", days: [...EVERY_DAY] },
  ],
};

export function localDay(date = new Date()): string {
  return String(date.getFullYear()) + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
export function dayOfWeek(day: string): number {
  const parts = day.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12).getDay();
}
export function isDone(checks: Check[], day: string, taskId: string): boolean {
  return checks.some((check) => check.localDay === day && check.taskId === taskId && Boolean(check.checked));
}
const amount = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};
export function summarize(data: PocketData, config: Config, day: string) {
  const today = data.entries.filter((entry) => entry.localDay === day);
  const foods = today.filter((entry) => entry.kind === "food");
  const drinks = today.filter((entry) => entry.kind === "drink");
  const calories = [...foods, ...drinks].reduce((sum, item) => sum + amount(item.payload.calories), 0);
  const protein = [...foods, ...drinks].reduce((sum, item) => sum + amount(item.payload.protein), 0);
  const water = drinks.filter((entry) => entry.payload.isWater === true || (entry.payload.isWater == null && String(entry.payload.name).toLowerCase() === "water"))
    .reduce((sum, item) => sum + amount(item.payload.oz), 0);
  const sleepEntry = today.find((entry) => entry.kind === "sleep");
  const weightEntry = data.entries.find((entry) => entry.kind === "weight");
  const activeTasks = config.tasks.filter((task) => task.days.includes(dayOfWeek(day)));
  const completed = activeTasks.filter((task) => isDone(data.checks, day, task.id)).length;
  return {
    today, foods, drinks, calories, protein, water,
    sleep: sleepEntry ? amount(sleepEntry.payload.hours) : 0,
    weight: weightEntry ? amount(weightEntry.payload.pounds) : 0,
    activeTasks, completed,
  };
}
export function isMovementTask(task: Task) {
  return /\b(workouts?|gym|exercises?|lifts?|lifting|training|dumbbells?|walk|run|movement)\b/i.test(task.label);
}

/** Game cues reflect the user's logs, goals and routine. */
export function careStatus(data: PocketData, config: Config, day: string, now = new Date()): CareState {
  const sum = summarize(data, config, day);
  const hour = now.getHours() + now.getMinutes() / 60;
  const moved = sum.today.some(entry => entry.kind === "workout");
  const pending = sum.activeTasks.filter(task => !isDone(data.checks, day, task.id) && !(moved && task.id === "workout"));
  const nextTask = pending[0];
  const loggedSomething = sum.today.some((entry) => !["mood", "pet_sleep", "pet_activity", "alarm_setting"].includes(entry.kind)) || sum.completed > 0;
  const hasFuel = sum.foods.length > 0 || sum.drinks.some((drink) => amount(drink.payload.calories) > 0);
  const waterGoal = config.goals.water && config.goals.water > 0 ? config.goals.water : null;
  const foodGoal = config.goals.calories && config.goals.calories > 0 ? config.goals.calories : null;
  const sleepGoal = config.goals.sleep && config.goals.sleep > 0 ? config.goals.sleep : null;
  const pace = Math.max(0, Math.min(1, (hour - 7) / 15));

  if (hour >= 18 && hour < 22 && !loggedSomething && nextTask) {
    return { mood: "frustrated", need: "routine", title: "LET’S START", message: "One little win can get us going.", action: "SEE MY ROUTINE", next: nextTask.label, marker: "!" };
  }
  if (hour >= 22 || hour < 5) {
    return { mood: "tired", need: "rest", title: "TIME TO REST", message: "It’s getting late. Ready to wind down?", action: "LOG REST", next: "Make time to rest", marker: "zZ" };
  }
  const shortSleep = sum.sleep > 0 && sum.sleep < (sleepGoal ? sleepGoal * 0.75 : 6);
  if (shortSleep && hour < 16) {
    return { mood: "tired", need: "rest", title: "REST CHECK", message: sleepGoal ? "Sleep is below your goal. Try a break or nap." : "You logged " + sum.sleep + "h sleep. Try a break or nap.", action: "LOG REST", next: "Make time for a break", marker: "zZ" };
  }
  if (hour >= 15 && !hasFuel && sum.water === 0) {
    return { mood: "weak", need: "food", title: "LOW ENERGY", message: "No food or water logged yet. Let’s start with a meal.", action: "LOG FOOD", next: "Log a meal", marker: "…" };
  }
  if (hour >= 11 && (!hasFuel || (foodGoal && sum.calories < foodGoal * pace * 0.5))) {
    return { mood: "hungry", need: "food", title: "NEEDS FUEL", message: !hasFuel ? "No food logged yet. Let’s grab a bite!" : "Let’s keep fueling up toward your goal!", action: "LOG FOOD", next: "Log a meal", marker: "!" };
  }
  if (hour >= 10 && (sum.water === 0 || (waterGoal && sum.water < waterGoal * pace * 0.5))) {
    return { mood: "thirsty", need: "water", title: "WATER BREAK", message: sum.water === 0 ? "No water logged yet. Time for a drink!" : "Let’s get a little more water in!", action: "LOG WATER", next: "Log some water", marker: "♦" };
  }
  const movement = hour >= 10 ? pending.find(isMovementTask) : undefined;
  if (movement) {
    return { mood: "ready", need: "move", title: "TIME TO MOVE", message: movement.label + " is on today’s routine.", action: "LOG MOVEMENT", next: movement.label, marker: "✦" };
  }
  if (nextTask) {
    return { mood: "ready", need: "routine", title: "READY TO GO", message: "Let’s knock out our next small win!", action: "SEE MY ROUTINE", next: nextTask.label, marker: "✦" };
  }
  if (hasFuel && sum.water > 0) {
    return { mood: "happy", need: "good", title: "ON A ROLL", message: "Look at us go! Keep it up.", action: "SEE MY ROUTINE", next: "You’re on a roll!", marker: "♥" };
  }
  if (!hasFuel) return { mood: "ready", need: "food", title: "READY TO GO", message: "Ready when you are. Let’s fuel up!", action: "LOG FOOD", next: "Log a meal", marker: "✦" };
  return { mood: "ready", need: "water", title: "READY TO GO", message: "Let’s keep the good stuff going!", action: "LOG WATER", next: "Log some water", marker: "✦" };
}
export function gameMood(data: PocketData, config: Config, day: string, now = new Date()): Mood {
  return careStatus(data, config, day, now).mood;
}
export function progress(value: number, goal: number | null): number {
  return goal && goal > 0 ? Math.min(100, Math.max(0, value / goal * 100)) : 0;
}
