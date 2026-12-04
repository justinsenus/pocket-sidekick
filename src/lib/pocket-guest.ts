import { DEFAULT_CONFIG, type Check, type Config, type Entry, type PocketData } from "./pocket";

export const GUEST_ROOMS = {
  classic: "Classic", sports: "Sports", gamer: "Gamer", nature: "Nature", city: "City", chill: "Chill",
} as const;
export const GUEST_PETS = { none: "None", dog: "Corgi", cat: "Cat" } as const;

export const GUEST_THEMES = {
  orange: { label: "Orange", highlight: "#ffbd63", base: "#ff8a28", shade: "#e76b10", ink: "#492210" },
  blue: { label: "Blue", highlight: "#a9e1ff", base: "#5fbafb", shade: "#3d83c7", ink: "#193758" },
  green: { label: "Green", highlight: "#dbec8d", base: "#a8c94d", shade: "#76a136", ink: "#30401b" },
  purple: { label: "Purple", highlight: "#e8caff", base: "#c896f0", shade: "#9966d1", ink: "#422859" },
  pink: { label: "Pink", highlight: "#ffcfdf", base: "#f99cb6", shade: "#d96a93", ink: "#592635" },
  mono: { label: "Mono", highlight: "#f2f0e9", base: "#c8c8c5", shade: "#96989c", ink: "#353436" },
} as const;

export type PresetGroup = "boy" | "girl";

export const GUEST_PRESETS = {
  varsity: { group: "boy", label: "Varsity", hair: "Curls & cap" },
  street: { group: "boy", label: "Streetwear", hair: "Curls & beanie" },
  skate: { group: "boy", label: "Skater", hair: "Waves & bucket hat" },
  trainer: { group: "boy", label: "Athlete", hair: "Short fade" },
  studio: { group: "boy", label: "Studio", hair: "Twists" },
  spectacles: { group: "boy", label: "Classic", hair: "Side sweep" },
  athlete: { group: "girl", label: "Athlete", hair: "High ponytail" },
  streetwear: { group: "girl", label: "Streetwear", hair: "Waves & cap" },
  creative: { group: "girl", label: "Creative", hair: "Long braids" },
  chill: { group: "girl", label: "Chill", hair: "Waves & beanie" },
  sporty: { group: "girl", label: "Sporty", hair: "High bun" },
  bold: { group: "girl", label: "Bold", hair: "Volume curls" },
  classic: { group: "girl", label: "Classic", hair: "Long straight" },
  skater: { group: "girl", label: "Skater", hair: "Short waves & cap" },
} as const satisfies Record<string, { group: PresetGroup; label: string; hair: string }>;

export type GuestPreset = keyof typeof GUEST_PRESETS;
export type GuestRoom = keyof typeof GUEST_ROOMS;
export const GUEST_HEADWEAR = { pocket: "Pocket cap", cream: "Cream cap", badbrgr: "BAD BRGR hat" } as const;
export const GUEST_LAYERS = { pocket: "Pocket sweatshirt", orange: "Orange sweatshirt", badbrgr: "BAD BRGR sweatshirt" } as const;

export type GuestCharacter = {
  name: string;
  preset: GuestPreset;
  room: GuestRoom;
  theme: keyof typeof GUEST_THEMES;
  pet: keyof typeof GUEST_PETS;
  headwear?: keyof typeof GUEST_HEADWEAR;
  layer?: keyof typeof GUEST_LAYERS;
};

export const GUEST_GOAL_FIELDS = [
  { key: "calories", label: "Calories", unit: "cal", icon: "flame", min: 1, max: 15000, step: 1 },
  { key: "water", label: "Water", unit: "oz", icon: "water", min: 1, max: 1000, step: 1 },
  { key: "hours", label: "Sleep", unit: "hr", icon: "rest", min: 0.1, max: 24, step: 0.1 },
  { key: "protein", label: "Protein", unit: "g", icon: "move", min: 1, max: 1000, step: 1 },
  { key: "weight", label: "Weight", unit: "lb", icon: "scale", min: 0.1, max: 1500, step: 0.1 },
] as const;
export const GUEST_TASKS = DEFAULT_CONFIG.tasks;

export function consoleTheme(theme: GuestCharacter["theme"]) {
  const { highlight, base, shade, ink } = GUEST_THEMES[theme];
  return { "--shell-light": highlight, "--shell-base": base, "--shell-shade": shade, "--shell-ink": ink };
}

export const CHARACTER_ART = "./assets/character/";
export const optionImage = (option: string) => CHARACTER_ART + "option-" + option + ".webp";
export const presetImage = (preset: GuestPreset, pose: "stand" | "sleep" = "stand") =>
  CHARACTER_ART + "preset-" + preset + (pose === "sleep" ? "-sleep" : "") + ".webp";

export type GuestGoals = Record<(typeof GUEST_GOAL_FIELDS)[number]["key"], number | null> & { tasks: string[] };
export type GuestSetup = { character: GuestCharacter; goals: GuestGoals };

export const DEFAULT_GUEST: GuestSetup = {
  character: { name: "", preset: "varsity", pet: "none", room: "classic", theme: "orange" },
  goals: { calories: null, water: null, hours: null, protein: null, weight: null, tasks: [] },
};
export const GUEST_NAME_LIMIT = 20;
export const PROFILE_KEY = "pocket-sidekick.profile";
const LEGACY_SETUP_KEY = "pocket-justin.guest.setup.v1";
const LEGACY_LOG_KEY = "pocket-justin.guest.log.v1";

export function cleanGuestName(name: string) {
  return name.trim().replace(/^pocket\s+(?=\S)/i, "").replace(/\s+/g, " ").slice(0, GUEST_NAME_LIMIT).trim();
}

export function guestTrackerTitle(name: string) {
  return "Pocket " + cleanGuestName(name);
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function hasOption<T extends object>(options: T, value: unknown): value is keyof T {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(options, value);
}

function resolvePreset(character: Record<string, unknown>): GuestPreset {
  if (hasOption(GUEST_PRESETS, character.preset)) return character.preset;
  // Older saved characters pick the closest illustrated outfit on first load.
  if (character.base === "girl") {
    if (character.hair === "braids") return "creative";
    if (character.hat === "beanie") return "chill";
    if (character.top === "hoodie") return "streetwear";
    if (character.top === "jacket") return "bold";
    if (character.bottom === "cargo") return "skater";
    return "athlete";
  }
  if (character.hair === "spikes" || character.outfit === "violet") return "studio";
  if (character.top === "hoodie" || character.hat === "beanie") return "street";
  if (character.top === "flannel" || character.hat === "bucket") return "skate";
  if (character.glasses || character.top === "puffer") return "spectacles";
  return character.top === "tank" ? "trainer" : "varsity";
}

function normalizeSetup(input: unknown): GuestSetup | null {
  const setup = object(input);
  const character = object(setup?.character);
  const goals = object(setup?.goals);
  if (!character || !goals || typeof character.name !== "string") return null;
  const name = cleanGuestName(character.name);
  if (!name) return null;
  const initial = DEFAULT_GUEST;
  const numbers = { calories: null, water: null, hours: null, protein: null, weight: null } as Omit<GuestGoals, "tasks">;
  for (const { key, min, max, step } of GUEST_GOAL_FIELDS) {
    const value = goals[key];
    if (typeof value === "number" && value >= min && value <= max && Math.abs(Math.round(value / step) - value / step) < 1e-8) numbers[key] = value;
  }
  const tasks = Array.isArray(goals.tasks) ? goals.tasks : initial.goals.tasks;
  return {
    character: {
      name,
      preset: resolvePreset(character),
      ...(hasOption(GUEST_HEADWEAR, character.headwear) ? { headwear: character.headwear } : {}),
      ...(hasOption(GUEST_LAYERS, character.layer) ? { layer: character.layer } : {}),
      room: hasOption(GUEST_ROOMS, character.room) ? character.room : initial.character.room,
      pet: hasOption(GUEST_PETS, character.pet) ? character.pet : initial.character.pet,
      theme: hasOption(GUEST_THEMES, character.theme) ? character.theme : initial.character.theme,
    },
    goals: { ...numbers, tasks: GUEST_TASKS.filter(task => tasks.includes(task.id)).map(task => task.id) },
  };
}

export function guestConfig(goals: GuestGoals): Config {
  return {
    goals: { calories: goals.calories, protein: goals.protein, water: goals.water, sleep: goals.hours, weight: goals.weight },
    tasks: GUEST_TASKS.filter(task => goals.tasks.includes(task.id)),
  };
}

export type GuestLog = Pick<PocketData, "entries" | "checks">;
export const EMPTY_GUEST_LOG: GuestLog = { entries: [], checks: [] };
export type GuestProfile = { setup: GuestSetup; log: GuestLog };

function isDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function normalizeLog(input: unknown): GuestLog {
  const stored = object(input);
  const rawEntries = Array.isArray(stored?.entries) ? stored.entries : [];
  const rawChecks = Array.isArray(stored?.checks) ? stored.checks : [];
  const entries = rawEntries.filter((item): item is Entry => {
    const entry = object(item);
    return !!entry && typeof entry.id === "string" && typeof entry.kind === "string" &&
      typeof entry.createdAt === "string" && isDate(entry.localDay) && !!object(entry.payload);
  });
  const checks = rawChecks.filter((item): item is Check => {
    const check = object(item);
    return !!check && isDate(check.localDay) && typeof check.taskId === "string" && typeof check.checked === "boolean";
  });
  return { entries, checks };
}

export function encodeGuestBackup(profile: GuestProfile): string {
  return JSON.stringify({ format: "pocket-sidekick", version: 1, ...profile });
}

export function decodeGuestBackup(text: string): GuestProfile | null {
  try {
    const data = object(JSON.parse(text));
    const log = object(data?.log);
    if (data?.format !== "pocket-sidekick" || data.version !== 1 ||
        !Array.isArray(log?.entries) || !Array.isArray(log.checks)) return null;
    const setup = normalizeSetup(data.setup);
    return setup ? { setup, log: normalizeLog(log) } : null;
  } catch {
    return null;
  }
}

export function readGuestProfile(): GuestProfile | null {
  try {
    const saved = window.localStorage.getItem(PROFILE_KEY);
    if (saved !== null) return decodeGuestBackup(saved);
    const setup = normalizeSetup(JSON.parse(window.localStorage.getItem(LEGACY_SETUP_KEY) ?? "null"));
    if (!setup) return null;
    const log = normalizeLog(JSON.parse(window.localStorage.getItem(LEGACY_LOG_KEY) ?? "null"));
    return { setup, log };
  } catch {
    return null;
  }
}

export function storeGuestProfile(profile: GuestProfile): boolean {
  try {
    window.localStorage.setItem(PROFILE_KEY, encodeGuestBackup(profile));
    return true;
  } catch {
    return false;
  }
}
