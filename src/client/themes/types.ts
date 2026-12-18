import type { ComponentType } from "react"
import type { ThemeId } from "../../shared/themes.ts"

/**
 * How the audience page and the phones' animations look in one theme (Admin → Impostazioni).
 * Every animation draws its shapes once (see `art.tsx`) and takes colours and the theme's symbol
 * from here, so a new theme is a new file in this folder, registered in `index.ts`.
 */
export interface Look {
  id: ThemeId
  /** The page behind everything, fixed and never taking taps; null keeps the brand backdrop. */
  Scene: ComponentType | null
  /** The scene draws a strip above the header on tall screens (a garland…): the header makes room. */
  strip: boolean
  /**
   * The scene is dark behind the header or the cards (a night sky, a red curtain…): the header gets
   * a light pill to stay readable and the cards turn nearly opaque.
   */
  night: boolean
  /** Activities sit on white cards over the scene: themes whose scene is busy or dark. */
  cards: boolean
  /** The theme's little symbol, an SVG path in a 0 0 20 20 box: on pointers, sparkles, emblems… */
  motif: string
  colors: {
    /** The theme's main hue: light, normal and deep. */
    light: string
    main: string
    deep: string
    /** The precious accent (gold, silver, rose gold…), its shade, and the text drawn on it. */
    accent: string
    accentDeep: string
    accentInk: string
    /** Headings and values drawn on white. */
    ink: string
  }
  /**
   * A day of remembrance, not a feast: a win gets no confetti and reveals no burst of sparks.
   * Leave it out for every festive theme.
   */
  quiet?: boolean
  /** Snow sits on top of boxes, steps and bags. */
  snowy: boolean
  wheel: {
    /** Segment colours, repeated round the wheel, each with the text colour it takes. */
    segments: Paint[]
    /** The segment with the person's own name. */
    mine: Paint
    rim: string
    /** The lines between segments. */
    seam: string
    /** The little lights round the rim, blinking in turn. */
    bulbs: string[]
  }
  /** Confetti of a win; some pieces are the motif. */
  confetti: string[]
  /** Result bars: CSS backgrounds for this person's choice and for the others; `moving` slides them. */
  bars: { mine: string; other: string; moving: boolean }
  /**
   * Words in the cloud: free words in these inks (the person's own highlighted), or pills hanging
   * from a little cap like baubles.
   */
  words:
    | { kind: "free"; inks: string[]; highlight: string }
    | { kind: "pills"; strong: Paint; weak: Paint; mine: Paint; cap: string | null }
  /** The leaderboard's podium: the 1st, 2nd and 3rd step. */
  podium: [Paint, Paint, Paint]
  /** The picture of the waiting screen. */
  Hero: ComponentType
  /**
   * A hat for the piggy bank and friends: SVG shapes around (0, 0), the top of the head, about 26
   * wide and pointing up. Null for none.
   */
  Topper: ComponentType | null
  /** What falls inside small boxes, like the word cloud's (snow, hearts…); null for nothing. */
  Particles: ComponentType | null
}

export interface Paint {
  fill: string
  text: string
}
