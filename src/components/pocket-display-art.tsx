import type { ReactNode } from "react";

export type SymbolName = "food" | "water" | "brush" | "move" | "rest" | "settings" | "scale" | "flame" | "diary";

const marks: Record<SymbolName, ReactNode> = {
  food: <>
    <path d="M5 14v-3h3V8h5V5h10v3h5v3h3v3v3H5v-3Zm-2 6h30m-26 0v3H4v3h3v4h22v-4h3v-3h-3v-3" />
    <path d="M12 11h1m5-2h1m4 3h1M6 25h23" />
  </>,
  water: <><path d="M18 3v3h-3v4h-3v4H9v4H7v6h2v4h3v3h12v-3h3v-4h2v-6h-2v-4h-3v-4h-3V6h-3Zm-6 19v3h3v2" /></>,
  brush: <><path d="M7 7h4V4h6v3h4V4h5v3h4v8h-3l-2 9v5h-5l-1-7h-3l-1 7h-5v-5l-2-8H5V8h2Z" /><path d="m11 9 4 2h5" /></>,
  move: <><path d="M3 12h4V9h5v7h12V9h5v3h4v12h-4v3h-5v-7H12v7H7v-3H3Z" /><path d="M7 12v12m22-12v12" /></>,
  rest: <><path d="M3 15v14m30-9v9M3 25h30V18h-3v-3H12v6H3" /><path d="M7 15h5v6H7m8-14h5l-5 5h5m5-8h6l-6 6h6" /></>,
  settings: <><path d="M15 4h6v4h4l3-3 4 4-3 3v3h4v6h-4v4l3 3-4 4-3-3h-4v4h-6v-4h-4l-3 3-4-4 3-3v-4H3v-6h4v-3L4 9l4-4 3 3h4Z" /><path d="M14 14h8v8h-8Z" /></>,
  scale: <><path d="M6 6h24v3h2v20h-3v3H7v-3H4V9h2Z" /><path d="M11 12h14v8H11Zm7 5 3-3" /></>,
  flame: <><path d="M18 3v6h5v6h4v-4h3v7h3v7h-3v4h-5v3H11v-3H6v-4H3v-7h3v-4h4v4h3v-7h3V7h2Z" /><path d="M14 28v-8h3v-3h3v4h3v7" /></>,
  diary: <><path d="M8 4h19v3h3v25H8Zm-3 7h6m-6 6h6m-6 6h6m4-10h9m-9 6h9m-9 6h7" /></>,
};

export function PocketIcon({ name }: { name: SymbolName }) {
  return <svg viewBox="0 0 36 36" width="30" height="30" className="hd-icon" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="square">{marks[name]}</svg>;
}

type FoodArt = "breakfast" | "meal" | "glass" | "bottle";

const bites: Record<FoodArt, ReactNode> = {
  breakfast: <>
    <path fill="#d4864d" d="M29 12q-2-7 8-10l11 2q12 3 9 12l-5 21-21-2Z" /><path fill="#ecc083" d="M31 12q-1-6 8-7l9 2q7 3 7 7l-5 19-17-2Z" />
    <path fill="#f4ecd4" d="M7 22q4-5 10-2 4-10 12-5 9-1 10 11l-2 6q-11 7-22 5L5 33q-3-6 2-11Z" /><path fill="#f5a82e" d="M13 24q6-3 10 1 4 5-3 7-5 2-9-2-1-4 2-6Zm13-7q5-4 9 0t-1 6q-8 4-10 0-1-4 2-6Z" stroke="#bd6b27" />
  </>,
  meal: <>
    <path fill="#343b35" d="M5 18h54q-3 23-25 23-25 0-29-23Z" /><path fill="#faf1cb" d="M4 18q1-12 30-13 21 1 25 13-3 12-27 13Q6 29 4 18Z" />
    <path fill="#8caa62" d="M9 15l3-5 7 2 2-4 6 4 5-3 3 4-7 5-12 2Z" /><path fill="#e39653" d="M14 22q7-12 22-12 17 7 14 13-10 7-29 4Z" /><path d="m23 20 6-6m2 9 7-7m1 7 5-4" stroke="#903d2c" fill="none" />
  </>,
  glass: <>
    <path fill="#f1ecce" d="M16 8h30l-4 33H20Z" /><path fill="#fff7df" d="M16 9q15 5 30-1l-2 8q-14 5-27 0Z" /><path d="m19 19 3 18m16-14-2 13" stroke="#bbb48e" fill="none" />
  </>,
  bottle: <>
    <path fill="#8eccd4" d="M24 8h16v7l6 4v20l-3 3H20l-3-3V19l7-4Z" /><path fill="#486266" d="M23 3h18v7H23Z" /><path fill="#f5ecd1" d="M19 22q10 2 25 0v13q-10 4-25 0Z" />
    <path fill="#4c9fb9" d="M32 23q-6 7-4 10 3 4 7 0 3-3-3-10Z" stroke="#3b6b70" />
  </>,
};

export function PocketFoodArt({ kind }: { kind: FoodArt }) {
  return <svg viewBox="0 0 64 44" width="52" height="36" aria-hidden="true" focusable="false" stroke="#252a1f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{bites[kind]}</svg>;
}
