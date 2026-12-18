import type { CSSProperties } from "react"
import { darker, lighter, Motif, mix, sphere } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./cards.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A card trick. A deck slides in and is riffled (two packets bending, cards falling in turn), the
 * cards spring in an arc from one hand to the other, open in a fan, and the magic card floats up out
 * of the middle spinning, turns to its gilt face at 2.7 s, and a gleam sweeps across it.
 */

const DECK = [0, 1, 2, 3, 4, 5, 6, 7]

export default function Cards({ look, value }: RevealProps) {
  const back = backStyle(look, false)
  const { accent, light } = look.colors
  return (
    <div className={cx("absolute inset-0", look.quiet && "cards-quiet")}>
      {/* Every card is placed from this point, where the magic card ends up. */}
      <div className="absolute top-[118px] left-1/2">
        <div
          className="cards-rays absolute -top-[150px] -left-[150px] size-[300px] rounded-full"
          style={{
            background: look.quiet
              ? `radial-gradient(closest-side, ${mix(light, "transparent", 55)}, transparent)`
              : `radial-gradient(closest-side, ${mix(accent, "transparent", 60)}, transparent 70%), repeating-conic-gradient(from 0deg, ${mix(accent, "transparent", 30)} 0deg 7deg, transparent 7deg 22.5deg)`,
            maskImage: "radial-gradient(closest-side, black 30%, transparent)",
            WebkitMaskImage: "radial-gradient(closest-side, black 30%, transparent)",
          }}
        />
        {DECK.map((index) => (
          <div
            key={index}
            className="cards-deck absolute -top-[54px] -left-[38px] h-[108px] w-[76px] rounded-[10px]"
            style={
              {
                ...back,
                "--i": index,
                "--side": index % 2 ? 1 : -1,
                "--fan": `${(index - 3.5) * 12}deg`,
                "--lift": `${-index * 1.2}px`,
              } as CSSProperties
            }
          />
        ))}
        <div className="cards-hero absolute -top-[90px] -left-16 z-20 h-[180px] w-32">
          <div className="cards-float size-full">
            <div className="cards-flip relative size-full [transform-style:preserve-3d]">
              <div
                className="absolute inset-0 grid place-items-center rounded-2xl [backface-visibility:hidden]"
                style={backStyle(look, true)}
              >
                <span
                  className="grid size-16 place-items-center rounded-full"
                  style={{
                    background: sphere(look.colors.accent),
                    boxShadow: `0 0 0 3px ${lighter(accent, 60)}, 0 0 0 4.5px ${look.colors.accentDeep}, 0 6px 14px -4px rgb(15 23 42 / 0.55)`,
                  }}
                >
                  <Motif look={look} color="white" stroke={look.colors.accentDeep} className="size-8" />
                </span>
              </div>
              <Face look={look} value={value} />
            </div>
          </div>
        </div>
      </div>
      <Sparkles look={look} top={118} />
    </div>
  )
}

/** The motif repeated, as a CSS background tile (white, see-through). */
function motifTile(look: Look, size: number, opacity: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-7 -7 34 34'><path d='${look.motif}' fill='white' fill-opacity='${opacity}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / ${size}px ${size}px`
}

/** The back of a card: the theme's colour with its symbol woven in, a cream edge and a gilt line. */
function backStyle(look: Look, big: boolean): CSSProperties {
  const { main, deep, light, accent } = look.colors
  const k = big ? 1.65 : 1
  return {
    background: [
      "radial-gradient(ellipse 80% 50% at 28% 12%, rgb(255 255 255 / 0.3), transparent 70%)",
      motifTile(look, 15 * k, 0.16),
      `linear-gradient(150deg, ${mix(light, main, 45)}, ${main} 45%, ${darker(deep, 25)})`,
    ].join(", "),
    border: `${3 * k}px solid #fbf7ee`,
    boxShadow: `inset 0 0 0 ${3 * k}px ${main}, inset 0 0 0 ${4.5 * k}px ${accent}, 0 ${10 * k}px ${18 * k}px -${10 * k}px rgb(15 23 42 / 0.6), 0 0 0 0.5px ${darker(deep, 20)}`,
  }
}

function faceSize(value: string) {
  const n = value.length
  return n <= 2
    ? "text-6xl"
    : n === 3
      ? "text-5xl"
      : n === 4
        ? "text-[2.3rem]"
        : n <= 6
          ? "text-[1.7rem]"
          : n <= 14
            ? "text-xl"
            : n <= 40
              ? "text-base"
              : "text-xs"
}

/** The magic card's face: ivory, a gilt edge and an inner gilt frame, the symbol in two corners. */
function Face({ look, value }: { look: Look; value: string }) {
  const { accent, accentDeep, ink } = look.colors
  const gilt = `linear-gradient(135deg, ${lighter(accent, 55)}, ${accent} 30%, ${accentDeep} 55%, ${lighter(accent, 40)} 80%, ${accent})`
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]"
      style={{
        border: "4px solid transparent",
        background: `linear-gradient(165deg, #fffefa, #fbf3e1) padding-box, ${gilt} border-box`,
        boxShadow: `0 16px 30px -14px rgb(15 23 42 / 0.6), 0 0 40px ${mix(accent, "transparent", look.quiet ? 85 : 65)}`,
      }}
    >
      <div
        className="absolute inset-[6px] rounded-[10px]"
        style={{
          boxShadow: `inset 0 0 0 1.5px ${accent}, inset 0 0 0 3.5px #fffdf6, inset 0 0 0 4.5px ${mix(accentDeep, "transparent", 55)}`,
        }}
      />
      <Motif look={look} color={accent} stroke={accentDeep} className="absolute top-3 left-3 size-4" />
      <Motif
        look={look}
        color={accent}
        stroke={accentDeep}
        className="absolute right-3 bottom-3 size-4 rotate-180"
      />
      <div className="absolute inset-0 flex items-center justify-center px-4 py-7 text-center">
        <span
          className={cx(
            "font-display leading-[1.05] font-semibold tracking-tight break-words",
            faceSize(value),
          )}
          style={{ color: ink, maxWidth: "100%" }}
        >
          {value}
        </span>
      </div>
      {/* The gleam sweeping across the gilt once the card has turned. */}
      <div
        className="cards-gleam pointer-events-none absolute -inset-y-4 -left-full w-full"
        style={{
          background: `linear-gradient(105deg, transparent 30%, ${mix(lighter(accent, 70), "transparent", 25)} 46%, rgb(255 255 255 / 0.9) 50%, ${mix(lighter(accent, 70), "transparent", 25)} 54%, transparent 70%)`,
        }}
      />
    </div>
  )
}
