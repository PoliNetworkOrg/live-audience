/** Splitting typed or pasted text into email addresses, for the email tag field. */

/** Close enough to what the server accepts: one @, a dot in the domain, nothing that separates. */
const EMAIL = /^[^\s@<>"',;()]+@[^\s@<>"',;()]+\.[^\s@<>"',;()]+$/

export function isEmail(text: string): boolean {
  return EMAIL.test(text)
}

/**
 * The addresses in `text` and what is left over. Spaces, new lines, commas and semicolons separate
 * them; "Mario Rossi <mario@x.it>", as mail clients copy it, counts as its address alone.
 * Addresses come back lowercased, without repeats.
 */
export function splitEmails(text: string): { emails: string[]; rest: string[] } {
  // A quoted display name may hold commas ("Rossi, Anna" <anna@x.it>): drop it before splitting.
  const unquoted = text.replace(/"(?:[^"\\]|\\.)*"\s*(?=<)/g, " ")
  const tokens = unquoted.split(/[\n,;]+/).flatMap((part) => {
    const segments = part.split(/<([^<>]*)>/)
    if (segments.length === 1) return part.split(/\s+/)
    // Outside the brackets: skip display names, but keep bare addresses.
    return segments.flatMap((segment, index) =>
      index % 2 ? [segment] : segment.split(/\s+/).filter((token) => token.includes("@")),
    )
  })
  const emails: string[] = []
  const rest: string[] = []
  for (const token of tokens) {
    const clean = token.trim().replace(/^mailto:/i, "")
    if (!clean) continue
    if (isEmail(clean)) {
      const email = clean.toLowerCase()
      if (!emails.includes(email)) emails.push(email)
    } else rest.push(clean)
  }
  return { emails, rest }
}
