import { describe, expect, it } from "vitest"
import { splitEmails } from "../src/client/admin/emails.ts"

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
})
