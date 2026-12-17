import { describe, expect, it } from "vitest"
import { z } from "zod"
import { isEmail, splitEmails } from "../src/client/admin/emails.ts"

describe("splitEmails", () => {
  it("splits on spaces, new lines, commas and semicolons, lowercased and without repeats", () => {
    expect(splitEmails("Anna@X.it bob@y.org,\ncarl@z.eu; anna@x.it")).toEqual({
      emails: ["anna@x.it", "bob@y.org", "carl@z.eu"],
      rest: [],
    })
  })

  it("takes the addresses out of what mail clients copy", () => {
    expect(splitEmails('Mario Rossi <mario@x.it>, "Rossi, Anna" <anna@x.it>; mailto:luca@x.it')).toEqual({
      emails: ["mario@x.it", "anna@x.it", "luca@x.it"],
      rest: [],
    })
  })

  it("leaves out what is not an email", () => {
    expect(splitEmails("mario anna@x.it luca@ x@y")).toEqual({
      emails: ["anna@x.it"],
      rest: ["mario", "luca@", "x@y"],
    })
  })

  it("reads names without quotes, as Outlook copies them", () => {
    expect(splitEmails("Rossi, Anna <anna@x.it>; Bianchi, Luca <luca@y.it>")).toEqual({
      emails: ["anna@x.it", "luca@y.it"],
      rest: [],
    })
  })

  it("drops the full stop of a sentence", () => {
    expect(splitEmails("Scrivete a anna@polimi.it.").emails).toEqual(["anna@polimi.it"])
  })

  it("accepts exactly what the server accepts", () => {
    const samples = [
      "anna@x.it",
      "a.b+c@mail.polimi.it",
      "o'neil@x.it",
      "a..b@x.it",
      ".a@x.it",
      "a.@x.it",
      "a@x..it",
      "a@-x.it",
      "a@x_y.it",
      "à@x.it",
      "a!b@x.it",
      "a@x.i",
      "a@x.123",
      "a@x",
    ]
    for (const sample of samples)
      expect([sample, isEmail(sample)]).toEqual([sample, z.email().safeParse(sample).success])
  })
})
