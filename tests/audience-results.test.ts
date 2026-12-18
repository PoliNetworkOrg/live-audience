import { describe, expect, it } from "vitest"
import { poll } from "../src/activities/poll/definition.ts"
import { PHONE_BANDS, purchaseInterest } from "../src/activities/purchase-interest/definition.ts"
import { REVEAL_KINDS, revealFor } from "../src/activities/reveal.ts"
import { PHONE_WHEEL_NAMES, phoneWheel, wheel } from "../src/activities/wheel/definition.ts"
import { PHONE_CLOUD_WORDS, wordCloud } from "../src/activities/word-cloud/definition.ts"

const entry = <R>(userId: string, response: R) => ({
  userId,
  userName: `Name ${userId}`,
  response,
  updatedAt: 0,
})

describe("live results on phones", () => {
  it("keeps poll votes hidden until voting closes, so they cannot sway it", () => {
    const config = { question: "?", maxChoices: 1, options: [{ id: "a", label: "A" }] }
    const results = poll.aggregate(config, [entry("one", { choices: ["a"] })])
    expect(poll.audienceResults?.(results, { open: true })).toBeNull()
    expect(poll.audienceResults?.(results, { open: false })).toEqual(results)
  })

  it("sends phones the most repeated words, not every one", () => {
    const words = Array.from({ length: 50 }, (_, index) => `word${index}`)
    const results = wordCloud.aggregate({ prompt: "?", maxWords: 10 }, [
      entry("one", { words: words.slice(0, 10) }),
      entry("two", { words: ["word0"] }),
      ...words.slice(10).map((word, index) => entry(`p${index}`, { words: [word] })),
    ])
    const shared = wordCloud.audienceResults?.(results, { open: true }) as { words: { text: string }[] }
    expect(shared.words).toHaveLength(PHONE_CLOUD_WORDS)
    expect(shared.words[0]).toEqual({ text: "word0", count: 2 })
    expect(JSON.stringify(shared)).not.toContain("Name")
  })

  it("puts the latest names on the phone's wheel, and the winner once drawn", () => {
    const entries = Array.from({ length: 30 }, (_, index) => entry(String(index), {}))
    const results = wheel.aggregate({ prompt: "?" }, entries)
    const shared = wheel.audienceResults?.(
      {
        ...results,
        draw: { winner: { name: "Name 2" }, index: 2, drawnAt: 1, earlier: [{ name: "Name 7", index: 7 }] },
      },
      { open: false },
    )
    // The winners stay on it, in the order people joined, with the latest names after them.
    const names = ["Name 2", "Name 7", ...results.names.slice(-(PHONE_WHEEL_NAMES - 2))]
    expect(shared).toEqual({ total: 30, names, winner: "Name 2", winnerAt: 0, earlier: ["Name 7"] })
  })

  it("tells phones where the winner sits on their wheel, even among equal names", () => {
    const names = ["Mario", "Ada", "Mario"]
    expect(phoneWheel(names, { winner: { name: "Mario" }, index: 2, drawnAt: 1 })).toEqual({
      names,
      winnerAt: 2,
    })
    expect(phoneWheel(names, null)).toEqual({ names, winnerAt: null })
  })

  it("shows purchase interest only once answers close, with the most chosen price bands", () => {
    const answers = Array.from({ length: 12 }, (_, index) =>
      entry(String(index), { buy: true as const, price: index * 10 + 5 }),
    )
    const results = purchaseInterest.aggregate({ question: "?" }, [
      ...answers,
      entry("x", { buy: false as const }),
    ])
    expect(purchaseInterest.audienceResults?.(results, { open: true })).toBeNull()
    const shared = purchaseInterest.audienceResults?.(results, { open: false }) as typeof results
    expect(shared.bands).toHaveLength(PHONE_BANDS)
    expect(shared.bands.map((band) => band.min)).toEqual(
      [...shared.bands.map((band) => band.min)].sort((a, b) => a - b),
    )
    expect(shared.no).toBe(1)
  })

  it("plays the reveal the admin picked, or the same surprise on every phone", () => {
    expect(revealFor("cards", 123)).toBe("cards")
    expect(revealFor("random", 1000)).toBe(revealFor(undefined, 1000))
    const kinds = new Set(Array.from({ length: 30 }, (_, index) => revealFor("random", index * 7)))
    expect(kinds).toEqual(new Set(REVEAL_KINDS))
    expect(REVEAL_KINDS).not.toContain("random")
    // A quiet day's surprises come from a shorter list, the same on every phone.
    const calm = ["bag", "envelope"] as const
    const quiet = new Set(Array.from({ length: 30 }, (_, index) => revealFor("random", index * 7, calm)))
    expect(quiet).toEqual(new Set(calm))
    expect(revealFor("slot", 7, calm)).toBe("slot")
  })
})
