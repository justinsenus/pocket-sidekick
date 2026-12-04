"use client";

import { memo, useEffect, useRef } from "react";
import { petPose, type PetMode, type PetMotion, type PetPose, type PetTravel } from "../lib/pocket-motion";
import type { Mood } from "../lib/pocket";
import type { GuestCharacter } from "../lib/pocket-guest";
import { JS_MONOGRAM } from "./justin-ink";
import { PocketRoomBlanket } from "./pocket-room-art";
import { PresetActor, PresetDesk, PresetPillow, updatePresetActor } from "./preset-actor";

const INK = "#1a1717";
const STROKE = { stroke: INK, strokeWidth: 4.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function PocketMark({ x = 0, y = 0, width = 32, height = 22, fill = "currentColor" }: {
  x?: number; y?: number; width?: number; height?: number; fill?: string;
}) {
  return <svg x={x} y={y} width={width} height={height} viewBox={JS_MONOGRAM.viewBox} aria-hidden="true"><path fill={fill} d={JS_MONOGRAM.d} fillRule="evenodd" /></svg>;
}

const Bed = memo(function Bed({ guest }: { guest: GuestCharacter }) {
  return <g data-part="bed" opacity="0">
    <g data-part="head-on-pillow" opacity="0">
      <PresetPillow character={guest} />
    </g>
    <g data-part="quilt"><PocketRoomBlanket /></g>
    <g data-part="dream" opacity="0" fill="none" stroke="#f6efb8" strokeWidth="3.5" strokeLinecap="square" strokeLinejoin="round">
      <path d="M113 320h12l-12 11h12m10-33h18l-17 17h17" />
    </g>
  </g>;
});

const Desk = memo(function Desk({ guest }: { guest: GuestCharacter }) {
  return <g data-part="desk" opacity="0">
    <g transform="translate(607 357)">
      <ellipse cy="83" rx="47" ry="7" fill="#334227" opacity=".34" />
      <path d="M0 54v23m0-4-31 13m31-13 33 12M0 76v12" fill="none" stroke="#252c23" strokeWidth="6" strokeLinecap="round" />
      <circle cx="-31" cy="85" r="4.5" fill="#263528" /><circle cx="32" cy="85" r="4.5" fill="#263528" />
      <PresetDesk character={guest} />
      <path {...STROKE} fill="#3c433a" d="M-30 12q4-11 31-11 24 0 32 11l4 38Q21 66-2 66q-28-2-38-14Z" />
      <path d="M-26 16q25-10 51 0m-54 33q26 14 60-1" fill="none" stroke="#788563" strokeWidth="3" strokeLinecap="round" />
    </g>
  </g>;
});

function applyPose(elements: Record<string, SVGElement>, pose: PetPose, seconds: number, action: PetMotion, reduced: boolean) {
  const set = (id: string, value: string) => elements[id]?.setAttribute("transform", value);
  const alpha = (id: string, value: number) => elements[id]?.setAttribute("opacity", value.toFixed(3));
  if (pose.stand > 0) {
    set("location", `translate(${pose.x.toFixed(2)} ${pose.y.toFixed(2)}) scale(${pose.size.toFixed(3)})`);
  }
  alpha("location", pose.stand);
  alpha("bed", pose.bed);
  alpha("desk", pose.desk);
  const breath = reduced ? 0 : Math.sin(seconds * 2.55);
  const arriving = pose.tuck > 0;
  alpha("head-on-pillow", 1);
  const settle = arriving ? 1 - pose.tuck : 0;
  set("head-on-pillow", `translate(0 ${(-10 * settle).toFixed(2)}) rotate(${(breath * .9 + 13 * settle).toFixed(2)} 79 360)`);
  const pull = arriving ? Math.sin(Math.PI * pose.tuck) : 0;
  const blanketX = -pull * 9;
  const blanketY = arriving ? pull * -12 : (-1 + breath * 1.3) * pose.bed;
  set("quilt", `translate(${blanketX.toFixed(2)} ${blanketY.toFixed(2)})`);
  set("dream", `translate(${(pose.fx * 6).toFixed(2)} ${(-pose.fx * 23).toFixed(2)})`);
  alpha("dream", pose.bed * (arriving ? 0 : reduced ? 1 : Math.sin(pose.fx * Math.PI)));
  if (pose.desk > 0) {
    set("keys-left", `translate(0 ${(reduced ? 0 : Math.sin(seconds * 9) * 2.5).toFixed(2)})`);
    set("keys-right", `translate(0 ${(reduced ? 0 : Math.sin(seconds * 9 + 2) * 2.4).toFixed(2)})`);
    set("work-head", `rotate(${(breath * 2).toFixed(2)} 0 -40)`);
  }
  set("reaction-fx", `translate(0 ${(breath * 6).toFixed(2)})`);
  alpha("reaction-fx", pose.fx * pose.stand);
  const spark = action === "cheer" || action === "wave" || action === "workout";
  elements.spark?.setAttribute("display", spark ? "inline" : "none");
  elements.bubbles?.setAttribute("display", action === "drink" || action === "brush" ? "inline" : "none");
}

export const PocketPet = memo(function PocketPet({ mode, mood, action, travel, replay, guest }: {
  mode: PetMode; mood: Mood; action: PetMotion; travel: PetTravel | null; replay: number; guest: GuestCharacter;
}) {
  const frame = useRef<SVGGElement>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const pieces = Object.fromEntries(Array.from(element.querySelectorAll<SVGElement>("[data-part]"), (part) => [part.dataset.part!, part]));
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let previousFrame = 0;
    let id = 0;
    let shown = true;
    const start = performance.now();
    const draw = (now: number) => {
      const seconds = (now - start) / 1000;
      const reduced = motionPreference.matches;
      const pose = petPose({ mode, mood, action, travel, seconds, reduced, bedtimeArt: true });
      applyPose(pieces, pose, seconds, action, reduced);
      updatePresetActor(pieces, guest, pose, action, travel, seconds, reduced);
    };
    const tick = (now: number) => {
      id = 0;
      if (now - previousFrame >= 27) { draw(now); previousFrame = now; }
      if (!motionPreference.matches && shown && !document.hidden) id = requestAnimationFrame(tick);
    };
    const updateActivity = () => {
      cancelAnimationFrame(id);
      id = 0;
      if (document.hidden || !shown) return;
      draw(performance.now());
      if (!motionPreference.matches) id = requestAnimationFrame(tick);
    };
    updateActivity();
    const bounds = element.ownerSVGElement;
    const observer = bounds && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      updateActivity();
    }) : null;
    if (observer && bounds) observer.observe(bounds);
    document.addEventListener("visibilitychange", updateActivity);
    motionPreference.addEventListener("change", updateActivity);
    return () => {
      cancelAnimationFrame(id);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateActivity);
      motionPreference.removeEventListener("change", updateActivity);
    };
  }, [mode, mood, action, travel, replay, guest]);

  return <g ref={frame} aria-hidden="true" data-motion={travel ? "walk" : mode === "idle" ? action : mode}>
    <Desk guest={guest} />
    <Bed guest={guest} />
    <g data-part="location" transform="translate(378 457)" opacity={mode === "idle" || travel ? 1 : 0}>
      <ellipse cy="4" cx="6" rx="61" ry="8" fill="#405133" opacity=".31" />
      <PresetActor key={guest.preset} character={guest} action={action} />
      <g data-part="reaction-fx" opacity="0">
        <g data-part="spark" fill="#ffbe5d" stroke="#5f572e" strokeWidth="1.7">
          <path d="M-81-353h5v7h7v5h-7v7h-5v-7h-7v-5h7Zm139-26h6v9h9v5h-9v8h-6v-8h-8v-5h8Z" />
          <path d="m-53-381-6-9m109 32 8 3" fill="none" stroke="#8a6534" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="bubbles" fill="#e4efc4" stroke="#668566" strokeWidth="1.5">
          <circle cx="43" cy="-310" r="5" /><circle cx="54" cy="-324" r="3" /><circle cx="45" cy="-334" r="2" />
        </g>
      </g>
    </g>
  </g>;
});
