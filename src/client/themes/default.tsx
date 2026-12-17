import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { Orbit } from "../brand.tsx"
import type { Look } from "./types.ts"

/** No theme: PoliNetwork's blues, its backdrop, and the logo in its glass rings. */

function Hero() {
  return (
    <div aria-hidden className="relative mx-auto mb-10 w-52">
      <Orbit className="w-52" />
      {/* Waves going out from the logo: "listening". */}
      {[0, 1, 2].map((wave) => (
        <span
          key={wave}
          className="animate-signal pointer-events-none absolute inset-[30%] rounded-full border-2 border-sky-400/60"
          style={{ animationDelay: `${wave * 1.2}s` }}
        />
      ))}
    </div>
  )
}

export const defaultLook: Look = {
  id: "default",
  Scene: null,
  strip: false,
  night: false,
  cards: false,
  motif: SPARKLE_PATH,
  colors: {
    light: "#6fb4ff",
    main: "#2b7fff",
    deep: "#1156ae",
    accent: "#ffb900",
    accentDeep: "#cf8500",
    accentInk: "#3b2600",
    ink: "#1156ae",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: "#1156ae", text: "#ffffff" },
      { fill: "#51a2ff", text: "#0f172a" },
      { fill: "#0069a8", text: "#ffffff" },
      { fill: "#74d4ff", text: "#0f172a" },
      { fill: "#155dfc", text: "#ffffff" },
      { fill: "#00a6f4", text: "#0f172a" },
    ],
    mine: { fill: "#ffb900", text: "#0f172a" },
    rim: "#ffffff",
    seam: "#ffffff",
    bulbs: ["#51a2ff", "#ffffff", "#74d4ff"],
  },
  confetti: ["#1156ae", "#51a2ff", "#74d4ff", "#0069a8", "#00d492", "#ffb900", "#ffffff"],
  bars: { mine: "#1156ae", other: "rgb(81 162 255 / 0.7)", moving: false },
  words: {
    kind: "free",
    inks: ["#1156ae", "#0284c7", "#3b82f6", "#075985", "#6366f1", "#0891b2"],
    highlight: "rgb(255 185 0 / 0.55)",
  },
  podium: [
    { fill: "linear-gradient(180deg, #2b7fff, #1156ae)", text: "#ffffff" },
    { fill: "linear-gradient(180deg, #74d4ff, #51a2ff)", text: "#0f172a" },
    { fill: "linear-gradient(180deg, #b8e6fe, #74d4ff)", text: "#0f172a" },
  ],
  Hero,
  Topper: null,
  Particles: null,
}
