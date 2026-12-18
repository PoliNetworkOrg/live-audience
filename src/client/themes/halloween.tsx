import type { CSSProperties, ReactNode } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PN_DOTTED, PN_LINKS, PN_NODES, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./halloween.css"

/**
 * Halloween: a near-black violet night under a huge harvest moon crossed by bats, a crooked tree and
 * a haunted house on the hill, a graveyard of glowing jack-o'-lanterns where a witch stirs her
 * cauldron, a skeleton and a vampire stroll past and ghosts drift by. Pumpkin orange as the main hue,
 * a glowing violet as the precious accent, candy corn falling. PoliNetwork haunts it too: the big
 * pumpkin on the waiting screen has the logo's network carved in it, lit from inside, a ghost floats
 * by with a PoliNetwork lollipop, and PoliNetwork sweets fill the cauldron and fall with the corn.
 */

const H = {
  // The night, from near black to violet…
  night: "oklch(15% 0.035 300)",
  dusk: "oklch(21% 0.06 302)",
  plum: "oklch(28% 0.09 303)",
  purple: "oklch(36% 0.13 303)",
  violetDeep: "oklch(45% 0.18 302)",
  violet: "oklch(57% 0.2 303)",
  lilac: "oklch(80% 0.1 305)",
  mist: "oklch(90% 0.045 305)",
  ink: "oklch(33% 0.12 302)",
  // …the pumpkins and the candle inside them…
  pumpkinLight: "oklch(82% 0.15 70)",
  pumpkin: "oklch(71% 0.18 52)",
  pumpkinDeep: "oklch(56% 0.17 42)",
  ember: "oklch(90% 0.15 92)",
  flame: "oklch(97% 0.07 100)",
  stem: "oklch(52% 0.08 115)",
  stemDeep: "oklch(34% 0.06 90)",
  leaf: "oklch(50% 0.1 140)",
  // …bones, ghosts and stones.
  bone: "oklch(96% 0.02 90)",
  boneShade: "oklch(76% 0.04 295)",
  ghost: "oklch(98.5% 0.01 300)",
  stone: "oklch(56% 0.035 295)",
  stoneDeep: "oklch(33% 0.04 298)",
  moon: "oklch(95% 0.06 85)",
  moonDeep: "oklch(84% 0.11 68)",
  crimson: "oklch(44% 0.16 18)",
  crimsonLight: "oklch(58% 0.18 20)",
  white: "oklch(100% 0 0)",
}

/**
 * A jack-o'-lantern: a lobed pumpkin and its stem, the eyes and the grin cut out of it (drawn the
 * other way round, so they stay holes in a single fill).
 */
const JACK =
  "M10 5.2 C11.5 4 14 3.8 16 5.2 C19.2 7.2 19.8 11 19.4 13.4 C19 16.8 16.6 19 13.6 18.8 C12.4 19.4 11.2 19.5 10 19.3 C8.8 19.5 7.6 19.4 6.4 18.8 C3.4 19 1 16.8 0.6 13.4 C0.2 11 0.8 7.2 4 5.2 C6 3.8 8.5 4 10 5.2 Z M9.1 5 C9.1 3.4 9.6 1.6 11 0.6 L12.3 1.5 C11.2 2.4 10.9 3.6 10.9 5 Z M5 11.2 L8.2 11.2 L6.9 8.2 Z M11.8 11.2 L15 11.2 L13.1 8.2 Z M4.4 13.2 C6 17 14 17 15.6 13.2 L13.4 14.1 L12.4 13.3 L11 14.4 L9 14.4 L7.6 13.3 L6.6 14.1 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const round = (value: number) => Math.round(value * 100) / 100
const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

// ---- a pumpkin ---------------------------------------------------------------------------------

/** The pumpkin's ribs, back to front: the far ones in shade, the right side darker than the left. */
const LOBES = [
  { cx: -32, cy: 3, rx: 20, ry: 30, shade: 0.22 },
  { cx: 32, cy: 3, rx: 20, ry: 30, shade: 0.34 },
  { cx: -17, cy: 1, rx: 24, ry: 35, shade: 0.06 },
  { cx: 17, cy: 1, rx: 24, ry: 35, shade: 0.18 },
  { cx: 0, cy: 0, rx: 22, ry: 37, shade: 0 },
]

/** The face cut into the pumpkin: slanted eyes, a little nose, a grin with two teeth. */
const FACE =
  "M-28 -4 L-9 -4 L-17 -21 Z M9 -4 L28 -4 L17 -21 Z M-5 7 L5 7 L0 0 Z M-31 11 C-24 31 24 31 31 11 C26 14 22 15 18 15 L17 20 L11 20 L10 16 C4 16.6 -4 16.6 -10 16 L-11 20 L-17 20 L-18 15 C-22 15 -26 14 -31 11 Z"

/** How big PoliNetwork's network is carved into a pumpkin, and how low its centre sits. */
const CUT_SCALE = 4.1
const CUT_DROP = 2

/**
 * PoliNetwork's network as cuts in a pumpkin's skin, in the pumpkin's coordinates: the nodes are
 * round holes, the solid links slits, the dotted links a row of drilled holes. `grow` widens every
 * cut a little (for the dark rim round them).
 */
function NetworkCut({ fill, grow = 0 }: { fill: string; grow?: number }) {
  return (
    <g transform={`translate(0 ${CUT_DROP}) scale(${CUT_SCALE})`}>
      {PN_LINKS.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={PN_NODES[a].x}
          y1={PN_NODES[a].y}
          x2={PN_NODES[b].x}
          y2={PN_NODES[b].y}
          stroke={fill}
          strokeWidth={0.78 + grow}
          strokeLinecap="round"
        />
      ))}
      {PN_DOTTED.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={PN_NODES[a].x}
          y1={PN_NODES[a].y}
          x2={PN_NODES[b].x}
          y2={PN_NODES[b].y}
          stroke={fill}
          strokeWidth={0.52 + grow}
          strokeLinecap="round"
          strokeDasharray="0.01 1.05"
        />
      ))}
      {PN_NODES.map((node) => (
        <circle key={node.x} cx={node.x} cy={node.y} r={node.r * 1.3 + grow / 2} fill={fill} />
      ))}
    </g>
  )
}

/**
 * A pumpkin centred on (0, 0), about 104 wide and 74 tall, its stem up to y −54. `lit` carves it
 * and lights a candle inside: a grinning face, or with `carve="network"` PoliNetwork's network in a
 * shaved ring; `dim` darkens it for the night (0–1); `flicker` makes the candle waver.
 */
function Pumpkin({
  lit = false,
  dim = 0,
  flicker = false,
  carve = "face",
}: {
  lit?: boolean
  dim?: number
  flicker?: boolean
  carve?: "face" | "network"
}) {
  const id = useSvgId("pumpkin")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} gradientUnits="userSpaceOnUse" cx="-18" cy="-20" r="74">
          <stop offset="0" stopColor={lighter(H.pumpkinLight, 45)} />
          <stop offset="0.3" stopColor={H.pumpkinLight} />
          <stop offset="0.68" stopColor={H.pumpkin} />
          <stop offset="1" stopColor={H.pumpkinDeep} />
        </radialGradient>
        <linearGradient id={`${id}-under`} gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="40">
          <stop offset="0" stopColor={darker(H.pumpkinDeep, 40)} stopOpacity="0" />
          <stop offset="1" stopColor={darker(H.pumpkinDeep, 40)} stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id={`${id}-fire`} gradientUnits="userSpaceOnUse" cx="0" cy="8" r="34">
          <stop offset="0" stopColor={H.flame} />
          <stop offset="0.45" stopColor={H.ember} />
          <stop offset="1" stopColor={H.pumpkinLight} />
        </radialGradient>
        <linearGradient id={`${id}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(H.stem, 30)} />
          <stop offset="0.5" stopColor={H.stem} />
          <stop offset="1" stopColor={H.stemDeep} />
        </linearGradient>
        <clipPath id={`${id}-body`}>
          {LOBES.map((lobe) => (
            <ellipse key={lobe.cx} cx={lobe.cx} cy={lobe.cy} rx={lobe.rx} ry={lobe.ry} />
          ))}
        </clipPath>
        {lit && (
          <clipPath id={`${id}-face`}>
            <path d={FACE} />
          </clipPath>
        )}
        {lit && carve === "network" && (
          <>
            <mask id={`${id}-net`} maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
              <NetworkCut fill="white" />
            </mask>
            {/* The candlelight, in the network's own (scaled) units. */}
            <radialGradient id={`${id}-net-fire`} gradientUnits="userSpaceOnUse" cx="0" cy="1.6" r="7.4">
              <stop offset="0" stopColor={H.flame} />
              <stop offset="0.5" stopColor={H.ember} />
              <stop offset="1" stopColor={H.pumpkinLight} />
            </radialGradient>
          </>
        )}
      </defs>
      {/* The stem, curved and ridged, and a curl of vine. */}
      <path d="M-5 -33 C-6 -42 -3 -50 3 -55 L9 -51 C4 -46 4 -40 6 -32 Z" fill={`url(#${id}-stem)`} />
      <path d="M-1.5 -36 C-2 -42 0 -47 3.5 -51" stroke="white" strokeWidth="1.2" opacity="0.3" fill="none" />
      <path
        d="M6 -38 C14 -45 24 -42 21 -35 C19 -30 13 -33 15.5 -36.5"
        stroke={H.leaf}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      {/* The ribs, each with its own shade and a soft edge where it meets the next. */}
      {LOBES.map((lobe) => (
        <g key={lobe.cx}>
          <ellipse cx={lobe.cx} cy={lobe.cy} rx={lobe.rx} ry={lobe.ry} fill={`url(#${id}-skin)`} />
          {lobe.shade > 0 && (
            <ellipse
              cx={lobe.cx}
              cy={lobe.cy}
              rx={lobe.rx}
              ry={lobe.ry}
              fill={darker(H.pumpkinDeep, 45)}
              opacity={lobe.shade}
            />
          )}
          <ellipse
            cx={lobe.cx}
            cy={lobe.cy}
            rx={lobe.rx}
            ry={lobe.ry}
            fill="none"
            stroke={darker(H.pumpkinDeep, 30)}
            strokeWidth="1.3"
            opacity="0.35"
          />
        </g>
      ))}
      <g clipPath={`url(#${id}-body)`}>
        <rect x="-56" y="0" width="112" height="42" fill={`url(#${id}-under)`} />
        {dim > 0 && <rect x="-56" y="-40" width="112" height="82" fill={H.night} opacity={dim} />}
      </g>
      {/* Shine on the lit ribs. */}
      <ellipse
        cx="-7"
        cy="-19"
        rx="5"
        ry="11"
        fill="white"
        opacity={0.26 - dim * 0.15}
        transform="rotate(14 -7 -19)"
      />
      <ellipse
        cx="-25"
        cy="-14"
        rx="3.5"
        ry="8"
        fill="white"
        opacity={0.18 - dim * 0.1}
        transform="rotate(22 -25 -14)"
      />
      {/* The stem's dimple. */}
      <ellipse cx="1" cy="-34" rx="7" ry="2.4" fill={darker(H.pumpkinDeep, 30)} opacity="0.45" />
      {lit && carve === "network" && (
        <>
          {/* The logo's ring, shaved into the skin (not cut through), glowing faintly. */}
          <circle
            cy={CUT_DROP}
            r="28.5"
            fill="none"
            stroke={H.pumpkinLight}
            strokeWidth="3.4"
            opacity={0.75 - dim * 0.3}
          />
          <circle cy={CUT_DROP} r="28.5" fill="none" stroke={H.ember} strokeWidth="1.4" opacity="0.6" />
          <NetworkCut fill={darker(H.pumpkinDeep, 40)} grow={0.32} />
          {/* The cuts: the pumpkin's wall at the top of each hole, the candlelight beyond. */}
          <g mask={`url(#${id}-net)`}>
            <rect x="-34" y="-30" width="68" height="62" fill={darker(H.pumpkinDeep, 55)} />
            <g transform="translate(0.8 2.4)">
              <NetworkCut fill={`url(#${id}-net-fire)`} />
              {flicker && (
                <g className="halloween-flicker">
                  <NetworkCut fill={H.flame} />
                </g>
              )}
            </g>
          </g>
        </>
      )}
      {lit && carve === "face" && (
        <>
          {/* The cut: the wall of the pumpkin at the top of each hole, the candlelight beyond. */}
          <g clipPath={`url(#${id}-face)`}>
            <rect x="-34" y="-24" width="68" height="48" fill={darker(H.pumpkinDeep, 55)} />
            <path d={FACE} fill={`url(#${id}-fire)`} transform="translate(1 2.6)" />
            {flicker && (
              <path d={FACE} fill={H.flame} className="halloween-flicker" transform="translate(1 2.6)" />
            )}
          </g>
          <path
            d={FACE}
            fill="none"
            stroke={darker(H.pumpkinDeep, 40)}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </>
      )}
    </g>
  )
}

/** The warm light round a lit pumpkin, drawn behind it (centre 0, 0). */
function PumpkinGlow({ r, flicker = false }: { r: number; flicker?: boolean }) {
  const id = useSvgId("pumpkin-glow")
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={H.ember} stopOpacity="0.55" />
          <stop offset="0.45" stopColor={H.pumpkin} stopOpacity="0.22" />
          <stop offset="1" stopColor={H.pumpkin} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#${id})`} className={flicker ? "halloween-glow" : undefined} />
    </>
  )
}

// ---- a ghost -----------------------------------------------------------------------------------

const GHOST_BODY =
  "M2 -30 C16 -30 23 -18 22 -3 C21 8 18 16 12 22 C8 26 3 27 -2 25 C-6 30 -12 30 -16 27 C-20 30 -27 29 -31 25 C-25 23 -21 17 -20 9 L-20 -4 C-20 -19 -12 -30 2 -30 Z"

/**
 * A little ghost centred on (0, 0), about 54 wide and 60 tall, drifting right, its tail trailing.
 * With `treat`, it carries a PoliNetwork lollipop in its front hand.
 */
function Ghost({ treat = false }: { treat?: boolean }) {
  const id = useSvgId("ghost")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={H.lilac} stopOpacity="0.45" />
          <stop offset="1" stopColor={H.lilac} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sheet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.55" stopColor={H.ghost} stopOpacity="0.96" />
          <stop offset="1" stopColor={H.mist} stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0.45" stopColor={H.violet} stopOpacity="0" />
          <stop offset="1" stopColor={H.violet} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <circle r="40" fill={`url(#${id}-halo)`} />
      {/* The little arms, then the sheet, its shaded side and its fading hem. */}
      <path d="M-19 -4 C-26 -6 -30 -1 -27 3 C-25 5 -22 4 -19.5 2 Z" fill={H.mist} />
      <path d={GHOST_BODY} fill={`url(#${id}-sheet)`} />
      <path d={GHOST_BODY} fill={`url(#${id}-shade)`} />
      {treat && (
        <g transform="translate(31 -14) rotate(18) scale(0.62)">
          <PnLollipop />
        </g>
      )}
      <path d="M21 -3 C28 -6 32 -1 29 3 C27 5 24 4 21 2 Z" fill={H.ghost} />
      <path d="M29 3 C27 5 24 4 21 2" stroke={H.boneShade} strokeWidth="0.8" fill="none" opacity="0.6" />
      <path
        d="M-13 -20 C-10 -26 -4 -28 2 -28"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      {/* The face: big soft eyes, a small "oh", a blush. */}
      <ellipse cx="-2" cy="-12" rx="3" ry="4.2" fill={H.night} />
      <ellipse cx="9" cy="-12" rx="3" ry="4.2" fill={H.night} />
      <circle cx="-1" cy="-13.6" r="1.1" fill="white" />
      <circle cx="10" cy="-13.6" r="1.1" fill="white" />
      <ellipse cx="4" cy="-3" rx="2.2" ry="2.8" fill={H.plum} />
      <ellipse cx="-6" cy="-5" rx="3" ry="1.8" fill={H.violet} opacity="0.22" />
      <ellipse cx="14" cy="-5" rx="3" ry="1.8" fill={H.violet} opacity="0.22" />
    </g>
  )
}

// ---- a bat -------------------------------------------------------------------------------------

const BAT_WING =
  "M2.5 -3 C7 -8 14 -9.5 22 -6 C19.5 -3.5 18.5 -0.5 19.5 2.5 C16.5 0.5 13.5 1 12 3.5 C10 1.2 7 1 5 3.5 C4 1 3 -1 2.5 -3 Z"

/** A bat's shapes in the box −24 −12 48 24, its wings beating (`delay` in s). */
function BatShape({ delay, fill = H.night }: { delay: number; fill?: string }) {
  return (
    <>
      <g className="halloween-flap" style={{ animationDelay: `${delay}s` }} fill={fill}>
        <path d={BAT_WING} />
        <path d={BAT_WING} transform="scale(-1 1)" />
      </g>
      <ellipse cx="0" cy="1" rx="3.6" ry="5.4" fill={fill} />
      <path
        d="M-3.2 -3.5 L-3 -8.5 L-1 -5.4 H1 L3 -8.5 L3.2 -3.5 C2.4 -1.6 -2.4 -1.6 -3.2 -3.5 Z"
        fill={H.night}
      />
      <circle cx="-1.2" cy="-4" r="0.7" fill={H.ember} />
      <circle cx="1.2" cy="-4" r="0.7" fill={H.ember} />
    </>
  )
}

/** A bat on its own, as an SVG. */
function Bat({ delay = 0, style }: { delay?: number; style?: CSSProperties }) {
  const id = useSvgId("bat")
  return (
    <svg aria-hidden viewBox="-24 -12 48 24" className="block" style={style} overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.plum} />
          <stop offset="1" stopColor={H.night} />
        </linearGradient>
      </defs>
      <BatShape delay={delay} fill={`url(#${id})`} />
    </svg>
  )
}

// ---- a skeleton --------------------------------------------------------------------------------

/** A bone: a stroke with a thin outline, so it reads on the dark night and on white. */
function Bone({ d, width }: { d: string; width: number }) {
  return (
    <>
      <path d={d} stroke={H.boneShade} strokeWidth={width + 1.6} strokeLinecap="round" fill="none" />
      <path d={d} stroke={H.bone} strokeWidth={width} strokeLinecap="round" fill="none" />
    </>
  )
}

/** A leg or an arm swinging from its top (hip, shoulder): `half` starts it half a step later. */
function Swing({ children, half = false }: { children: ReactNode; half?: boolean }) {
  return <g className={half ? "halloween-swing halloween-swing-half" : "halloween-swing"}>{children}</g>
}

/** viewBox 0 0 60 100, walking right, feet at y 98: a dapper skeleton with an orange bow tie. */
function Skeleton() {
  const skull = useSvgId("skull")
  return (
    <svg aria-hidden viewBox="0 0 60 100" className="block size-full" overflow="visible">
      <defs>
        <radialGradient id={skull} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={H.bone} />
          <stop offset="1" stopColor={H.boneShade} />
        </radialGradient>
      </defs>
      {/* The far arm and leg, a little darker. */}
      <g opacity="0.75">
        <Swing half>
          <Bone d="M31 32 L30 46 L34 57" width={2.6} />
        </Swing>
        <Swing>
          <Bone d="M30 59 L30 77 L30 94 L37 96" width={3.2} />
        </Swing>
      </g>
      {/* The spine, the ribs and the pelvis. */}
      <Bone d="M33 27 C31 36 30 46 31 56" width={2.4} />
      <g stroke={H.boneShade} strokeWidth="1" opacity="0.6">
        {[30, 34, 38, 42, 46, 50, 54].map((y) => (
          <path key={y} d={`M${y < 42 ? 30.5 : 29.5} ${y} h3`} />
        ))}
      </g>
      {[32, 37, 42].map((y) => (
        <g key={y}>
          <Bone d={`M32 ${y} C38 ${y - 1.5} 41 ${y + 2.5} 38 ${y + 6}`} width={1.6} />
          <Bone d={`M31 ${y} C25 ${y - 1.5} 23 ${y + 2.5} 26 ${y + 6}`} width={1.6} />
        </g>
      ))}
      <path
        d="M23.5 57 C23.5 52.5 27.5 50.5 31 52.5 C34.5 50.5 38.5 52.5 38.5 57 C38.5 61 34.5 62.5 31 60.5 C27.5 62.5 23.5 61 23.5 57 Z"
        fill={H.bone}
        stroke={H.boneShade}
        strokeWidth="0.9"
      />
      <circle cx="27.5" cy="56.6" r="1.5" fill={H.boneShade} />
      <circle cx="34.5" cy="56.6" r="1.5" fill={H.boneShade} />
      {/* The near leg. */}
      <Swing half>
        <Bone d="M31 59 L31 77 L31 94 L38 96" width={3.2} />
        <circle cx="31" cy="77" r="2.4" fill={H.bone} stroke={H.boneShade} strokeWidth="0.8" />
      </Swing>
      {/* The skull: round cranium, deep sockets with a violet glint, a grin. */}
      <path
        d="M24 14 C24 6 30 2 36 2 C43 2 46.5 8 45.5 15 C45 19 43.5 21 41.5 22 L41.5 26 H29.5 L29.5 22.5 C26 20.5 24 18 24 14 Z"
        fill={`url(#${skull})`}
        stroke={H.boneShade}
        strokeWidth="0.9"
      />
      <ellipse cx="34" cy="14" rx="3.3" ry="3.7" fill={H.night} />
      <ellipse cx="41.6" cy="14" rx="2.6" ry="3.5" fill={H.night} />
      <circle cx="34.8" cy="13" r="0.9" fill={H.lilac} />
      <circle cx="42.2" cy="13" r="0.8" fill={H.lilac} />
      <path d="M38.8 18 L40.2 20.6 H37.6 Z" fill={H.night} />
      <path
        d="M31 23.2 H41 M33.5 22 V25.6 M36 22 V25.6 M38.5 22 V25.6"
        stroke={H.boneShade}
        strokeWidth="0.8"
      />
      <path
        d="M27 8 C29 5 32 3.6 35 3.4"
        stroke="white"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      {/* The bow tie. */}
      <path
        d="M34 28.5 L29 26 V31 Z M34 28.5 L39 26 V31 Z"
        fill={H.pumpkin}
        stroke={H.pumpkinDeep}
        strokeWidth="0.6"
      />
      <circle cx="34" cy="28.5" r="1.4" fill={H.pumpkinDeep} />
      {/* The near arm, swinging against the near leg. */}
      <Swing>
        <Bone d="M32 32 L31 46 L36 57" width={2.6} />
        <path
          d="M36 57 l2.5 2.5 M36 57 l1 3.4 M36 57 l3.2 1"
          stroke={H.bone}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </Swing>
    </svg>
  )
}

// ---- a vampire ---------------------------------------------------------------------------------

/** viewBox 0 0 60 100, walking right, feet at y 98: a count in tails, his cape lined in crimson. */
function Vampire() {
  const id = useSvgId("vampire")
  return (
    <svg aria-hidden viewBox="0 0 60 100" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={`${id}-cape`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={H.night} />
          <stop offset="1" stopColor={H.plum} />
        </linearGradient>
        <linearGradient id={`${id}-lining`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.crimsonLight} />
          <stop offset="1" stopColor={H.crimson} />
        </linearGradient>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(95% 0.02 300)" />
          <stop offset="1" stopColor="oklch(80% 0.04 300)" />
        </linearGradient>
        <linearGradient id={`${id}-suit`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={H.plum} />
          <stop offset="1" stopColor={H.night} />
        </linearGradient>
      </defs>
      {/* The cape, flowing back behind him, its crimson lining showing. */}
      <g className="halloween-cape">
        <path
          d="M27 26 C19 40 11 64 5 91 C10 89 14 93 19 90 C23 93 28 90 31 92 L39 30 Z"
          fill={`url(#${id}-cape)`}
        />
        <path
          d="M29 31 C23 45 17 64 13 87 C17 86 20 89 24 87 C26 88 28 87 30 88 L35 36 Z"
          fill={`url(#${id}-lining)`}
        />
        <path d="M27 31 C22 44 17 62 13 84" stroke="white" strokeWidth="0.8" opacity="0.18" fill="none" />
      </g>
      {/* Legs in dark trousers, shoes with a shine. */}
      <Swing>
        <path d="M33 62 L33 94" stroke={H.night} strokeWidth="5" strokeLinecap="round" />
        <path d="M30.5 94 C31 92 36 92 40 94.5 C41 96.5 38 97.5 31 97.5 Z" fill={H.night} />
      </Swing>
      <Swing half>
        <path d="M34 62 L34 94" stroke={H.dusk} strokeWidth="5" strokeLinecap="round" />
        <path d="M31.5 94 C32 92 37 92 41 94.5 C42 96.5 39 97.5 32 97.5 Z" fill={H.dusk} />
        <path
          d="M35 94 C37 93.6 39 94 40 94.8"
          stroke={H.lilac}
          strokeWidth="0.7"
          opacity="0.6"
          fill="none"
        />
      </Swing>
      {/* The tailcoat, the white shirt front, a ruby brooch. */}
      <path d="M26 30 C25 42 26 54 26 68 H41 C40 54 41 42 39 30 Z" fill={`url(#${id}-suit)`} />
      <path d="M30 30 L33 48 L36 30 Z" fill={H.ghost} />
      <path d="M31.5 30 L33 37 L34.5 30" stroke={H.boneShade} strokeWidth="0.6" fill="none" />
      <circle cx="33" cy="33" r="1.6" fill={H.crimsonLight} stroke={H.ember} strokeWidth="0.5" />
      {/* The high collar standing behind the head. */}
      <path d="M24 29 C20 20 21 13 23 10 C25.5 18 29 24 32 28 Z" fill={H.night} />
      <path d="M24.6 27 C22 20 22.4 15 23.4 12.5 C25 18.5 27.5 23 30 26.4 Z" fill={`url(#${id}-lining)`} />
      <path d="M42 29 C45 21 45 14 43.5 11 C41.5 18 38 24 35 28 Z" fill={H.night} />
      {/* The head in profile: pale, slicked black hair with a widow's peak, a pointed ear, a smile. */}
      <path
        d="M28.5 13 C28.5 6 33 2.6 38 3.2 C43 3.8 45.5 8.4 44.4 12.6 L46.6 16 L44.4 17 C44.6 21.4 41.6 25 36.6 25 C31.6 25 28.5 20.6 28.5 16 Z"
        fill={`url(#${id}-skin)`}
      />
      <path d="M31 12 L28.6 8.6 L33.6 11.6 Z" fill="oklch(86% 0.03 300)" />
      <path
        d="M27.6 14 C26.4 5 33 0.4 39 1 C44 1.6 46.4 5.4 45.4 9.2 C42.4 7.4 40 8.2 38 6.4 C36.8 9 34 10.2 31.6 10.2 C30.6 11.6 29.6 13 28.6 15.6 Z"
        fill={H.night}
      />
      <path
        d="M31 4.6 C33.6 2.4 37 1.8 40 2.4"
        stroke={H.violet}
        strokeWidth="0.9"
        opacity="0.7"
        fill="none"
      />
      <path
        d="M39 11 Q41.4 9.8 43.6 11"
        stroke={H.night}
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="41.6" cy="13.4" rx="1.5" ry="1.1" fill={H.night} />
      <circle cx="42" cy="13" r="0.45" fill="white" />
      <path
        d="M39 20.4 Q41.6 21.8 44 20"
        stroke={H.plum}
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M42.4 20.8 L43 23 L43.6 20.6 Z" fill="white" />
      {/* An arm in a black sleeve, a pale hand. */}
      <Swing half>
        <path
          d="M36 33 C38 40 40 46 41 52"
          stroke={H.night}
          strokeWidth="4.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="41.4" cy="54" r="2.2" fill={`url(#${id}-skin)`} />
      </Swing>
    </svg>
  )
}

// ---- a witch at her cauldron -------------------------------------------------------------------

/**
 * viewBox 0 0 110 100, standing on y 98: the witch, in a tall bent hat and a long violet dress,
 * stirring a bubbling cauldron over a little fire; the brew lights her from below.
 */
function WitchAtCauldron() {
  const id = useSvgId("witch")
  return (
    <svg aria-hidden viewBox="0 0 110 100" className="block size-full" overflow="visible">
      <defs>
        <radialGradient id={`${id}-light`}>
          <stop offset="0" stopColor={H.violet} stopOpacity="0.6" />
          <stop offset="0.5" stopColor={H.violet} stopOpacity="0.2" />
          <stop offset="1" stopColor={H.violet} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-dress`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={H.dusk} />
          <stop offset="0.6" stopColor={H.purple} />
          <stop offset="1" stopColor={H.violetDeep} />
        </linearGradient>
        <linearGradient id={`${id}-hat`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={H.night} />
          <stop offset="1" stopColor={H.plum} />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(72% 0.05 50)" />
          <stop offset="1" stopColor="oklch(80% 0.08 320)" />
        </linearGradient>
        <radialGradient id={`${id}-pot`} cx="0.35" cy="0.25" r="0.85">
          <stop offset="0" stopColor={H.purple} />
          <stop offset="0.5" stopColor={H.dusk} />
          <stop offset="1" stopColor={H.night} />
        </radialGradient>
        <radialGradient id={`${id}-brew`} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor={H.mist} />
          <stop offset="0.45" stopColor={H.lilac} />
          <stop offset="1" stopColor={H.violet} />
        </radialGradient>
        <radialGradient id={`${id}-fire`} cx="0.5" cy="0.8" r="0.8">
          <stop offset="0" stopColor={H.flame} />
          <stop offset="0.4" stopColor={H.ember} />
          <stop offset="1" stopColor={H.pumpkin} />
        </radialGradient>
      </defs>
      {/* The light of the brew. */}
      <ellipse cx="76" cy="62" rx="44" ry="38" fill={`url(#${id}-light)`} className="halloween-glow" />
      {/* Long hair down her back. */}
      <path d="M27 22 C21 34 19 48 23 60 C26 53 28 44 30 34 Z" fill={H.night} />
      {/* The dress, wide at the hem, lit on the side of the cauldron. */}
      <path
        d="M29 34 C26 50 20 74 14 96 L20 94 L25 97 L31 94 L37 97 L43 94 L49 96 C46 74 42 50 40 34 C36 31 32 31 29 34 Z"
        fill={`url(#${id}-dress)`}
      />
      <path d="M33 40 C31 56 28 76 24 94" stroke={H.night} strokeWidth="1" opacity="0.4" fill="none" />
      <path d="M40 36 C42 52 45 74 48 95" stroke={H.lilac} strokeWidth="1" opacity="0.45" fill="none" />
      <path d="M29 46 C33 48 37 48 41 46" stroke={H.pumpkin} strokeWidth="1.6" fill="none" />
      {/* Pointed boots. */}
      <path d="M38 96 C42 94.6 47 95 52 96.6 C49 98.4 42 98.4 38 98 Z" fill={H.night} />
      {/* The face in profile, lit from below, and her fringe. */}
      <path
        d="M31 24 C31 20.6 34 20.4 37 21.6 C39 23.4 40 25.4 41 27.6 L43.2 29.2 L41.2 30.4 C41.2 33 39.2 35 36 35 C33 35 31 32 31 28 Z"
        fill={`url(#${id}-face)`}
      />
      <path d="M30 22 C32 20 36 20 38.5 22.4 C36 23 33.5 25 31.5 28 Z" fill={H.night} />
      <path
        d="M37.4 27 Q38.8 26.4 39.8 27.4"
        stroke={H.night}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M38 31.6 Q39.4 32.4 40.4 31.6"
        stroke={H.crimson}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
      />
      {/* The hat: a wide brim, a tall crown bending back at the tip, a violet band and a buckle. */}
      <path d="M16 22.5 C24 19 42 19 52 23 C46 26.4 22 26.4 16 22.5 Z" fill={`url(#${id}-hat)`} />
      <path
        d="M25 22 C27 14 30 6 35 -1 C37 -3.4 40 -4 42 -2 C39.6 -2 38 0 37.6 3 C38 10 40.6 16 43 22 C37 23.6 31 23.6 25 22 Z"
        fill={`url(#${id}-hat)`}
      />
      <path d="M25.6 20 C31 21.4 37 21.4 42.4 20 L41.4 16.6 C36 18 31 18 26.6 16.8 Z" fill={H.violet} />
      <rect
        x="31.6"
        y="16.4"
        width="4.4"
        height="4.4"
        rx="0.6"
        fill="none"
        stroke={H.pumpkin}
        strokeWidth="1"
      />
      <path d="M28 14 C30 8 32.6 3 36 -0.6" stroke={H.lilac} strokeWidth="0.9" opacity="0.4" fill="none" />
      {/* Her arm reaching to the ladle; the ladle stirs. */}
      <g className="halloween-stir">
        <path
          d="M37 38 C42 42 47 46 52 47"
          stroke={H.purple}
          strokeWidth="4.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="53.4" cy="47.4" r="2.2" fill={`url(#${id}-face)`} />
        <path d="M51 40 L66 72" stroke="oklch(45% 0.06 55)" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* The fire under the cauldron. */}
      <path d="M66 98 L90 98" stroke="oklch(35% 0.05 50)" strokeWidth="3" strokeLinecap="round" />
      <g className="halloween-flame">
        <path
          d="M70 97 C68 92 72 88 72 84 C75 88 76 86 78 82 C80 87 83 86 84 83 C87 88 88 93 86 97 Z"
          fill={`url(#${id}-fire)`}
        />
      </g>
      {/* The cauldron: round black iron, its rim catching the light, the brew bubbling. */}
      <path d="M58 96 L60 90 M94 96 L92 90" stroke={H.night} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M55 64 C55 82 63 92 77 92 C91 92 99 82 99 64 Z" fill={`url(#${id}-pot)`} />
      <path
        d="M60 70 C61 80 66 86 72 88"
        stroke={H.lilac}
        strokeWidth="1.4"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="77" cy="64" rx="24" ry="5.5" fill={H.night} />
      <ellipse cx="77" cy="64" rx="24" ry="5.5" fill="none" stroke={H.purple} strokeWidth="2" />
      <ellipse cx="77" cy="64" rx="20" ry="3.6" fill={`url(#${id}-brew)`} />
      {[
        { x: 70, r: 2.2, delay: 0 },
        { x: 80, r: 1.6, delay: -0.9 },
        { x: 86, r: 2, delay: -1.6 },
      ].map((bubble) => (
        <circle
          key={bubble.x}
          cx={bubble.x}
          cy="63"
          r={bubble.r}
          fill={H.mist}
          className="halloween-bubble"
          style={{ animationDelay: `${bubble.delay}s` }}
        />
      ))}
    </svg>
  )
}

// ---- graveyard props ---------------------------------------------------------------------------

/** viewBox 0 0 40 46, standing at (20, 46): an old headstone, rounded or square-shouldered. */
function Headstone({ shape }: { shape: "round" | "square" }) {
  const id = useSvgId("stone")
  const face = shape === "round" ? "M8 46 V18 C8 4 32 4 32 18 V46 Z" : "M9 46 V12 L14 6 H26 L31 12 V46 Z"
  return (
    <svg aria-hidden viewBox="0 0 40 46" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor={H.stone} />
          <stop offset="1" stopColor={H.stoneDeep} />
        </linearGradient>
      </defs>
      {/* Its thickness, then the face, lit by the moon on the left. */}
      <path d={face} fill={H.night} transform="translate(3 0)" />
      <path d={face} fill={`url(#${id})`} />
      <path
        d={shape === "round" ? "M9.5 30 V18 C9.5 9 15 6 20 5.6" : "M10.5 30 V12.6 L14.6 7.6 H22"}
        stroke={H.lilac}
        strokeWidth="1.2"
        fill="none"
        opacity="0.55"
        strokeLinecap="round"
      />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="800"
        fill={H.stoneDeep}
        fontFamily="Georgia, serif"
        letterSpacing="0.5"
      >
        RIP
      </text>
      <path
        d="M13 30 H27 M14 34 H26"
        stroke={H.stoneDeep}
        strokeWidth="1"
        opacity="0.7"
        strokeLinecap="round"
      />
      <path d="M13.2 30.8 H27" stroke={H.lilac} strokeWidth="0.5" opacity="0.4" />
      {/* Moss and grass at the foot. */}
      <path
        d="M4 46 C6 42 7 44 8 40 C9 44 10 42 12 45 C14 41 15 43 16 42 L18 46 Z M26 46 C27 42 29 43 30 39 C31 43 33 42 34 40 C35 43 36 44 38 46 Z"
        fill={H.dusk}
      />
    </svg>
  )
}

/** viewBox 0 0 130 170, rooted at (40, 170): a crooked bare tree, moonlit on its left edge. */
function DeadTree() {
  const id = useSvgId("tree")
  const trunk =
    "M30 170 C36 148 38 126 33 104 C29 88 20 76 6 68 C18 69 28 76 34 84 C34 69 30 55 21 45 C13 37 5 35 -2 37 C7 30 18 32 26 39 C30 28 30 17 25 6 C32 15 37 28 37 42 C41 32 49 23 60 20 C53 27 47 36 43 48 C45 62 47 74 49 86 C57 72 70 64 86 62 C98 60 108 54 116 44 C114 57 101 68 86 70 C73 72 63 80 57 94 C54 114 56 140 64 170 Z"
  return (
    <svg aria-hidden viewBox="0 0 130 170" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={H.purple} />
          <stop offset="0.35" stopColor={H.dusk} />
          <stop offset="1" stopColor={H.night} />
        </linearGradient>
      </defs>
      <path d={trunk} fill={`url(#${id})`} />
      <g stroke={H.dusk} strokeLinecap="round" fill="none">
        <path d="M100 58 C106 50 108 42 106 34" strokeWidth="2.4" />
        <path d="M70 66 C72 56 70 48 66 42" strokeWidth="2" />
        <path d="M14 39 C10 30 11 22 15 16" strokeWidth="2" />
        <path d="M52 24 C56 16 62 12 68 12" strokeWidth="1.8" />
        <path d="M14 70 C6 74 0 80 -2 88" strokeWidth="1.8" />
      </g>
      <path
        d="M32 164 C36 140 36 118 31 102 C27 90 19 80 9 72"
        stroke={H.lilac}
        strokeWidth="1"
        opacity="0.35"
        fill="none"
      />
    </svg>
  )
}

/** viewBox 0 0 130 104, standing on y 104: a haunted house with a turret, some windows glowing. */
function HauntedHouse() {
  return (
    <svg aria-hidden viewBox="0 0 130 104" className="block size-full" overflow="visible">
      <g fill="oklch(23% 0.065 302)">
        <path d="M26 104 V58 L52 34 L78 58 V104 Z" />
        <path d="M72 104 V68 H116 V104 Z" />
        <path d="M66 70 L93 50 L122 70 Z" />
        <path d="M8 104 V46 H30 V104 Z" />
        <path d="M3 48 C11 36 15 22 19 6 C22 22 27 36 35 48 Z" />
        <path d="M58 42 V26 H65 V48 Z" />
        <path d="M96 56 V44 H101 V60 Z" />
      </g>
      <path d="M19 6 C16 22 12 34 4 47" stroke={H.violet} strokeWidth="0.9" opacity="0.5" fill="none" />
      <path d="M52 34 L27 57" stroke={H.violet} strokeWidth="0.9" opacity="0.5" />
      <g fill={H.ember}>
        <rect x="14" y="56" width="6" height="9" rx="3" opacity="0.9" />
        <rect x="36" y="66" width="7" height="9" opacity="0.85" className="halloween-window" />
        <rect x="60" y="66" width="7" height="9" opacity="0.25" />
        <rect x="36" y="84" width="7" height="9" opacity="0.3" />
        <rect x="86" y="78" width="8" height="8" opacity="0.85" />
        <rect x="100" y="78" width="8" height="8" opacity="0.3" />
        <circle cx="52" cy="50" r="3.4" opacity="0.8" />
      </g>
      <path d="M50 104 V86 C50 82 58 82 58 86 V104 Z" fill={H.night} />
    </svg>
  )
}

// ---- candy -------------------------------------------------------------------------------------

/** A candy corn in the motif's 0 0 20 20 box: a white tip, an orange middle, a yellow base, a shine. */
function CandyCorn() {
  const clip = useSvgId("corn")
  const kernel =
    "M10 1.5 C12 1.5 17.5 13 17.5 16 C17.5 18.6 14 19 10 19 C6 19 2.5 18.6 2.5 16 C2.5 13 8 1.5 10 1.5 Z"
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={kernel} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y="0" width="20" height="20" fill={H.ember} />
        <rect x="0" y="7.6" width="20" height="6.4" fill={H.pumpkin} />
        <rect x="0" y="0" width="20" height="7.6" fill={H.bone} />
        <rect x="11" y="0" width="9" height="20" fill={H.pumpkinDeep} opacity="0.25" />
      </g>
      <path
        d="M8 5 C7 8 5.6 11.6 4.8 15"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
        fill="none"
      />
    </g>
  )
}

/** A wrapped candy, its twisted ends fanned, centred on (0, 0) and about 26 wide. */
function Wrapped({ color }: { color: string }) {
  const id = useSvgId("wrapped")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(color, 50)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={darker(color, 35)} />
        </radialGradient>
      </defs>
      <path
        d="M-6 -1 L-13 -6 C-14 -2 -14 2 -13 6 L-6 1 Z M6 -1 L13 -6 C14 -2 14 2 13 6 L6 1 Z"
        fill={lighter(color, 30)}
      />
      <path
        d="M-6 0 L-12 -3 M-6 0 L-12 3 M6 0 L12 -3 M6 0 L12 3"
        stroke={darker(color, 25)}
        strokeWidth="0.6"
        opacity="0.6"
      />
      <ellipse cx="0" cy="0" rx="7" ry="6" fill={`url(#${id})`} />
      <path d="M-4 -6 C-1 -2 1 2 4 5.6" stroke={H.night} strokeWidth="2" opacity="0.25" fill="none" />
      <ellipse
        cx="-2.6"
        cy="-2.6"
        rx="2.2"
        ry="1.1"
        fill="white"
        opacity="0.7"
        transform="rotate(-30 -2.6 -2.6)"
      />
    </g>
  )
}

/** A swirl lollipop, orange and violet, its disc on (0, 0), the stick going down. */
function Lollipop() {
  const id = useSvgId("lolly")
  const swirl = Array.from({ length: 64 }, (_, i) => {
    const t = (i + 1) / 64
    const angle = t * 3 * Math.PI * 2
    return `${round(Math.cos(angle) * 12 * t)} ${round(Math.sin(angle) * 12 * t)}`
  })
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(H.pumpkinLight, 40)} />
          <stop offset="0.55" stopColor={H.pumpkin} />
          <stop offset="1" stopColor={H.pumpkinDeep} />
        </radialGradient>
      </defs>
      <path d="M0 10 V44" stroke={H.bone} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M0 10 V44" stroke={H.boneShade} strokeWidth="0.8" transform="translate(0.8 0)" />
      <circle r="13" fill={`url(#${id})`} />
      <path
        d={`M0 0 L${swirl.join(" L")}`}
        stroke={H.violet}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="-5" cy="-6" rx="4" ry="2" fill="white" opacity="0.55" transform="rotate(-35 -5 -6)" />
    </g>
  )
}

/** PoliNetwork's lollipop: the logo as its disc, wrapped in cellophane, the stick going down. */
function PnLollipop() {
  return (
    <g>
      <path d="M0 10 V44" stroke={H.bone} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M0 10 V44" stroke={H.boneShade} strokeWidth="0.8" transform="translate(0.8 0)" />
      <circle r="15" fill={H.mist} opacity="0.18" />
      <PnLogo size={27} />
      <ellipse
        cx="-5.4"
        cy="-6.6"
        rx="4.4"
        ry="2"
        fill="white"
        opacity="0.4"
        transform="rotate(-35 -5.4 -6.6)"
      />
      {/* The cellophane twisted round the stick, with a violet ribbon. */}
      <path d="M-5 14 C-2 11 2 11 5 14 L3 17 C1 16 -1 16 -3 17 Z" fill={H.mist} opacity="0.55" />
      <path d="M-3.4 15.6 C-1 14.6 1 14.6 3.4 15.6" stroke={H.violet} strokeWidth="1.4" fill="none" />
    </g>
  )
}

/** A PoliNetwork sweet: the logo in a blue wrapper, its twisted ends fanned, about 26 wide. */
function PnWrapped() {
  return (
    <g>
      <path
        d="M-6 -1 L-13 -6 C-14 -2 -14 2 -13 6 L-6 1 Z M6 -1 L13 -6 C14 -2 14 2 13 6 L6 1 Z"
        fill={mix(PN.blue, "white", 60)}
      />
      <path
        d="M-6 0 L-12 -3 M-6 0 L-12 3 M6 0 L12 -3 M6 0 L12 3"
        stroke={PN.navy}
        strokeWidth="0.6"
        opacity="0.6"
      />
      <PnLogo size={14.4} />
      <ellipse cx="-3" cy="-3.2" rx="2.2" ry="1" fill="white" opacity="0.5" transform="rotate(-30 -3 -3.2)" />
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

const STARS = Array.from({ length: 18 }, (_, i) => ({
  left: round(scatter(i, 1) * 100),
  top: round(6 + scatter(i, 2) * 50),
  size: round(1.2 + scatter(i, 3) * 1.6),
  twinkle: i % 3 === 0,
  delay: round(-scatter(i, 4) * 4),
  duration: round(2.8 + scatter(i, 5) * 3),
}))

function falling(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: round(3 + scatter(i, salt) * 94),
      kind:
        i % 4 === 1 ? ("pn" as const) : scatter(i, salt + 6) > 0.75 ? ("star" as const) : ("corn" as const),
      size: [12, 15, 19][layer] as number,
      opacity: [0.65, 0.85, 1][layer] as number,
      duration: round(([24, 19, 15][layer] as number) + scatter(i, salt + 2) * 5),
      delay: round(-scatter(i, salt + 3) * 26),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 70),
      spin: Math.round((scatter(i, salt + 5) > 0.5 ? 1 : -1) * (140 + scatter(i, salt + 7) * 240)),
      fall,
    }
  })
}

const SCENE_CANDY = falling(8, 13, "calc(100svh + 3rem)")
const BOX_CANDY = falling(11, 29, "18rem")

/** Candy corn, PoliNetwork sweets and little violet sparks tumbling down. */
function CandyFall({ items }: { items: ReturnType<typeof falling> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((item, i) => (
        <svg
          aria-hidden
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          viewBox="0 0 20 20"
          width={item.kind === "star" ? item.size * 0.6 : item.size}
          height={item.kind === "star" ? item.size * 0.6 : item.size}
          className="halloween-fall absolute -top-6"
          overflow="visible"
          style={
            {
              left: `${item.left}%`,
              opacity: item.opacity,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
              "--drift": `${item.drift}px`,
              "--spin": `${item.spin}deg`,
              "--fall": item.fall,
            } as CSSProperties
          }
        >
          {item.kind === "star" ? (
            <path d={SPARKLE_PATH} fill={H.lilac} />
          ) : item.kind === "pn" ? (
            <g transform="translate(10 10) scale(0.74)">
              <PnWrapped />
            </g>
          ) : (
            <CandyCorn />
          )}
        </svg>
      ))}
    </div>
  )
}

/** The moon's face in a 0 0 100 100 box: warm and glowing, soft seas, two thin wisps of cloud. */
function MoonFace() {
  const id = useSvgId("moon")
  return (
    <>
      <defs>
        <radialGradient id={`${id}-disc`} cx="0.4" cy="0.36" r="0.72">
          <stop offset="0" stopColor="oklch(99% 0.02 95)" />
          <stop offset="0.5" stopColor={H.moon} />
          <stop offset="1" stopColor={H.moonDeep} />
        </radialGradient>
        <radialGradient id={`${id}-sea`}>
          <stop offset="0" stopColor="oklch(76% 0.1 60)" stopOpacity="0.32" />
          <stop offset="0.7" stopColor="oklch(76% 0.1 60)" stopOpacity="0.18" />
          <stop offset="1" stopColor="oklch(76% 0.1 60)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-wisp`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={H.purple} stopOpacity="0" />
          <stop offset="0.35" stopColor={H.purple} stopOpacity="0.5" />
          <stop offset="0.75" stopColor={H.purple} stopOpacity="0.38" />
          <stop offset="1" stopColor={H.purple} stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#${id}-disc)`} />
      <g fill={`url(#${id}-sea)`}>
        <ellipse cx="36" cy="36" rx="15" ry="12" />
        <ellipse cx="65" cy="28" rx="9" ry="8" />
        <ellipse cx="60" cy="62" rx="17" ry="13" />
        <circle cx="28" cy="66" r="7" />
        <circle cx="80" cy="48" r="6" />
      </g>
      <path
        d="M12 24 C22 14 34 8 48 6"
        stroke="white"
        strokeWidth="1.6"
        opacity="0.3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-18 71 C10 67 40 70 62 69.4 C80 68.8 96 65.6 112 63 C96 68.4 76 71.8 58 72.2 C34 72.6 10 73 -18 71 Z"
        fill={`url(#${id}-wisp)`}
      />
      <path
        d="M20 84 C44 82 74 82.6 120 78 C100 82.6 74 85.4 52 85.6 C40 85.6 30 85 20 84 Z"
        fill={`url(#${id}-wisp)`}
        opacity="0.7"
      />
    </>
  )
}

/** The huge harvest moon with its orange halo. */
function Moon({ className }: { className?: string }) {
  return (
    <div className={className}>
      <span
        className="halloween-halo absolute -inset-[60%] block rounded-full"
        style={{
          background: `radial-gradient(closest-side, ${mix(H.moonDeep, "transparent", 50)}, ${mix(H.violet, "transparent", 22)} 55%, transparent)`,
        }}
      />
      <svg aria-hidden viewBox="0 0 100 100" className="relative block size-full" overflow="visible">
        <MoonFace />
      </svg>
    </div>
  )
}

const FLOCK = [
  { x: 0, y: 0, size: 30, delay: 0 },
  { x: 34, y: -16, size: 22, delay: -0.17 },
  { x: 58, y: 10, size: 18, delay: -0.31 },
]

/** Where things stand on the graveyard: distance from the edge, height above the bottom, width (px). */
const STONES = [
  { left: "34%", bottom: 40, width: 30, shape: "round", tilt: -4 },
  { left: "54%", bottom: 50, width: 24, shape: "square", tilt: 5 },
  { left: "74%", bottom: 34, width: 32, shape: "square", tilt: -2 },
  { left: "88%", bottom: 54, width: 22, shape: "round", tilt: 7 },
] as const

const PUMPKINS = [
  { left: "27%", bottom: 8, width: 40, lit: true, delay: 0, pn: false },
  { left: "47%", bottom: 22, width: 22, lit: false, delay: 0, pn: false },
  { left: "64%", bottom: 6, width: 32, lit: true, delay: -1.3, pn: false },
  { left: "92%", bottom: 12, width: 44, lit: true, delay: -2.1, pn: true },
]

function ScenePumpkin({ left, bottom, width, lit, delay, pn }: (typeof PUMPKINS)[number]) {
  return (
    <svg
      aria-hidden
      viewBox="-60 -60 120 100"
      className="absolute -translate-x-1/2"
      style={{ left, bottom, width, height: (width * 100) / 120, "--flicker": `${delay}s` } as CSSProperties}
      overflow="visible"
    >
      {lit && <PumpkinGlow r={74} flicker />}
      <Pumpkin lit={lit} dim={0.22} flicker={lit} carve={pn ? "network" : "face"} />
    </svg>
  )
}

function Graveyard() {
  const far = useSvgId("far-hill")
  const near = useSvgId("near-hill")
  const fog = `radial-gradient(closest-side, ${mix(H.lilac, "transparent", 30)}, transparent)`
  return (
    <div className="absolute inset-x-0 bottom-0 h-[max(10.5rem,24svh)]">
      {/* The far hill and the haunted house on it. */}
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={far} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(27% 0.08 303)" />
            <stop offset="1" stopColor={H.dusk} />
          </linearGradient>
        </defs>
        <path d="M0 120 C260 70 520 60 800 96 S1340 40 1600 70 V300 H0 Z" fill={`url(#${far})`} />
        <path
          d="M0 120 C260 70 520 60 800 96 S1340 40 1600 70"
          stroke={H.violet}
          strokeWidth="2"
          opacity="0.35"
          fill="none"
        />
      </svg>
      <div className="absolute right-[3%] bottom-[62%] h-[64px] w-[80px]">
        <HauntedHouse />
      </div>
      <div className="absolute bottom-[26%] -left-6 h-[150px] w-[115px]">
        <DeadTree />
      </div>
      {/* The near ground, nearly black, its edge catching the moonlight. */}
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={near} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(21% 0.06 303)" />
            <stop offset="0.5" stopColor={H.night} />
          </linearGradient>
        </defs>
        <path d="M0 190 C300 150 640 160 940 182 S1420 140 1600 160 V300 H0 Z" fill={`url(#${near})`} />
        <path
          d="M0 190 C300 150 640 160 940 182 S1420 140 1600 160"
          stroke={H.lilac}
          strokeWidth="2"
          opacity="0.3"
          fill="none"
        />
      </svg>
      {/* A ghost rising from behind a headstone now and then. */}
      <svg
        aria-hidden
        viewBox="-40 -40 80 80"
        className="halloween-rise absolute h-[44px] w-[44px] -translate-x-1/2"
        style={{ left: "54%", bottom: 58 }}
        overflow="visible"
      >
        <Ghost />
      </svg>
      {STONES.map((stone) => (
        <div
          key={stone.left}
          className="absolute -translate-x-1/2"
          style={{
            left: stone.left,
            bottom: stone.bottom,
            width: stone.width,
            height: (stone.width * 46) / 40,
            rotate: `${stone.tilt}deg`,
          }}
        >
          <Headstone shape={stone.shape} />
        </div>
      ))}
      <div className="absolute bottom-[4px] left-[2%] h-[76px] w-[84px]">
        <WitchAtCauldron />
      </div>
      {PUMPKINS.map((pumpkin) => (
        <ScenePumpkin key={pumpkin.left} {...pumpkin} />
      ))}
      {/* The skeleton strolls right; later the vampire strolls left. */}
      <div className="halloween-walk absolute inset-x-0 bottom-[6px]">
        <div className="absolute bottom-0 left-full h-[60px] w-[36px]">
          <div className="halloween-step size-full">
            <Skeleton />
          </div>
        </div>
      </div>
      <div className="halloween-walk halloween-walk-back absolute inset-x-0 bottom-[2px]">
        <div className="absolute bottom-0 left-full h-[66px] w-[40px] -scale-x-100">
          <div className="halloween-step size-full">
            <Vampire />
          </div>
        </div>
      </div>
      {/* Low mist drifting over the graves. */}
      <span
        className="halloween-mist absolute -bottom-6 -left-[20%] block h-20 w-[80%]"
        style={{ background: fog, opacity: 0.35 }}
      />
      <span
        className="halloween-mist halloween-mist-back absolute -bottom-8 left-[40%] block h-24 w-[90%]"
        style={{ background: fog, opacity: 0.28 }}
      />
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: H.night }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(50rem 18rem at 50% 100%, oklch(58% 0.17 45 / 0.6), oklch(42% 0.17 330 / 0.35) 45%, transparent 75%), linear-gradient(to bottom, ${H.night} 0%, oklch(18% 0.05 300) 30%, oklch(25% 0.1 303) 62%, oklch(33% 0.13 312) 100%)`,
        }}
      >
        {STARS.map((star) => (
          <span
            key={`${star.left}-${star.top}`}
            className={star.twinkle ? "halloween-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: H.mist,
              boxShadow: `0 0 ${star.size * 2}px ${mix(H.lilac, "transparent", 60)}`,
              opacity: star.twinkle ? undefined : 0.5,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
        {/* The moon, the bats crossing it, a ghost drifting the other way. */}
        <div className="absolute inset-x-0 top-[max(5.5rem,12svh)] h-40">
          <Moon className="absolute top-0 left-[6%] size-32" />
          <div className="halloween-bats absolute inset-x-0 top-[10%]">
            <div className="absolute left-full h-12 w-24">
              {FLOCK.map((bat) => (
                <div
                  key={bat.x}
                  className="halloween-bob absolute"
                  style={{ left: bat.x, top: bat.y, animationDelay: `${bat.delay * 6}s` }}
                >
                  <Bat delay={bat.delay} style={{ width: bat.size }} />
                </div>
              ))}
            </div>
          </div>
          <div className="halloween-drift absolute inset-x-0 top-[48%]">
            <div className="absolute left-full h-14 w-14">
              <div className="halloween-float size-full">
                <svg aria-hidden viewBox="-40 -40 80 80" className="block size-full" overflow="visible">
                  <Ghost treat />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <Graveyard />
        <CandyFall items={SCENE_CANDY} />
      </div>
    </div>
  )
}

// ---- the waiting screen: jack-o'-lanterns and a cauldron of sweets under the moon ------------------

const HERO_STARS = [
  { x: 150, y: 24, size: 7, delay: 0 },
  { x: 214, y: 62, size: 6, delay: -1.2 },
  { x: 44, y: 120, size: 6, delay: -2.2 },
]

/** What fills the cauldron, back to front. */
const SWEETS = [
  { x: 38, y: 146, kind: "lolly", rotate: -14 },
  { x: 58, y: 142, kind: "pnLolly", rotate: 16 },
  { x: 56, y: 153, kind: "corn", rotate: 18 },
  { x: 30, y: 158, kind: "orange", rotate: -20 },
  { x: 47, y: 159, kind: "pn", rotate: 12 },
  { x: 64, y: 159, kind: "corn", rotate: -8 },
] as const

function HeroSweet({ kind }: { kind: (typeof SWEETS)[number]["kind"] }) {
  if (kind === "lolly") return <Lollipop />
  if (kind === "pnLolly") return <PnLollipop />
  if (kind === "pn") return <PnWrapped />
  if (kind === "corn")
    return (
      <g transform="scale(0.8) translate(-10 -10)">
        <CandyCorn />
      </g>
    )
  return <Wrapped color={kind === "orange" ? H.pumpkin : H.violet} />
}

function Hero() {
  const sky = useSvgId("hero-sky")
  const pane = useSvgId("hero-window")
  const ground = useSvgId("hero-ground")
  const shadow = useSvgId("hero-shadow")
  const pot = useSvgId("hero-pot")
  const halo = useSvgId("hero-halo")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={H.night} />
            <stop offset="0.5" stopColor={H.plum} />
            <stop offset="0.85" stopColor="oklch(40% 0.15 318)" />
            <stop offset="1" stopColor="oklch(58% 0.17 42)" />
          </linearGradient>
          <radialGradient id={halo}>
            <stop offset="0.4" stopColor={H.moonDeep} stopOpacity="0.5" />
            <stop offset="0.7" stopColor={H.violet} stopOpacity="0.2" />
            <stop offset="1" stopColor={H.violet} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={H.purple} />
            <stop offset="0.45" stopColor={H.dusk} />
            <stop offset="1" stopColor={H.night} />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={H.night} stopOpacity="0.3" />
            <stop offset="1" stopColor={H.night} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={pot} cx="0.32" cy="0.25" r="0.85">
            <stop offset="0" stopColor={H.violetDeep} />
            <stop offset="0.45" stopColor={H.dusk} />
            <stop offset="1" stopColor={H.night} />
          </radialGradient>
          <clipPath id={pane}>
            <circle cx="130" cy="100" r="94" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="199" rx="118" ry="8" fill={`url(#${shadow})`} />

        {/* A round window on the night: the moon, bats, a ghost, the haunted house on its hill. */}
        <g clipPath={`url(#${pane})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="96" cy="68" r="58" fill={`url(#${halo})`} className="halloween-halo" />
          <svg aria-hidden x="60" y="32" width="72" height="72" viewBox="0 0 100 100" overflow="visible">
            <MoonFace />
          </svg>
          {[
            [160, 40],
            [190, 30],
            [64, 30],
            [208, 92],
            [176, 108],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill={H.mist} opacity="0.8" />
          ))}
          <g transform="translate(150 54)">
            <g className="halloween-bob">
              <svg
                aria-hidden
                x="-14"
                y="-7"
                width="28"
                height="14"
                viewBox="-24 -12 48 24"
                overflow="visible"
              >
                <BatShape delay={-0.2} />
              </svg>
            </g>
          </g>
          <g transform="translate(124 34)">
            <g className="halloween-bob" style={{ animationDelay: "-1.2s" }}>
              <svg
                aria-hidden
                x="-9"
                y="-4.5"
                width="18"
                height="9"
                viewBox="-24 -12 48 24"
                overflow="visible"
              >
                <BatShape delay={-0.35} />
              </svg>
            </g>
          </g>
          {/* The hill, the house, a bare tree. */}
          <path
            d="M30 150 C70 136 110 132 150 138 C180 142 210 132 232 128 V200 H30 Z"
            fill="oklch(23% 0.065 302)"
          />
          <svg aria-hidden x="150" y="86" width="70" height="56" viewBox="0 0 130 104" overflow="visible">
            <HauntedHouse />
          </svg>
          <svg aria-hidden x="34" y="84" width="54" height="70" viewBox="0 0 130 170" overflow="visible">
            <DeadTree />
          </svg>
          {/* A spider letting itself down on its thread. */}
          <g className="halloween-spider">
            <path d="M70 0 V44" stroke={H.mist} strokeWidth="0.6" opacity="0.7" />
            <g stroke={H.night} strokeWidth="1.1" strokeLinecap="round" fill="none">
              <path d="M66 46 l-5 -4 l-2 -4 M66 48 l-6 0 l-2 -3 M66 50 l-5 4 l-1 4 M74 46 l5 -4 l2 -4 M74 48 l6 0 l2 -3 M74 50 l5 4 l1 4" />
            </g>
            <circle cx="70" cy="44" r="2.6" fill={H.night} />
            <ellipse cx="70" cy="49.5" rx="4.2" ry="5" fill={H.dusk} />
            <ellipse cx="68.6" cy="47.8" rx="1.4" ry="2" fill={H.violet} opacity="0.6" />
          </g>
        </g>
        <circle cx="130" cy="100" r="94" fill="none" stroke="white" strokeWidth="3" opacity="0.9" />

        {/* The ground in front: a mound of dark earth, lit by the lanterns. */}
        <path
          d="M12 176 C24 160 60 152 98 154 C116 155 128 150 144 150 C182 150 226 156 248 176 C250 190 214 200 130 200 C46 200 10 190 12 176 Z"
          fill={`url(#${ground})`}
        />
        <path
          d="M20 172 C34 160 66 155 98 156"
          stroke={H.lilac}
          strokeWidth="1.6"
          opacity="0.5"
          fill="none"
          strokeLinecap="round"
        />
        <g fill={H.night} opacity="0.6">
          <path d="M28 176 l2 -7 l2 6 l2 -5 l1 6 Z M222 174 l2 -6 l2 5 l2 -7 l2 8 Z M150 158 l2 -5 l1.6 4 l2 -6 l1.4 7 Z" />
        </g>

        {/* A small headstone behind, on the right. */}
        <svg aria-hidden x="198" y="128" width="34" height="40" viewBox="0 0 40 46" overflow="visible">
          <Headstone shape="round" />
        </svg>

        {/* The big lantern, PoliNetwork's network carved in it, and a small jack-o'-lantern beside. */}
        <g transform="translate(124 154) scale(0.86)">
          <PumpkinGlow r={86} flicker />
          <Pumpkin lit flicker carve="network" />
        </g>
        <g
          transform="translate(190 176) scale(0.42) rotate(-6)"
          style={{ "--flicker": "-1.1s" } as CSSProperties}
        >
          <PumpkinGlow r={70} flicker />
          <Pumpkin lit flicker />
        </g>

        {/* The cauldron full of sweets: its mouth behind them, its body and front lip in front. */}
        <path d="M24 194 L26 188 M70 194 L68 188" stroke={H.night} strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="47" cy="161" rx="28" ry="5.6" fill={H.dusk} />
        <ellipse cx="47" cy="161.4" rx="24.6" ry="4.2" fill={H.night} />
        {SWEETS.map((sweet) => (
          <g
            key={`${sweet.x}-${sweet.y}`}
            transform={`translate(${sweet.x} ${sweet.y}) rotate(${sweet.rotate})`}
          >
            <HeroSweet kind={sweet.kind} />
          </g>
        ))}
        <path
          d="M19 161 C19 180 28 190 47 190 C66 190 75 180 75 161 C75 164.8 63 166.8 47 166.8 C31 166.8 19 164.8 19 161 Z"
          fill={`url(#${pot})`}
        />
        <path
          d="M19 161 C19 164.8 31 166.8 47 166.8 C63 166.8 75 164.8 75 161 V163.4 C75 167.4 63 169.8 47 169.8 C31 169.8 19 167.4 19 163.4 Z"
          fill={H.plum}
        />
        <path
          d="M20 162.6 C24 165.4 34 166.6 47 166.6"
          stroke={H.lilac}
          strokeWidth="1"
          fill="none"
          opacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M26 172 C27 180 32 185 40 187"
          stroke={H.lilac}
          strokeWidth="1.4"
          opacity="0.4"
          fill="none"
          strokeLinecap="round"
        />
        {/* A little ghost floating out of the window, over the frame. */}
        <g transform="translate(206 104) scale(0.62)">
          <g className="halloween-float">
            <Ghost treat />
          </g>
        </g>
        {HERO_STARS.map((star) => (
          <g
            key={star.x}
            transform={`translate(${star.x - star.size / 2} ${star.y - star.size / 2}) scale(${star.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={H.lilac}
              className="halloween-twinkle"
              style={{ animationDelay: `${star.delay}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A little jack-o'-lantern worn as a hat, its candle lit. */
function Topper() {
  return (
    <g transform="translate(0 -9.4) scale(0.25)">
      <Pumpkin lit />
    </g>
  )
}

function Particles() {
  return <CandyFall items={BOX_CANDY} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const halloweenLook: Look = {
  id: "halloween",
  Scene,
  strip: false,
  night: true,
  cards: true,
  motif: JACK,
  colors: {
    light: H.pumpkinLight,
    main: H.pumpkin,
    deep: H.pumpkinDeep,
    accent: H.violet,
    accentDeep: H.violetDeep,
    accentInk: H.white,
    ink: H.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: H.dusk, text: H.pumpkinLight },
      { fill: H.pumpkin, text: H.night },
      { fill: H.violetDeep, text: H.white },
      { fill: H.bone, text: H.ink },
      { fill: PN.blue, text: H.white },
      { fill: H.pumpkinLight, text: H.night },
    ],
    mine: { fill: H.lilac, text: H.night },
    rim: H.night,
    seam: H.pumpkinLight,
    bulbs: [H.ember, H.pumpkin, H.lilac, H.bone],
  },
  confetti: [H.pumpkin, H.violet, PN.blue, H.bone, H.ember, H.lilac, H.pumpkinDeep],
  bars: {
    mine: stripes(H.pumpkin, "oklch(64% 0.18 46)"),
    other: stripes(H.purple, "oklch(42% 0.14 303)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(H.violet, H.purple), text: H.white },
    weak: { fill: sheen(H.ghost, H.mist), text: H.ink },
    mine: { fill: sheen(H.pumpkinLight, H.pumpkin), text: H.night },
    cap: null,
  },
  podium: [
    { fill: sheen(H.pumpkinLight, H.pumpkinDeep), text: H.night },
    { fill: sheen(H.violet, H.violetDeep), text: H.white },
    { fill: sheen(H.bone, H.boneShade), text: H.ink },
  ],
  Hero,
  Topper,
  Particles,
}
