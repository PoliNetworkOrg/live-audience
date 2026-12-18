import type { SVGProps } from "react"

/**
 * PoliNetwork's logo, drawn again in SVG so a theme can paint it its own way: a Christmas bauble,
 * a firework, a pink "O", a flower. Same shapes as `assets/logo.svg` (a disc, a ring and the
 * network of six nodes), in a box from -10 to 10 centred on 0.
 */

/** The colours of the real logo. */
export const PN = {
  blue: "#1055AD",
  navy: "#20478F",
  white: "#FEFEFE",
} as const

/** The six nodes: centre and radius. */
export const PN_NODES = [
  { x: -4.27, y: -3.83, r: 1.08 },
  { x: -0.44, y: -2.23, r: 0.65 },
  { x: 1.92, y: -5.15, r: 0.88 },
  { x: 5.15, y: -0.17, r: 1.21 },
  { x: -4.77, y: 3.06, r: 0.85 },
  { x: 0.42, y: 4.88, r: 1.06 },
] as const

/** Links drawn as solid lines, and as dotted ones (pairs of node indexes). */
export const PN_LINKS = [
  [0, 1],
  [1, 2],
  [2, 5],
  [5, 3],
  [4, 5],
] as const
export const PN_DOTTED = [
  [0, 4],
  [1, 4],
  [2, 3],
  [4, 3],
] as const

/**
 * Only the network: nodes and links, no disc. `nodeScale` makes the nodes bigger or smaller,
 * `dotted` leaves out the dotted links (they get lost when small).
 */
export function PnNetwork({
  color = PN.white,
  nodeScale = 1,
  dotted = true,
  ...props
}: { color?: string; nodeScale?: number; dotted?: boolean } & SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      {PN_LINKS.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={PN_NODES[a].x}
          y1={PN_NODES[a].y}
          x2={PN_NODES[b].x}
          y2={PN_NODES[b].y}
          stroke={color}
          strokeWidth={0.46}
          strokeLinecap="round"
        />
      ))}
      {dotted &&
        PN_DOTTED.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={PN_NODES[a].x}
            y1={PN_NODES[a].y}
            x2={PN_NODES[b].x}
            y2={PN_NODES[b].y}
            stroke={color}
            strokeWidth={0.22}
            strokeLinecap="round"
            strokeDasharray="0.01 0.38"
          />
        ))}
      {PN_NODES.map((node) => (
        <circle key={`${node.x}`} cx={node.x} cy={node.y} r={node.r * nodeScale} fill={color} />
      ))}
    </g>
  )
}

/**
 * The whole logo, centred on (x, y) and `size` wide: disc, ring and network. Every colour can
 * change; `ring: null` draws the disc alone (for an egg, a ball, a bauble that has its own edge).
 */
export function PnLogo({
  x = 0,
  y = 0,
  size = 20,
  disc = PN.blue,
  ring = PN.white,
  rim = PN.navy,
  ink = PN.white,
  dotted = true,
  ...props
}: {
  x?: number
  y?: number
  size?: number
  disc?: string
  ring?: string | null
  rim?: string | null
  ink?: string
  dotted?: boolean
} & SVGProps<SVGGElement>) {
  const scale = size / 20
  return (
    <g {...props}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {rim && <circle r={9.95} fill={rim} />}
        {ring && <circle r={9.8} fill={ring} />}
        <circle r={ring ? 9 : 9.95} fill={disc} />
        <PnNetwork color={ink} dotted={dotted} />
      </g>
    </g>
  )
}

/** The logo as a standalone image, for HTML (a badge, a sticker). */
export function PnLogoSvg({ className, ...colors }: Parameters<typeof PnLogo>[0] & { className?: string }) {
  return (
    <svg aria-hidden viewBox="-10 -10 20 20" className={className}>
      <PnLogo {...colors} />
    </svg>
  )
}
