/** Splitting typed or pasted text into email addresses, for the email tag field. */

/** The same rule as the server's `z.email()`: a tag here is an address the server takes. */
const EMAIL =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

export function isEmail(text: string): boolean {
  return EMAIL.test(text)
}

/**
 * The addresses in `text` and what is left over. Spaces, new lines, commas and semicolons separate
 * them; "Mario Rossi <mario@x.it>", as mail clients copy it, counts as its address alone.
 * Addresses come back lowercased, without repeats.
 */
export function splitEmails(text: string): { emails: string[]; rest: string[] } {
  // A display name may hold commas ("Rossi, Anna" <anna@x.it>, or Rossi, Anna <anna@x.it> from
  // Outlook): drop it before splitting. Unquoted, it is what runs back from "<" to the previous
  // address, separator or start, as long as it holds no address itself.
  const unquoted = text
    .replace(/"(?:[^"\\]|\\.)*"\s*(?=<)/g, " ")
    .replace(/(^|[>;\n])[^<>@;\n]*(?=<)/g, "$1 ")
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
    // Copied from a sentence, an address may end with its full stop.
    const clean = token
      .trim()
      .replace(/^mailto:/i, "")
      .replace(/\.+$/, "")
    if (!clean) continue
    if (isEmail(clean)) {
      const email = clean.toLowerCase()
      if (!emails.includes(email)) emails.push(email)
    } else rest.push(clean)
  }
  return { emails, rest }
}
