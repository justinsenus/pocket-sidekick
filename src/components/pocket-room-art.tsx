import { useId } from "react";

const INK = "#293927";
const SHADE = "#526743";
const LIGHT = "#c2d293";

function Quilt() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M110 355C130 351 148 350 172 352l17 2q18 2 25 20l13 42-5 11-28-1-17 3-20-3-19 3-28-2-15-5 4-24q6-34 11-43Z" fill="#77915c" stroke={INK} strokeWidth="4" />
      <path d="M113 359c24-5 44-5 68-3q21 1 29 19l5 18q-21-13-39-13-39-4-75 5 6-19 12-26Z" fill={LIGHT} />
      <path d="M103 385q37-10 74-6 22 1 37 13M117 367q30-5 54-3 20 0 30 7" fill="none" stroke="#58704a" strokeWidth="2" />
      <path d="M104 412q7-4 15-18m4 28q8-10 12-25m22 26q6-10 8-23m14 23q5-9 4-20m25 19-4-16q-3-10-8-16" fill="none" stroke="#5b754f" strokeWidth="3" />
      <path d="M101 389q36-10 76-6 19 1 39 13" fill="none" stroke="#d4dea1" strokeWidth="2" />
    </g>
  );
}

/** Draw this layer above Justin when he is tucked in at pillow position (78, 365). */
export function PocketRoomBlanket() {
  return <g aria-hidden="true" pointerEvents="none"><Quilt /></g>;
}

function Desk({night}: {night: boolean}) {
  const screen = night ? "#475e44" : "#506a49";
  const glow = night ? "#d6e49b" : "#c1d582";
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      <ellipse cx="618" cy="430" rx="127" ry="15" fill="#455b36" stroke="none" opacity=".2" />
      <path d="M500 330h17v94l-13 8h-9v-96Zm164 0h65v96l-13 7h-52Z" fill={SHADE} />
      <path d="M506 335h9v88l-9 6Zm159 1h50v90h-50Z" fill="#9aaa72" strokeWidth="2.5" />
      <path d="M667 347h48v36h-48Zm0 39h48v32h-48Z" fill="#6b8051" strokeWidth="2" />

      <g strokeWidth="2">
        <path d="M673 351h8v31h-8Zm10 5h8v26h-8Zm12-4 8 2-4 28h-8Z" fill="#b4c585" />
        <path d="M675 361h3m8 1h3m7 3 4 1" fill="none" stroke="#6b8051" />
        <path d="M677 408q-4-5-1-10l5-1 4 5-1-7 4-3 5 3 3-3 5 1q8 9 3 15-4 5-12 5h-10Z" fill="#ced17e" />
        <path d="M681 407q5-4 11 0m1-5 2-5m1 6 4-6m-1 8 4-4" fill="none" stroke="#777c41" strokeLinecap="round" />
      </g>

      <path d="m489 322 13-10h213l18 11v12H489Z" fill="#839862" />
      <path d="M489 325h244v9H489Z" fill="#aebd7d" strokeWidth="2" />
      <path d="M496 330h231" fill="none" stroke="#c6d594" strokeWidth="1.5" />

      <g>
        <path d="M517 296h8v18h-8Zm-9 18h26v6h-26Z" fill={SHADE} strokeWidth="2.5" />
        <path d="M494 224h53v76h-53Z" fill="#344b33" />
        <path d="M499 229h43v66h-43Z" fill={screen} strokeWidth="2" />
        <path d="M504 284h9v-10h8v-10h8v-11h9" fill="none" stroke={glow} strokeWidth="2.5" />
        <path d="M504 236h9m-9 5h14" fill="none" stroke="#9cb577" strokeWidth="2" />
        <path d="M504 291h33" fill="none" stroke="#a4b878" strokeWidth="1" />
      </g>

      <g>
        <path d="M601 288h12v25h-12Zm-11 24h34v6h-34Z" fill={SHADE} strokeWidth="2.5" />
        <path d="M554 239q53 5 102 0v55q-49 4-102-1Z" fill="#344b33" />
        <path d="M559 245q47 4 92 0v43q-45 4-92-1Z" fill={screen} strokeWidth="2" />
        <path d="m561 280 17-8 15 1 14-12 11 4 13-10 17 2v28q-40 4-87-1Z" fill="#728c5a" stroke="none" />
        <path d="m561 280 17-8 15 1 14-12 11 4 13-10 17 2" fill="none" stroke={glow} strokeWidth="2.5" />
        <path d="M565 251h12m-12 5h7" fill="none" stroke="#9cb577" strokeWidth="2" />
        <rect x="601" y="233" width="12" height="6" rx="2" fill={SHADE} strokeWidth="2" />
        <rect x="606" y="234.5" width="2.5" height="2.5" fill={glow} stroke="none" />
      </g>

      <g>
        <path d="M687 289h8v24h-8Zm-8 23h24v6h-24Z" fill={SHADE} strokeWidth="2.5" />
        <path d="M662 247h56v47h-56Z" fill="#344b33" />
        <path d="M667 252h46v37h-46Z" fill={screen} strokeWidth="2" />
        <path d="M672 281h7v-6h8v-9h10v-7h11" fill="none" stroke={glow} strokeWidth="2" />
        <path d="M672 258h10m-10 5h6" fill="none" stroke="#9cb577" strokeWidth="2" />
      </g>

      <path d="M575 310h49l7 10h-61Z" fill="#c2d293" strokeWidth="2" />
      <path d="M581 314h38m-34 3h21m4 0h8" fill="none" stroke="#778653" strokeWidth="1.5" strokeDasharray="2 2" />
      <path d="M644 317q0-5 5-5 5 0 6 5l-2 4h-7Z" fill="#a9bd7a" strokeWidth="2" />
    </g>
  );
}

export function PocketRoomArt({ night, bedding = true }: { night: boolean; bedding?: boolean }) {
  const id = useId();
  return (
    <g aria-hidden="true" pointerEvents="none" strokeLinejoin="round">
      <defs>
        <linearGradient id={id + "-wall"} x2="0" y2="1">
          <stop stopColor={night ? "#9baa70" : "#cedb9d"} />
          <stop offset="1" stopColor={night ? "#7e955b" : "#b0c17e"} />
        </linearGradient>
        <linearGradient id={id + "-floor"} x2="0" y2="1">
          <stop stopColor={night ? "#809462" : "#a9bb7a"} />
          <stop offset="1" stopColor={night ? "#6e8152" : "#94ab69"} />
        </linearGradient>
        <radialGradient id={id + "-lamplight"}>
          <stop stopColor="#efdfa0" stopOpacity={night ? ".74" : ".48"} />
          <stop offset="1" stopColor="#efdfa0" stopOpacity="0" />
        </radialGradient>
        <pattern id={id + "-lcd"} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4M0 0V4" stroke="#456031" strokeOpacity=".13" strokeWidth=".65" />
        </pattern>
      </defs>
      <path d="M0 0h760v500H0Z" fill={"url(#" + id + "-wall)"} />
      <path d="M0 405h760v95H0Z" fill={"url(#" + id + "-floor)"} />
      <path d="M0 401h760v10H0Z" fill={night ? "#697e52" : "#8ba566"} />
      <path d="M0 403h760M0 411h760" fill="none" stroke={INK} opacity=".45" strokeWidth="2" />
      <path d="M0 446h760M0 479h760M104 412 65 446m109 0-32 33m466-67 39 34m-56 0 33 33m-116 0 14 21m-287-21-14 21" fill="none" stroke="#617e4e" opacity=".3" strokeWidth="1.5" />
      <path d="M225 421h284l54 69H178Z" fill="#5a754d" opacity=".48" />
      <path d="M228 423h278l49 62H186Z" fill={night ? "#8ba267" : "#aebf82"} stroke="#728c56" strokeWidth="2" />
      <path d="M239 430h257l37 47H206Z" fill="none" stroke="#5d7a49" strokeWidth="2" strokeDasharray="3 4" opacity=".6" />

      <g transform="translate(37 93) rotate(-8 61 66)">
        <path d="m21 43 40-31 38 31" fill="none" stroke="#58704a" strokeWidth="3" />
        <rect x="58" y="8" width="6" height="7" rx="2" fill={INK} />
        <path d="M9 43h107v96H9Z" fill="#66804f" opacity=".25" transform="translate(5 6)" />
        <path d="M9 43h107v96H9Z" fill={SHADE} stroke={INK} strokeWidth="2" />
        <path d="M15 49h95v84H15Z" fill="#bfce8b" stroke="#8ba265" strokeWidth="1.5" />
        <path d="m34 78 14 13 13-25 13 25 15-13-7 37H41Z" fill="#b2c783" stroke="#3d5735" strokeWidth="5" />
        <path d="M45 105h34" fill="none" stroke="#6f8b52" strokeWidth="2.5" />
        <path d="M22 56h5v5h-5Zm76 0h5v5h-5Zm-76 64h5v5h-5Zm76 0h5v5h-5Z" fill="#7e9560" />
      </g>

      <g>
        <path d="M529 105h158v104H529Z" fill="#658249" opacity=".23" transform="translate(5 5)" />
        <path d="M529 105h158v104H529Z" fill="#819962" stroke="#3d5438" strokeWidth="3" />
        <path d="M536 112h144v90H536Z" fill={night ? "#8ea36e" : "#bacc8b"} stroke="#57734a" strokeWidth="2" />
        <path d="M541 194v-13h12v-15h15v5h8v-18h14v-10h6v-10h3v11h5v12h8v23h8v-14h16v7h10v-12h15v11h8v23Z" fill="#4c6946" />
        <path d="M557 173h4v5h-4Zm24-13h4v5h-4Zm0 12h4v5h-4Zm16-20h4v5h-4Zm0 11h4v5h-4Zm0 11h4v5h-4Zm28-2h4v5h-4Zm23 1h4v5h-4Zm7 7h4v5h-4Zm-82 5h4v5h-4Zm39-2h4v5h-4Z" fill={night ? "#e0dfa2" : "#a6be7c"} />
        <path d="M547 122h2v2h-2Zm74 11h3v2h-3Zm42-11h3v2h-3Z" fill="#e2e8ae" opacity={night ? ".9" : ".55"} />
      </g>

      <Desk night={night} />

      <g stroke={INK} strokeWidth="2.5">
        <ellipse cx="735" cy="432" rx="24" ry="6" fill="#4a613b" stroke="none" opacity=".23" />
        <path d="M728 401q6-20 7-49m1 48q2-18 14-29m-13 21q-6-22-17-27" fill="none" stroke="#58704a" />
        <path d="M735 383q-15-18-5-40 13 14 9 34 5-17 16-20-1 14-14 24m-5 6q-12-15-23-14 4 14 23 14Z" fill="#98ad69" />
        <path d="M718 401h32l-5 29h-22Z" fill="#91a66d" />
        <path d="M719 401h31v8h-31Z" fill="#bfcd8f" strokeWidth="2" />
        <path d="M728 413h14m-12 5h10" fill="none" stroke="#758b59" strokeWidth="1.5" />
      </g>

      <g>
        <ellipse cx="201" cy="291" rx="104" ry="106" fill={"url(#" + id + "-lamplight)"} />
        <path d="M172 321h79v91h-79Z" fill={SHADE} stroke={INK} strokeWidth="3" />
        <path d="M177 329h68v32h-68Zm0 37h68v31h-68Z" fill="#a3b477" stroke="#617a50" strokeWidth="2" />
        <path d="M223 344h11m-11 36h11" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="2.5" />
        <path d="M168 316h85v12h-85Z" fill="#b4c481" stroke={INK} strokeWidth="3" />
        <path d="M175 319h72" fill="none" stroke="#d2db9b" strokeWidth="1.5" />

        <path d="M198 277h9v33h-9Z" fill="#708654" stroke={INK} strokeWidth="2.5" />
        <path d="M186 310h33v6h-33Z" fill={SHADE} stroke={INK} strokeWidth="2.5" />
        <path d="M174 285h-5l6-14 8-20h36l14 34Z" fill={night ? "#e6dda1" : "#d8dc9b"} stroke={INK} strokeWidth="3.5" />
        <path d="M179 278h45m-40-22h32" fill="none" stroke={night ? "#f2e9b2" : "#e6eab5"} strokeWidth="2" />
      </g>

      <g stroke={INK} strokeWidth="3.5">
        <ellipse cx="114" cy="436" rx="111" ry="15" fill="#4c653e" stroke="none" opacity=".24" />
        <path d="M15 319q0-7 7-7h40q15 0 21 11l9 20 116 13 12 20v51H15Z" fill="#637c52" />
        <path d="M22 321h40q11 0 16 9l7 15H22Z" fill="#92a971" stroke="#769260" strokeWidth="2.5" />
        <path d="M214 407v24h-9v7h-13v-13H36v13H22v-23Z" fill="#6b8357" />
        <path d="M27 379q39-24 86-25h76l22 13 10 34-6 13H20l-4-12Z" fill="#adbf82" />
        <path d="M20 399q22-9 39-9h158v19H20Z" fill="#8da769" stroke="#546f48" strokeWidth="2" />
        <path d="M40 372q-4-6 2-11l11-7q5-2 13-2l33 1q7 0 9 6l3 11q0 6-6 7l-43 5q-16 1-22-10Z" fill="#d5dd9f" />
        <path d="M47 368q4-6 15-8l36-1m-47 14q9 4 24 1" fill="none" stroke="#a3b77d" strokeLinecap="round" strokeWidth="2" />
      </g>

      {bedding && <Quilt />}

      <g transform="translate(454 434)" stroke={INK} strokeWidth="3">
        <path d="M3 10h59v9H3Z" fill="#7a955f" />
        <path d="m9 0 7 2 5 6v13l-6 7H5l-5-6V7l5-6Z" fill="#5b774f" />
        <path d="m13 3 5-1 6 7v11l-5 6h-6l-5-6V9Z" fill="#97ac75" strokeWidth="2.5" />
        <path d="m50 0 7 2 6 6v13l-6 7H47l-5-6V7l4-6Z" fill="#5b774f" />
        <path d="m54 3 6-1 6 7v11l-5 6h-6l-5-6V9Z" fill="#9db27b" strokeWidth="2.5" />
        <path d="M56 12h4v7h-4Zm-42 0h4v7h-4Z" fill={INK} stroke="none" />
      </g>

      <path d="M0 0h760v500H0Z" fill={"url(#" + id + "-lcd)"} />
    </g>
  );
}
