import { useId } from "react";
import { presetImage, optionImage, type GuestPreset, type GuestCharacter } from "../lib/pocket-guest";
import type { PetMotion, PetPose, PetTravel } from "../lib/pocket-motion";
import FIT from "./preset-fit.json";
import { CapArt, PresetClothes, WARDROBE_FIT } from "./preset-wardrobe";
import { isPresetGesture, PresetGesture, updatePresetGesture } from "./preset-gesture";

const HEIGHT = 288;
const GREETING = {
  bold: { cut: "M225 129 283 111 283 182 254 196 226 185 217 158Z", x: 246, y: 181 },
  skater: { cut: "M201 121 267 113 267 181 243 217 218 212 199 187Z", x: 224, y: 200 },
} as const;

export function PresetActor({ character, action }: { character: GuestCharacter; action: PetMotion }) {
  const { preset } = character;
  const id = useId();
  const [width, height, hip, center] = FIT[preset];
  const displayWidth = HEIGHT * width / height;
  const source = presetImage(preset);
  const image = <image href={source} width={width} height={height} className="pj-preset-frame" />;
  const greeting = preset === "bold" || preset === "skater" ? GREETING[preset] : undefined;
  return <g data-part="preset-actor" data-preset={preset}>
    <svg x={-displayWidth / 2} y={-HEIGHT} width={displayWidth} height={HEIGHT} viewBox={`0 0 ${width} ${height}`} overflow="visible">
      <defs>
        <clipPath id={id + "-right"}><path d={`M-1 ${hip - 24}H${center}V${height + 1}H-1Z`} /></clipPath>
        <clipPath id={id + "-left"}><path d={`M${center} ${hip - 24}H${width + 1}V${height + 1}H${center}Z`} /></clipPath>
        <clipPath id={id + "-top"}><path d={`M-1 -1H${width + 1}V${hip + 1}H-1Z`} /></clipPath>
        {greeting && <>
          <clipPath id={id + "-palm"}><path d={greeting.cut} /></clipPath>
          <clipPath id={id + "-body"}><path clipRule="evenodd" d={`M-1 -1H${width + 1}V${height + 1}H-1Z ${greeting.cut}`} /></clipPath>
        </>}
      </defs>
      <g data-part="preset-still">{image}</g>
      <g data-part="preset-stride" display="none">
        <g data-part="preset-right"><g clipPath={`url(#${id}-right)`}>{image}</g></g>
        <g data-part="preset-left"><g clipPath={`url(#${id}-left)`}>{image}</g></g>
        <g clipPath={`url(#${id}-top)`}>{image}</g>
      </g>
      {greeting && <g data-part="preset-greeting" display="none">
        <g clipPath={`url(#${id}-body)`}>{image}</g>
        <g data-part="preset-palm"><g clipPath={`url(#${id}-palm)`}>{image}</g></g>
      </g>}
      <PresetClothes character={character} />
      {isPresetGesture(action) && (!greeting || action !== "wave") && <PresetGesture character={character} action={action} />}
    </svg>
    {action === "food" && <g data-part="preset-prop" opacity="0">
      <image href={optionImage("burger-hd")}
        className="pj-preset-frame" x={-18} y={-28} width={36} height={48} />
    </g>}
  </g>;
}

export function PresetPillow({ character }: { character: GuestCharacter }) {
  const { preset } = character;
  const [width, , , , head] = FIT[preset];
  const [x, y, capWidth, capHeight] = WARDROBE_FIT[preset].cap;
  return <g transform="translate(79 356) rotate(-26)">
    <svg x={-44} y={-37} width={88} height={88 * head / width} viewBox={`0 0 ${width} ${head}`} overflow="hidden">
      <image href={presetImage(preset, "sleep")} width={width} height={head} className="pj-preset-frame" />
      {character.headwear && <svg x={x} y={Math.max(0, y)} width={capWidth} height={capHeight * .86} viewBox="0 0 160 88" preserveAspectRatio="none">
        <CapArt branded={character.headwear === "badbrgr"} cream={character.headwear === "cream"} />
      </svg>}
    </svg>
  </g>;
}

export function PresetDesk({ character }: { character: GuestCharacter }) {
  const { preset } = character;
  const [width, height, hip] = FIT[preset];
  const scale = .36;
  return <g data-part="work-head">
    <svg x={-width * scale / 2} y={-106} width={width * scale} height={hip * scale} viewBox={`0 0 ${width} ${hip}`} overflow="hidden">
      <image href={presetImage(preset)} width={width} height={height} className="pj-preset-frame" />
      <PresetClothes character={character} />
    </svg>
  </g>;
}

export function updatePresetActor(pieces: Record<string, SVGElement>, character: GuestCharacter, pose: PetPose,
  action: PetMotion, travel: PetTravel | null, seconds: number, reduced: boolean) {
  const { preset } = character;
  const actor = pieces["preset-actor"];
  if (!actor) return;
  const footwork = !reduced && pose.stand > .01 && (travel !== null || action === "walk" || action === "run");
  const stride = pieces["preset-stride"];
  const greeting = preset === "bold" || preset === "skater" ? GREETING[preset] : undefined;
  const wave = !!greeting && !reduced && action === "wave" && pose.prop > .02;
  const toggle = (element: SVGElement | undefined, visible: boolean) => {
    const display = visible ? "inline" : "none";
    if (element && element.getAttribute("display") !== display) element.setAttribute("display", display);
  };
  toggle(stride, footwork);
  toggle(pieces["preset-still"], !footwork && !wave);
  toggle(pieces["preset-greeting"], wave);
  if (wave && greeting) {
    const angle = Math.sin(seconds * 13) * pose.prop * 8;
    pieces["preset-palm"].setAttribute("transform", `rotate(${angle.toFixed(2)} ${greeting.x} ${greeting.y})`);
  }
  if (isPresetGesture(action)) updatePresetGesture(pieces, character, action, pose, seconds, reduced);
  if (footwork) {
    const [, height, hip, center] = FIT[preset];
    const length = height - hip + 24;
    const target = (foot: readonly [number, number], x: number, anchor: number) => {
      const reach = (foot[0] - x) * (height / HEIGHT);
      const angle = Math.max(-13, Math.min(13, -Math.atan2(reach, length) * 180 / Math.PI));
      const lift = Math.max(-19, Math.min(0, (foot[1] + 17) * 1.3));
      return `translate(0 ${lift.toFixed(1)}) rotate(${angle.toFixed(1)} ${anchor} ${hip - 17})`;
    };
    pieces["preset-right"].setAttribute("transform", target(pose.rightFoot, -33, center - 25));
    pieces["preset-left"].setAttribute("transform", target(pose.leftFoot, 28, center + 25));
  }
  const prop = pieces["preset-prop"];
  if (prop) {
    const amount = reduced ? 1 : pose.prop;
    const lift = 25 * amount;
    prop.setAttribute("opacity", amount.toFixed(2));
    prop.setAttribute("transform", `translate(45 ${-165 - lift})`);
  }
  const tilt = reduced ? 0 : action === "wave" ? Math.sin(seconds * 9) * pose.prop * 3 : pose.tilt * .35;
  const rise = reduced ? 0 : action === "cheer" || footwork ? pose.drop * .55 : Math.sin(seconds * 2.45) * .9;
  actor.setAttribute("transform", `translate(0 ${rise.toFixed(2)}) rotate(${tilt.toFixed(2)} 0 -24)`);
}
