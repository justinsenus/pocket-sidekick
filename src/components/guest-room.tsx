import { optionImage, type GuestCharacter, type GuestRoom } from "../lib/pocket-guest";
import { PocketRoomArt } from "./pocket-room-art";

const ROOM_STYLE: Record<GuestRoom, { filter: string; wall: string; edge: string }> = {
  classic: { filter: "hue-rotate(-32deg) saturate(.88)", wall: "#f0cc91", edge: "#785137" },
  sports: { filter: "hue-rotate(-39deg) saturate(.95)", wall: "#f1bf81", edge: "#83512f" },
  gamer: { filter: "hue-rotate(135deg) saturate(.95) brightness(.82)", wall: "#273355", edge: "#6683c3" },
  nature: { filter: "hue-rotate(26deg) saturate(1.14)", wall: "#deebae", edge: "#577348" },
  city: { filter: "hue-rotate(180deg) saturate(.5)", wall: "#8580a1", edge: "#513f67" },
  chill: { filter: "hue-rotate(201deg) saturate(.93)", wall: "#664377", edge: "#322942" },
};

function SceneArt({ room, wall, edge }: { room: GuestRoom; wall: string; edge: string }) {
  return <g transform="translate(273 33)" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="6" width="211" height="125" rx="10" fill="#231b26" opacity=".23" />
    <rect width="211" height="125" rx="10" fill={wall} stroke={edge} strokeWidth="5" />
    <rect x="9" y="9" width="193" height="107" rx="6" fill="none" stroke={edge} opacity=".65" strokeWidth="2.5" />
    {room === "classic" && <g stroke={edge} strokeWidth="5" fill="none">
      <path d="M41 92 83 52l27 26 25-19 34 32M88 24v13m-7-6h14m44-3v15m-8-8h16" />
      <path d="M49 101h113" stroke="#ab7450" strokeWidth="3" />
    </g>}
    {room === "sports" && <g>
      <rect x="71" y="23" width="70" height="41" rx="4" fill="#fff0d4" stroke="#a64d35" strokeWidth="4" />
      <path d="M78 63h56l-10 28H89Z" fill="#ffefcb" stroke="#70473b" strokeWidth="3" />
      <path d="m90 66 8 25m22-25-8 25M83 73h45m-42 8h38" stroke="#986848" strokeWidth="2" />
      <path d="M78 63h56" stroke="#ed692e" strokeWidth="8" />
    </g>}
    {room === "gamer" && <g fill="none" stroke="#6fe9f6" strokeWidth="4">
      <path d="M35 65h29l14-20 16 37 17-46 17 29h48" /><path d="M69 99h72m-34-72h.1" stroke="#c28aff" />
      <circle cx="39" cy="65" r="6" fill="#273355" /><circle cx="170" cy="65" r="6" fill="#273355" />
    </g>}
    {room === "nature" && <g stroke="#426c44" strokeWidth="5" fill="none">
      <path d="M102 98Q100 57 145 32m-41 43Q69 75 63 40q33 0 41 35Zm8-10q1-32 35-43 7 31-35 43Z" fill="#8db66c" />
      <path d="M55 96h100" />
    </g>}
    {room === "city" && <g>
      <circle cx="149" cy="38" r="19" fill="#fcdfa0" />
      <path d="M19 111V75h25V58h25v20h23V49h25V27h7v22h10v30h19V60h26v22h15v29Z" fill="#514364" />
      <path d="M51 67h8m41-3h7m11 2h6m-24 15h8m50-10h12m-9 15h10" stroke="#f2cb8a" strokeWidth="3" />
    </g>}
    {room === "chill" && <g>
      <circle cx="122" cy="62" r="39" fill="#f6a297" />
      <path d="M23 65h164m-157 13h157m-142 14h142m-124 15h119" stroke={wall} strokeWidth="4" />
      <path d="M58 106q15-33 2-60m0 0Q35 30 28 49m32-3q-13-24-25-12m25 12q13-21 27-13m-27 13q22-4 27 12" fill="none" stroke={edge} strokeWidth="6" />
    </g>}
  </g>;
}

export function PocketScene({ night, guest, room, companionX = 462, bedding = true }: {
  night: boolean; guest?: GuestCharacter; room?: GuestRoom; companionX?: number; bedding?: boolean;
}) {
  const background = guest?.room ?? room;
  if (!background) return <PocketRoomArt night={night} bedding={bedding} />;
  const { filter, wall, edge } = ROOM_STYLE[background];
  return <>
    <g style={{ filter }}><PocketRoomArt night={night} bedding={bedding} /></g>
    <g aria-hidden="true" opacity={night ? .7 : 1}><SceneArt room={background} wall={wall} edge={edge} /></g>
    {guest && guest.pet !== "none" && <g className="pj-room-pet" aria-hidden="true">
      <ellipse cx={companionX + 40} cy="447" rx="35" ry="6" fill="#2d2625" opacity=".25" />
      <image href={optionImage(guest.pet)} x={companionX} y={386} width={79} height={62} />
    </g>}
  </>;
}
