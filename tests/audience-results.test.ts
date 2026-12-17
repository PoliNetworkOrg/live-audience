import { describe, expect, it } from "vitest"
import { poll } from "../src/activities/poll/definition.ts"
import { PHONE_WHEEL_NAMES, wheel } from "../src/activities/wheel/definition.ts"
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
      { ...results, draw: { winner: { name: "Name 2" }, index: 2, drawnAt: 1 } },
      { open: false },
    )
    expect(shared).toEqual({
      total: 30,
      names: results.names.slice(-PHONE_WHEEL_NAMES),
      winner: "Name 2",
    })
  })
})
