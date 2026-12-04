import { optionImage, type GuestCharacter } from "../lib/pocket-guest";
import { BEDTIME_CLIPS, type PetMotion, type PetPose } from "../lib/pocket-motion";
import { WARDROBE_FIT, WARDROBE_INK } from "./preset-wardrobe";

const ACTIONS = ["wave", "brush", "rinse", "rub-eyes", "yawn", "drink", "workout"] as const;
type Gesture = typeof ACTIONS[number];

export function isPresetGesture(action: PetMotion): action is Gesture {
  return ACTIONS.some(gesture => gesture === action);
}

export function PresetGesture({ character, action }: { character: GuestCharacter; action: Gesture }) {
  const fit = WARDROBE_FIT[character.preset];
  const sleeve = character.layer ? (character.layer === "orange" ? "#d75c25" : "#303039") : fit.sleeve ?? fit.skin;
  return <g data-part="preset-gesture" opacity="0" strokeLinecap="round" strokeLinejoin="round">
    <path data-part="gesture-arm-edge" fill="none" stroke={WARDROBE_INK} strokeWidth="24" />
    <path data-part="gesture-arm-fill" fill="none" stroke={sleeve} strokeWidth="17" />
    <g data-part="gesture-grip">
      {action === "wave" || action === "rub-eyes" || action === "yawn" ?
        <path fill={fit.skin} stroke={WARDROBE_INK} strokeWidth="3.5"
          d="M-8 5q-7-7-11-14-3-7 2-9 4-1 8 6l1-17q0-5 4-5t4 6l1 10 2-15q1-5 5-4 4 1 3 5L9-18l4-9q2-4 6-2 3 2 1 6l-4 12 5-5q4-3 7 0 2 3-1 7L17 4q-6 8-17 7Z" /> :
        <path fill={fit.skin} stroke={WARDROBE_INK} strokeWidth="3.5" d="M-10 1q-4-8 3-12l15-2q9 1 9 9 0 8-8 10L0 9q-9 1-10-8Z" />}
      {action === "brush" && <g transform="translate(-5 -1)" stroke={WARDROBE_INK} strokeWidth="2">
        <rect x="-39" y="-3" width="51" height="7" rx="3.5" fill="#36a5da" />
        <rect x="-42" y="-6" width="19" height="10" rx="3" fill="#e4faff" />
        <path d="M-40-5h15m-10-1v4m5-4v4" stroke="#90c9ee" strokeWidth="1.7" />
      </g>}
      {action === "rinse" && <g fill="#b4edff" stroke="#286f95" strokeWidth="2">
        <path d="M21 9q-9 13-2 15 7 1 2-15zm16 5q-9 15-2 17 8 1 2-17z" />
      </g>}
      {action === "drink" && <image href={optionImage("bottle-hd")} x={-38} y={-27} width={48} height={27} />}
      {action === "workout" && <image href={optionImage("dumbbell-hd")} x={-23} y={-45} width={48} height={36} />}
    </g>
    {action === "yawn" && <g transform={`translate(${fit.mouth[0]} ${fit.mouth[1]})`}>
      <path fill="#492625" stroke={WARDROBE_INK} strokeWidth="3.5" d="M-18-6q7-14 21-11 12 3 12 16-3 15-15 15-15 0-18-20Z" />
      <path fill="#e18d78" d="M-9 7q11-8 18-5-4 9-18 5Z" />
    </g>}
  </g>;
}

export function updatePresetGesture(
  pieces: Record<string, SVGElement>, character: GuestCharacter, action: Gesture, pose: PetPose, seconds: number, reduced: boolean,
) {
  const gesture = pieces["preset-gesture"];
  if (!gesture) return;
  let reach = reduced ? 1 : pose.prop;
  if (!reduced && (action === "brush" || action === "rinse" || action === "rub-eyes" || action === "yawn")) {
    const progress = seconds * 1000 / BEDTIME_CLIPS[action].duration;
    reach = Math.max(0, Math.min(1, progress * 6, (1 - progress) * 6));
  }
  gesture.setAttribute("opacity", String(Math.min(1, reach * 2.5)));
  const { shoulder: [sx, sy], mouth: [mx, my] } = WARDROBE_FIT[character.preset];
  const pulse = reduced ? 0 : Math.sin(seconds * (action === "brush" ? 21 : 12));
  const targets: Record<Gesture, readonly [number, number, number]> = {
    wave: [sx + 44, sy - 53, 8 + pulse * 15],
    brush: [mx + 28 + pulse * 5, my + 3, -4 + pulse * 5],
    rinse: [mx + 18, my + 23, 16 + pulse * 9],
    "rub-eyes": [mx + 9, my - 13 + pulse * 3, -28],
    yawn: [sx + 49, sy - 109, 18],
    drink: [mx + 29, my + 3, -29],
    workout: [sx + 43, sy - 6 + pulse * 33, 13],
  };
  const [targetX, targetY, angle] = targets[action];
  const x = sx + 13 + (targetX - sx - 13) * reach;
  const y = sy + 40 + (targetY - sy - 40) * reach;
  const elbowX = sx + 22 + 20 * reach;
  const elbowY = sy + 41 - (action === "yawn" ? 56 : 12) * reach;
  const armPath = `M${sx} ${sy}Q${elbowX.toFixed(1)} ${elbowY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  pieces["gesture-arm-edge"].setAttribute("d", armPath);
  pieces["gesture-arm-fill"].setAttribute("d", armPath);
  pieces["gesture-grip"].setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
}
