import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { ShownActivity } from "../src/client/audience/ActivityCards.tsx"
import { ActivityView } from "../src/client/audience/AudiencePage.tsx"

const me = { id: "one", name: "Sara", canParticipate: true, isAdmin: false }
const leaderboard = { title: "Quiz night", top: [], players: 2, me: { rank: 1, points: 987 } }
const poll: ShownActivity = {
  activity: {
    id: "poll",
    type: "poll",
    name: null,
    config: {
      question: "Ci sarai il 12 Dicembre?",
      maxChoices: 1,
      options: [
        { id: "yes", label: "Sì" },
        { id: "no", label: "No" },
      ],
    },
    membersOnly: false,
    countsToLeaderboard: true,
  },
  status: "open",
  myResponse: { choices: ["yes"] },
  outcome: null,
  live: true,
}

function render(shown: ShownActivity, christmas = true, showLeaderboard = false) {
  return renderToStaticMarkup(
    <ActivityView
      me={me}
      shown={shown}
      connected
      leaderboard={showLeaderboard ? leaderboard : null}
      christmas={christmas}
      onSaved={() => {}}
    />,
  )
}

describe("audience activity layout", () => {
  for (const christmas of [true, false]) {
    for (const live of [true, false]) {
      for (const status of ["open", "closed"] as const) {
        it(`keeps the ${status} poll free of rankings (Christmas=${christmas}, stage=${live})`, () => {
          const html = render({ ...poll, live, status }, christmas)
          expect(html).toContain("Ci sarai il 12 Dicembre?")
          expect(html).not.toContain("987")
          expect(html).not.toContain("Quiz night")
          expect(html).not.toContain("Leaderboard")
          expect(html).not.toContain("Play the next game")
        })
      }
    }
  }

  it("shows the ranking when explicitly enabled in Live", () => {
    const html = render({ ...poll, status: "closed" }, true, true)
    expect(html).toContain("987")
  })
})
