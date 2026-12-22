# Agent instructions

See README.md for what the app is, how to run it and how activity types are structured.

- Node 24 runs `src/server` as TypeScript directly: only erasable syntax (no enums, no parameter
  properties, no namespaces) and relative imports with explicit `.ts`/`.tsx` extensions.
- The server must never import `*.tsx` or React: keep `src/activities/<type>/definition.ts` free of UI.
  It may only reach `src/server`, `src/activities` and `src/shared` (the only folders in the Docker
  image); code shared by server and client without UI goes in `src/shared`.
- New activity types go in `src/activities/<type>/` and are registered in both `registry.ts` and
  `ui-registry.ts`. Never rename an existing `type`: it is stored in the database.
- Database changes: append a new entry to `migrations` in `src/server/db.ts`, never edit old ones.
- Results returned by `aggregate` leave the app through the API key: keep personal data out.
- Before finishing: `pnpm typecheck && pnpm check && pnpm test`.

## Previewing

`cp .env.example .env && pnpm dev`, then open
`http://localhost:5173/auth/dev-login?as=admin&returnTo=/admin` (or `as=socio` / `as=guest`, plus
`&n=2` for another person). No IdP needed.

## Commits

Conventional Commits (`feat:`, `fix:`, `docs:`, …).

## Pull requests

- Never make a PR unless the developer explicitly asks you to do so.
- Conventional commit titles, plain language: `fix(web): new threads no longer spike CPU`.
- Body: the problem in a sentence or two, then how you fixed it. In Verification, list your proof (including ephemeral repro output or captures); End with the model and harness that did the work.
- UI changes need before/after images; motion or timing needs a short video. Upload PR evidence to GitHub—never commit PR-only screenshots or assets.
- One request is one PR. Split only when asked.
- When babysitting: in T3code, call `watch_pull_request` and end your turn. Do not poll or sleep. Verify each bot finding against the source, fix real ones, dismiss false positives with a written reason. Stay quiet when nothing is new; stop when bots are green on the latest commit.

## Docs

- [docs/product-spec.md](docs/product-spec.md): the assembly games: product spec
- [docs/technical-spec.md](docs/technical-spec.md): the assembly games: technical spec
- [docs/roadmap.md](docs/roadmap.md): the assembly games: roadmap
- [docs/handoff-extra-games.md](docs/handoff-extra-games.md): handoff of the six extra games
- [docs/number-lottery.md](docs/number-lottery.md): number lottery
- [docs/secret-santa/product-spec.md](docs/secret-santa/product-spec.md): Secret Santa: product spec, with the technical spec, roadmap and deployment next to it
