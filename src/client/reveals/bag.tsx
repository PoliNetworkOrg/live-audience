import { Pouch, sphere } from "../themes/art.tsx"
import { cx } from "../ui.tsx"
import "./bag.css"
import { delay, type RevealProps, Sparkles, VALUE_AT } from "./shared.tsx"

/** A marble out of a velvet bag. */
export default function Bag({ look, value }: RevealProps) {
  return (
    <>
      {/* The marble starts inside the bag, rises out of its mouth, then grows with the value. */}
      <div
        className="magic-marble absolute top-[118px] left-1/2 z-0 -ml-7 flex size-14 items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgb(15_23_42/0.5)]"
        style={{ background: sphere(look.colors.accent) }}
      >
        <span
          className={cx(
            "magic-value-in font-display leading-none font-semibold",
            value.length > 4 ? "text-[0.6rem]" : "text-lg",
          )}
          style={{ ...delay(VALUE_AT), color: look.colors.accentInk }}
        >
          {value}
        </span>
      </div>
      <Pouch look={look} className="magic-bag absolute bottom-0 left-1/2 z-10 w-44 -translate-x-1/2" />
      <Sparkles look={look} top={76} />
    </>
  )
}
