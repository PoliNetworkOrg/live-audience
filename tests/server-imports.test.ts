import { readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { describe, expect, it } from "vitest"

// The Docker image ships only these folders next to the built client: anything else the server
// imports would crash it at startup in production, while dev and tests still pass.
const SHIPPED = ["src/server", "src/activities", "src/shared"]
const root = resolve(import.meta.dirname, "..")

/** Every relative module the server loads, following imports from its entry point. */
function serverModules(entry: string, seen = new Set<string>()): Set<string> {
  if (seen.has(entry)) return seen
  seen.add(entry)
  const source = readFileSync(entry, "utf8")
  for (const [, spec] of source.matchAll(/(?:import|export)\s[^"']*?from\s+["'](\.[^"']+)["']/g)) {
    serverModules(resolve(dirname(entry), spec as string), seen)
  }
  return seen
}

describe("server imports", () => {
  const modules = [...serverModules(join(root, "src/server/index.ts"))].map((file) => relative(root, file))

  it("stay inside the folders the Docker image ships", () => {
    expect(modules.length).toBeGreaterThan(5)
    expect(modules.filter((file) => !SHIPPED.some((dir) => file.startsWith(`${dir}/`)))).toEqual([])
  })

  it("never reach UI code", () => {
    expect(modules.filter((file) => file.endsWith(".tsx"))).toEqual([])
    for (const file of modules) expect(statSync(join(root, file)).isFile()).toBe(true)
  })
})
