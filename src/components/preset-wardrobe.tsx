import { CHARACTER_ART, type GuestCharacter, type GuestPreset } from "../lib/pocket-guest";

type Box = readonly [x: number, y: number, width: number, height: number];
type Fit = {
  cap: Box;
  top: Box;
  shoulder: readonly [number, number];
  mouth: readonly [number, number];
  skin: string;
  sleeve: string | null;
};

export const WARDROBE_FIT: Record<GuestPreset, Fit> = {
  athlete:    { cap: [106, 13, 148, 76], top: [89, 161, 176, 132], shoulder: [227, 181], mouth: [211, 126], skin: "#ffc286", sleeve: null },
  bold:       { cap: [100, 15, 155, 78], top: [47, 159, 216, 159], shoulder: [208, 187], mouth: [180, 126], skin: "#d58b51", sleeve: "#e37929" },
  chill:      { cap: [41, -3, 174, 88], top: [57, 160, 194, 164], shoulder: [193, 177], mouth: [171, 126], skin: "#ffc18a", sleeve: "#ec7c26" },
  classic:    { cap: [27, -1, 181, 92], top: [48, 159, 184, 171], shoulder: [191, 183], mouth: [168, 110], skin: "#ffc28d", sleeve: "#ead1ae" },
  creative:   { cap: [37, 10, 169, 80], top: [45, 151, 159, 142], shoulder: [177, 166], mouth: [159, 115], skin: "#e8a365", sleeve: null },
  skate:      { cap: [10, -5, 188, 121], top: [19, 159, 184, 161], shoulder: [165, 174], mouth: [132, 124], skin: "#fbb57c", sleeve: "#6e5c4f" },
  skater:     { cap: [25, -8, 180, 99], top: [42, 150, 178, 136], shoulder: [181, 168], mouth: [155, 123], skin: "#f7b379", sleeve: null },
  spectacles: { cap: [24, 1, 166, 86], top: [9, 151, 184, 148], shoulder: [158, 163], mouth: [130, 115], skin: "#f4b685", sleeve: "#e0c9b6" },
  sporty:     { cap: [61, 10, 157, 91], top: [73, 177, 153, 123], shoulder: [178, 194], mouth: [171, 136], skin: "#f8b27a", sleeve: "#3a3432" },
  street:     { cap: [9, -6, 184, 115], top: [15, 149, 187, 151], shoulder: [156, 158], mouth: [145, 120], skin: "#b6784f", sleeve: "#353032" },
  streetwear: { cap: [28, -5, 184, 105], top: [37, 171, 189, 161], shoulder: [182, 188], mouth: [163, 130], skin: "#f2b77e", sleeve: "#49403b" },
  studio:     { cap: [33, 4, 162, 84], top: [15, 145, 193, 162], shoulder: [159, 165], mouth: [146, 115], skin: "#c48559", sleeve: "#765381" },
  trainer:    { cap: [22, 2, 158, 82], top: [26, 148, 157, 140], shoulder: [146, 164], mouth: [125, 113], skin: "#f6b176", sleeve: null },
  varsity:    { cap: [15, -6, 174, 103], top: [13, 153, 172, 144], shoulder: [149, 166], mouth: [142, 118], skin: "#f5b57d", sleeve: "#f3dfca" },
};

export const WARDROBE_INK = "#201917";
const OUTLINE = { stroke: WARDROBE_INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const MERCH = CHARACTER_ART + "bad-brgr-merch.webp";

function BadBrgrPatch({ x, y, width }: { x: number; y: number; width: number }) {
  return <image href={MERCH} x={x} y={y} width={width} height={width} style={{ mixBlendMode: "screen" }} />;
}

export function CapArt({ branded = false, cream = false }: { branded?: boolean; cream?: boolean }) {
  return <g {...OUTLINE}>
    <path fill={cream ? "#e3c8a4" : "#28282c"} d="M8 65C10 26 31 10 61 8c30-2 51 13 57 41l4 14-10 14c-36-14-70 12-104 3Z" />
    <path fill={cream ? "#f6dfbb" : "#45434a"} d="M9 65C16 31 35 17 59 16c-14 12-17 29-18 51-10 4-20 7-32 9Z" stroke="none" />
    <path fill="none" stroke={cream ? "#a38365" : "#606068"} strokeWidth="1.6" d="M41 62q2-29 19-46m15 0q22 9 30 37M17 66q35 1 62-15" />
    <path fill={cream ? "#a58161" : "#141418"} d="M69 68c21-16 46-19 70-11 12 4 20 11 17 16-4 6-18 6-34 1-15-4-31-5-50 4Z" />
    <path fill="none" stroke={cream ? "#e1c6a1" : "#565562"} strokeWidth="2" d="M87 67q31-11 59-1" />
    {branded ? <BadBrgrPatch x={59} y={20} width={38} /> : <path stroke="none" fill={cream ? "#39251c" : "#fff1da"} d="m69 28 27-3-6 7-8 1 5 4-7 8-12 1 4-5 5-1-6-4 4-3-12 1Z" />}
  </g>;
}

export function TopArt({ branded = false, orange = false }: { branded?: boolean; orange?: boolean }) {
  const base = orange ? "#dd651d" : "#242328";
  const light = orange ? "#ef8638" : "#3d3c44";
  const dark = orange ? "#a84517" : "#17171b";
  return <g {...OUTLINE}>
    <path fill={base} d="M65 11q19 15 33 0l18 7q16 7 24 25l17 58q2 13-9 20l-15 5-10-17-2 24q-38 9-80 0l-2-22-10 14-17-6q-10-5-9-18l18-59q7-20 26-26Z" />
    <path fill={light} stroke="none" d="M39 26q10-6 22-8l-4 22-1 75-11 1-5-15-12 10-12-2 15-56q4-17 8-27m72 10 9-7 13 22 13 47-11 8-15-38Z" />
    <path fill={dark} d="M64 11q18 14 34 0l5 8q-21 20-44 0Z" strokeWidth="2.6" />
    <path fill={dark} strokeWidth="2.4" d="m43 125 76 1 1 10q-40 8-78 0Zm-40-23 24 8-5 12-16-6Zm132 8 22-9-3 14-15 7Z" />
    <path fill="none" stroke={light} strokeWidth="2" d="m43 41-3 53m83-52-2 60m-66 16q23 4 50 0" />
    {branded ? <BadBrgrPatch x={56} y={36} width={52} /> :
      <path stroke="none" fill="#fff1da" d="m68 42 35-3-8 10-11 1 7 6-9 10-16 1 5-6 7-1-8-5 5-4-16 1Z" />}
  </g>;
}

export function PresetClothes({ character }: { character: GuestCharacter }) {
  const fit = WARDROBE_FIT[character.preset];
  const [cx, cy, cw, ch] = fit.cap;
  const [tx, ty, tw, th] = fit.top;
  return <>
    {character.layer && <svg x={tx} y={ty} width={tw} height={th} viewBox="0 0 160 144" preserveAspectRatio="none" overflow="visible">
      <TopArt branded={character.layer === "badbrgr"} orange={character.layer === "orange"} />
    </svg>}
    {character.headwear && <svg x={cx} y={cy} width={cw} height={ch} viewBox="0 0 160 88" preserveAspectRatio="none" overflow="visible">
      <CapArt branded={character.headwear === "badbrgr"} cream={character.headwear === "cream"} />
    </svg>}
  </>;
}
