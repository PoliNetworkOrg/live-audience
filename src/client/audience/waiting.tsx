import { GiftBox, Snowman, SPARKLE_PATH, XMAS } from "../../activities/secret-santa/decorations.tsx"
import { Orbit } from "../brand.tsx"
import { Icon } from "../icons.tsx"
import { useLook } from "./look.ts"

/**
 * The pictures of the screens without an activity, in the theme's look: waiting (the logo sending
 * out signals; at Christmas a snowman waving) and members-only (a padlock that clicks now and then;
 * at Christmas a present locked with it). All still under reduced motion.
 */

export function WaitingArt() {
  const christmas = useLook().style === "christmas"
  if (christmas)
    return (
      <div aria-hidden className="relative mx-auto mb-8 h-44 w-40">
        <Snowman waving className="xmas-wobble absolute inset-x-4 bottom-0 h-40" />
        {[
          { left: "2%", top: "12%", size: 14, delay: 0 },
          { left: "86%", top: "4%", size: 18, delay: 900 },
          { left: "90%", top: "52%", size: 11, delay: 1700 },
          { left: "-4%", top: "60%", size: 12, delay: 2300 },
        ].map((star) => (
          <svg
            aria-hidden
            key={star.left}
            viewBox="0 0 20 20"
            className="xmas-twinkle absolute"
            style={{ left: star.left, top: star.top, width: star.size, animationDelay: `${star.delay}ms` }}
          >
            <path d={SPARKLE_PATH} fill={XMAS.gold} />
          </svg>
        ))}
      </div>
    )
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

export function LockedArt() {
  const christmas = useLook().style === "christmas"
  if (christmas)
    return (
      <div aria-hidden className="relative mx-auto mb-6 size-32">
        <GiftBox className="xmas-wobble size-32" />
        <span
          className="animate-lock-click absolute right-0 bottom-1 flex size-11 items-center justify-center rounded-full border-[3px] border-white text-xl shadow-md [&>svg]:size-5"
          style={{ background: XMAS.gold, color: XMAS.navy }}
        >
          <Icon name="lock" />
        </span>
      </div>
    )
  return (
    <div
      aria-hidden
      className="glass animate-lock-click mx-auto mb-6 flex size-16 items-center justify-center rounded-full! text-3xl text-sky-700"
    >
      <Icon name="lock" />
    </div>
  )
}
