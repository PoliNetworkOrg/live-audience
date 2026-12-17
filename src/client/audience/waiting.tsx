import { LockedGift, Padlock } from "../themes/art.tsx"
import { useLook } from "../themes/index.ts"

/**
 * The pictures of the screens without an activity, in the theme's look: waiting (each theme's own
 * picture) and members-only (a padlock that clicks now and then; with a theme, a present locked
 * with it). All still under reduced motion.
 */

export function WaitingArt() {
  const { Hero } = useLook()
  return <Hero />
}

export function LockedArt() {
  const look = useLook()
  return look.id === "default" ? (
    <div aria-hidden className="glass mx-auto mb-6 grid size-24 place-items-center rounded-full!">
      <Padlock look={look} className="animate-lock-click w-12" />
    </div>
  ) : (
    <LockedGift look={look} className="mx-auto mb-6 size-32" />
  )
}
