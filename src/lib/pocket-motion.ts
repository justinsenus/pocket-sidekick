import type { Mood, PetActivity } from "./pocket";

type PocketFace = "smile" | "grin" | "tired" | "hungry" | "sip" | "bite" | "focus" | "sleep";

export type PetMode = PetActivity["mode"];
export type PetMotion = "idle" | "wave" | "cheer" | "food" | "drink" | "brush" | "rinse" | "rub-eyes" | "yawn" | "workout" | "sleep" | "blink" | "walk" | "run" | "stretch" | "tired" | "checkin";
export type PetTravel = { from: PetMode; to: PetMode };
export type Point = readonly [x: number, y: number];

export const REACTION_MS = 2800;
export const TRAVEL_MS = 2280;
export const BEDTIME_CLIPS = {
  brush: { label: "Brushing", duration: 1860 },
  rinse: { label: "Rinsing", duration: 880 },
  "rub-eyes": { label: "Rubbing eyes", duration: 810 },
  yawn: { label: "Yawning", duration: 1120 },
} as const;
export const BEDTIME_ORDER = ["brush", "rinse", "rub-eyes", "yawn"] as const;
export type BedtimeMotion = typeof BEDTIME_ORDER[number];
export const SHOULDERS = { right: [-40, -244], left: [41, -242] } as const;
const HIPS = { right: -22, left: 22, height: -154 } as const;
export const ARM = { upper: 53, lower: 51 } as const;
export const PELVIS_Y = HIPS.height;

const POCKET_RIGHT: Point = [-48, -147];
const POCKET_LEFT: Point = [40, -166];
const FOOT_RIGHT: Point = [-33, -17];
const FOOT_LEFT: Point = [28, -17];

type Spot = { x: number; y: number; size: number };
const SPOTS: Record<PetMode, Spot> = {
  idle: { x: 378, y: 457, size: 1.015 },
  sleep: { x: 180, y: 430, size: .83 },
  work: { x: 608, y: 445, size: .80 },
};

export type PetPose = Spot & {
  drop: number;
  shift: number;
  tilt: number;
  head: number;
  rightHand: Point;
  leftHand: Point;
  rightFoot: Point;
  leftFoot: Point;
  rightPitch: number;
  leftPitch: number;
  stride: number;
  kneeFlex: number;
  face: PocketFace;
  stand: number;
  bed: number;
  tuck: number;
  desk: number;
  fx: number;
  prop: number;
};

const radians = 180 / Math.PI;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (n: number) => n * n * (3 - 2 * n);
const span = (value: number, start: number, end: number) => smooth(clamp((value - start) / (end - start)));
const between = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function defaultPose(mode: PetMode): PetPose {
  return {
    ...SPOTS[mode], drop: 0, shift: 3.5, tilt: -1.7, head: 2.4,
    rightHand: POCKET_RIGHT, leftHand: POCKET_LEFT,
    rightFoot: FOOT_RIGHT, leftFoot: FOOT_LEFT, rightPitch: 0, leftPitch: 0, stride: 0, kneeFlex: 0,
    face: "smile", stand: mode === "idle" ? 1 : 0, bed: mode === "sleep" ? 1 : 0,
    tuck: 0, desk: mode === "work" ? 1 : 0, fx: 0, prop: 0,
  };
}

/** Find two joint angles that place the hand or foot at its target. */
export function joints(anchor: Point, target: Point, upper: number, lower: number, bend: number) {
  const dx = target[0] - anchor[0];
  const dy = target[1] - anchor[1];
  const distance = clamp(Math.hypot(dx, dy), Math.abs(upper - lower) + .1, upper + lower - .1);
  const direction = Math.atan2(-dx, dy);
  const shoulder = Math.acos(clamp((upper * upper + distance * distance - lower * lower) / (2 * upper * distance), -1, 1));
  const elbow = Math.acos(clamp((distance * distance - upper * upper - lower * lower) / (2 * upper * lower), -1, 1));
  return [(direction + bend * shoulder) * radians, -bend * elbow * radians] as const;
}

const STEP_REACH = 55;
const PLANTED_PART = .60;

function footstep(cycles: number, offset: number, start: Point, direction: number, gait: number) {
  const phase = (cycles + offset) % 1;
  const swing = clamp((phase - PLANTED_PART) / (1 - PLANTED_PART));
  const reach = phase < PLANTED_PART ? .5 - phase / PLANTED_PART : smooth(swing) - .5;
  const lift = Math.sin(swing * Math.PI);
  const foot: Point = [start[0] + reach * STEP_REACH * direction * gait, start[1] - lift * 15 * gait];
  return { foot, pitch: direction * gait * (9 * Math.sin(swing * 2 * Math.PI) - 4 * lift) };
}

export function petLeg(pose: PetPose, side: "left" | "right") {
  const tilt = pose.tilt / radians;
  const hip: Point = [
    pose.shift + HIPS[side] * Math.cos(tilt),
    HIPS.height + pose.drop + HIPS[side] * Math.sin(tilt),
  ];
  const near = side === "right";
  const ankle = near ? pose.rightFoot : pose.leftFoot;
  const lift = Math.max(0, -17 - ankle[1] + Math.min(0, pose.drop));
  const knee: Point = [
    mix(hip[0], ankle[0], .53) + (near ? 1.25 : -.6) + pose.stride * (5 + lift * .26) + pose.kneeFlex,
    mix(hip[1], ankle[1], near ? .532 : .54) - lift * .08,
  ];
  return { hip, knee, ankle, pitch: near ? pose.rightPitch : pose.leftPitch };
}

function travelPose(travel: PetTravel, seconds: number, bedtimeArt: boolean): PetPose {
  const from = SPOTS[travel.from], to = SPOTS[travel.to];
  const t = clamp(seconds / (TRAVEL_MS / 1000));
  const leavingFurniture = travel.from !== "idle";
  const landingAtFurniture = travel.to !== "idle";
  const moveFrom = leavingFurniture ? .18 : .025;
  const tuckingIn = bedtimeArt && travel.to === "sleep";
  const moveTo = tuckingIn ? .68 : landingAtFurniture ? .79 : .965;
  const progression = span(t, moveFrom, moveTo);
  const away = leavingFurniture ? span(t, .04, .20) : 1;
  const arriving = tuckingIn ? span(t, .68, .80) : landingAtFurniture ? span(t, .81, .99) : 0;
  const tuck = tuckingIn ? clamp((t - .70) / .30) : 0;
  const gait = span(t, moveFrom, moveFrom + .12) * (1 - span(t, moveTo - .12, moveTo));
  const dir = Math.sign(to.x - from.x);
  const size = mix(from.size, to.size, progression);
  const distance = Math.abs(to.x - from.x) * progression;
  // Advance the step with distance, so a planted shoe stays put as the body passes it.
  const stepCycle = distance * PLANTED_PART / (STEP_REACH * size);
  const cadence = stepCycle * 2 * Math.PI;
  const armSwing = Math.sin(cadence) * 16 * dir * gait;
  const rightStep = footstep(stepCycle, 0, FOOT_RIGHT, dir, gait);
  const leftStep = footstep(stepCycle, .5, FOOT_LEFT, dir, gait);
  const settling = (1 - away) + arriving;
  return {
    ...defaultPose("idle"), x: mix(from.x, to.x, progression), y: mix(from.y, to.y, progression),
    size, shift: 3.5 * (1 - gait), drop: (2 - Math.sin(cadence * 2) * 2.4) * gait + settling * 25,
    tilt: dir * (4 * gait + settling * 6), head: dir * 3.5 * gait - settling * 5,
    stride: dir * gait, kneeFlex: dir * settling * 15, rightPitch: rightStep.pitch, leftPitch: leftStep.pitch,
    rightHand: [-47 + armSwing, -147 + settling * 13], leftHand: [47 - armSwing, -146 + settling * 12],
    rightFoot: rightStep.foot, leftFoot: leftStep.foot,
    face: travel.to === "sleep" ? "hungry" : "focus", stand: away * (1 - arriving),
    bed: travel.from === "sleep" ? 1 - away : travel.to === "sleep" ? arriving : 0,
    tuck,
    desk: travel.from === "work" ? 1 - away : travel.to === "work" ? arriving : 0,
  };
}

function idlePose(mood: Mood, time: number): PetPose {
  const beat = time % 9.6;
  const breath = Math.sin(time * 2.45);
  const stretch = span(beat, 5.2, 5.9) * (1 - span(beat, 7.05, 7.9));
  const blink = [1.72, 4.19, 8.8].some((start) => beat >= start && beat < start + .115);
  const base = {
    ...defaultPose("idle"), drop: breath * .85, shift: 3.5 + Math.sin(time * 1.1) * 1.2,
    head: 2.3 + breath * 1.2, tilt: -1.7 + Math.sin(time * 1.1) * 1.15,
  };
  if (mood === "tired") return {
    ...base, drop: 3.5 + breath * .8, tilt: 4 + stretch * 2,
    head: 6 + stretch * 10, face: blink ? "sleep" : stretch > .37 ? "tired" : "hungry",
    rightHand: between(POCKET_RIGHT, [-7, -284], stretch * .82),
    leftHand: between(POCKET_LEFT, [43, -143], stretch), fx: stretch * .75,
  };
  if (mood === "hungry" || mood === "weak") return {
    ...base, head: 3 + stretch * 8, drop: 1.8 + breath * .8, face: blink ? "sleep" : "hungry",
    rightHand: between(POCKET_RIGHT, [9 + Math.sin(time * 6) * 8, -185], stretch),
  };
  if (mood === "thirsty") return {
    ...base, head: -3 - stretch * 6, face: blink ? "sleep" : stretch > .25 ? "sip" : "hungry",
    leftHand: between(POCKET_LEFT, [28, -252], stretch * .8), fx: stretch * .7,
  };
  if (mood === "frustrated") return {
    ...base, face: blink ? "sleep" : "focus", tilt: 3 * Math.sin(time * 1.7), head: stretch * 9,
    leftFoot: [FOOT_LEFT[0], FOOT_LEFT[1] - Math.max(0, Math.sin(time * 11)) * stretch * 6],
    rightHand: between(POCKET_RIGHT, [-41, -175], stretch),
  };
  const hop = mood === "happy" ? Math.max(0, Math.sin((beat - 5.7) * 6)) * stretch : 0;
  return {
    ...base, face: blink ? "sleep" : mood === "happy" ? "grin" : "smile",
    drop: base.drop - hop * 11, rightFoot: [FOOT_RIGHT[0], FOOT_RIGHT[1] - hop * 11],
    leftFoot: [FOOT_LEFT[0], FOOT_LEFT[1] - hop * 11],
    rightHand: between(POCKET_RIGHT, [-57, -180], stretch * .65), head: base.head - stretch * 4,
  };
}

function reactionPose(action: Exclude<PetMotion, "idle">, seconds: number): PetPose {
  const t = clamp(seconds / (REACTION_MS / 1000));
  const reach = span(t, .02, .25) * (1 - span(t, .75, .99));
  const pulse = Math.sin(seconds * 13);
  const base = { ...defaultPose("idle"), prop: reach, fx: span(t, .24, .37) * (1 - span(t, .65, .94)) };
  if (action === "food") return {
    ...base, drop: Math.sin(seconds * 9) * reach * 2, head: 4 * reach, tilt: 1 - reach * 2,
    rightHand: between(POCKET_RIGHT, [26 + pulse * 2, -251 + pulse * 3], reach),
    face: reach > .65 ? pulse > -.28 ? "bite" : "smile" : "grin",
  };
  if (action === "drink") return {
    ...base, head: -10 * reach, tilt: -3 * reach,
    rightHand: between(POCKET_RIGHT, [38, -243 + pulse * 1.8], reach), face: reach > .6 ? "sip" : "smile",
  };
  if (action === "brush") return {
    ...base, head: 2 * reach + pulse * reach, tilt: -1.7 * reach,
    rightHand: between(POCKET_RIGHT, [-13 + pulse * 7, -257 + pulse * 2], reach), face: reach > .68 ? "bite" : "grin",
  };
  if (action === "rinse" || action === "rub-eyes" || action === "yawn") {
    return { ...base, face: action === "rinse" ? "focus" : "tired", drop: reach * 3 };
  }
  if (action === "workout") {
    const curl = (Math.cos(seconds * Math.PI * 2.25 - Math.PI) + 1) * .5;
    return {
      ...base, head: -2 * reach, tilt: Math.sin(seconds * 5) * 2 * reach, drop: curl * reach * 4, face: reach > .45 ? "focus" : "grin",
      rightHand: between(POCKET_RIGHT, [-58, -151 - curl * 72], reach),
      leftHand: between(POCKET_LEFT, [59, -150 - (1 - curl) * 71], reach),
    };
  }
  if (action === "blink") return { ...base, face: seconds % .9 < .23 ? "sleep" : "smile" };
  if (action === "walk" || action === "run") {
    const running = action === "run";
    const cycle = seconds * (running ? 2.7 : 1.6);
    const swing = Math.sin(cycle * Math.PI * 2);
    const gait = footstep(cycle, 0, FOOT_RIGHT, 1, running ? 1.5 : 1);
    const other = footstep(cycle, .5, FOOT_LEFT, 1, running ? 1.5 : 1);
    const rise = Math.abs(Math.sin(cycle * Math.PI * 2)) * (running ? 10 : 3);
    return { ...base, x: base.x + (t - .5) * (running ? 106 : 65), drop: -rise, tilt: running ? 6 : 3, head: -3,
      rightFoot: [gait.foot[0], gait.foot[1] - rise], leftFoot: [other.foot[0], other.foot[1] - rise],
      rightPitch: gait.pitch, leftPitch: other.pitch, stride: 1, rightHand: [-47 - swing * 17, -151 - Math.max(swing, 0) * 22],
      leftHand: [47 + swing * 17, -152 - Math.max(-swing, 0) * 22] };
  }
  if (action === "checkin") return { ...base, face: "focus", tilt: 2 * reach, head: 4 * reach,
    leftHand: between(POCKET_LEFT, [30, -210], reach) };
  if (action === "stretch") return { ...base, face: "grin", tilt: 10 * reach, head: 7 * reach,
    rightHand: between(POCKET_RIGHT, [-62, -333], reach), leftHand: between(POCKET_LEFT, [52, -187], reach) };
  if (action === "sleep" || action === "tired") return {
    ...base, drop: reach * 4, head: reach * 7, tilt: 3 * reach, face: reach > .5 ? "tired" : "smile",
    rightHand: between(POCKET_RIGHT, [-7, -285], reach * .83),
  };
  const jump = action === "cheer" ? Math.max(0, Math.sin((t - .18) * Math.PI * 5.2)) * reach * 24 : 0;
  return {
    ...base, drop: -jump, tilt: -4 * reach, head: 5 * reach, face: "grin",
    rightHand: between(POCKET_RIGHT, [-91 + pulse * (action === "wave" ? 11 : 3), -293 + pulse * 6], reach),
    leftHand: between(POCKET_LEFT, action === "wave" ? [29, -160] : [80, -269], reach),
    rightFoot: [FOOT_RIGHT[0] - jump * .22, FOOT_RIGHT[1] - jump],
    leftFoot: [FOOT_LEFT[0] + jump * .23, FOOT_LEFT[1] - jump],
  };
}

export function petPose({ mode, mood, action, travel, seconds, reduced = false, bedtimeArt = false }: {
  mode: PetMode; mood: Mood; action: PetMotion; travel: PetTravel | null; seconds: number; reduced?: boolean; bedtimeArt?: boolean;
}): PetPose {
  if (travel && !reduced) return travelPose(travel, seconds, bedtimeArt);
  if (mode !== "idle") return { ...defaultPose(mode), fx: reduced ? 0 : (seconds % 3.1) / 3.1 };
  if (action !== "idle") return reactionPose(action, reduced ? 1.16 : seconds);
  return idlePose(mood, reduced ? 0 : seconds);
}
