import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ApiError } from "../src/client/api.ts"
import { ActivityView, answerError } from "../src/client/audience/AudiencePage.tsx"
import type { ShownActivity } from "../src/client/audience/shown.ts"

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
    for (const status of ["open", "closed"] as const) {
      it(`keeps the ${status} poll free of rankings (Christmas=${christmas})`, () => {
        const html = render({ ...poll, status }, christmas)
        expect(html).toContain("Ci sarai il 12 Dicembre?")
        expect(html).not.toContain("987")
        expect(html).not.toContain("Quiz night")
        expect(html).not.toContain("Classifica")
        expect(html).not.toContain("Gioca alla prossima partita")
      })
    }
  }

  it("shows the ranking when explicitly enabled in Live", () => {
    const html = render({ ...poll, status: "closed" }, true, true)
    expect(html).toContain("987")
    expect(html).toContain("su 2 con")
  })

  it("speaks Italian to the audience", () => {
    const open = render({ ...poll, status: "open" }, true)
    expect(open).toContain("Sondaggio")
    expect(open).toContain("Aperta")
    const closed = render({ ...poll, status: "closed" }, false)
    expect(closed).toContain("Chiusa")
    expect(closed).toContain("Guarda lo schermo per i risultati.")
  })

  it("explains refused answers in Italian, whatever the server said", () => {
    expect(answerError(new ApiError(409, "This activity is not accepting answers right now"))).toBe(
      "Le risposte non sono aperte in questo momento.",
    )
    expect(answerError(new ApiError(403, "This one is reserved to Soci"))).toBe(
      "Questa attività è riservata ai Soci.",
    )
    expect(answerError(new TypeError("Failed to fetch"))).toBe("Qualcosa è andato storto. Riprova.")
  })
})
