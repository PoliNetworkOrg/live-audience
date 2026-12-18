# PoliNetwork Live

Live audience interaction (polls, word clouds, a prize wheel, a number lottery and memory quizzes) for PoliNetwork presentations.

- **Audience page** (`/`): people sign in with their PoliNetwork account and see whatever is on the stages they are in, usually nothing. When an admin or the slides put an activity on a stage it appears there, live. Everyone in the stage's audience can see it; only Soci see and answer activities marked **Soci only**. Someone in several audiences sees the highest stage's activity, and the others as chips under it ("Also for you"), named by their **Name shown to the audience** or else their question or prompt; something new on the highest stage comes back to the front. Every activity fits one phone screen: once answers close the verdict comes first, and the right answer and the person's own one wait behind "Show" buttons. Phones animate the results too: the word cloud fills up with everyone's words as bubbles, the wheel turns with the latest names and spins to the server's winner (and again, for another prize), drawn numbers and a quiz's answer come out of something, as picked in the activity's form or a different surprise each time (a marble out of a velvet bag, a magic card out of a deck, a potion's cloud, a sealed envelope, a treasure chest, a capsule machine, a slot machine, a scratch card, a crystal ball, a firework, a fortune cookie; each is a file in `src/client/reveals/`, downloaded while a game that draws is on screen, and the festive ones become the envelope on days of remembrance), the leaderboard between games rises as a podium with the points counting up, sending a vote drops a ballot into a box and a price a coin into a piggy bank, joining the wheel flies the name onto it, the waiting screen sends out signal waves and the members-only padlock clicks now and then, and the bars of a poll or a purchase interest grow once answers close (never before: they would sway the answers). What a phone gets of the results is chosen by each type's `audienceResults` and refreshed at most about once a second. Every animation follows the theme picked in Settings. Each theme is a file in `src/client/themes/` (see `types.ts`), with a `.css` beside it for its animations, downloaded only when that theme is picked (only the default comes with the page): its page scene, its colours, its symbol (on the wheel's pin and hub, the sparkles, the confetti, the card backs…), the picture of the waiting screen, the hat the piggy bank wears, and whether words hang as pills. The drawings themselves (ballot box, piggy bank, locked present, crown) are shared, in `art.tsx`, and painted with the theme's colours; each reveal draws its own, in its file. A theme without a file looks like the default. **Admin → menu → Animation preview** plays all of them with made-up data, in every theme, without putting anything on stage.
- **Stages** (Admin → Palchi): each stage shows one activity at a time to its own audience: **everyone**, **Soci only**, or **chosen people** (the participants of an activity, typically a Secret Santa, and/or a list of emails). An email counts only when the IdP marks it verified (`email_verified`), case-insensitive; participants see the stage as soon as they sign up or answer, and deleting the activity leaves only the emails. Stages are in priority order (up/down arrows; new ones go on top). The **main stage** is for everyone, cannot be deleted and is the one the slides and `/api/v1/stage` drive. An activity is on one stage at a time: putting it on another moves it. Draws and reveals work on any stage and close it there. An activity that had a **Visible to** before stages keeps it: wherever it goes, only those people see it (Admin shows it, and can remove it); only a Secret Santa takes a new one. Soci-only activities show people who are not Soci only that something is there, never what it asks.
- **Admin page** (`/admin`): groups first, then their activities; put them on stage by hand, preview results and leaderboards, archive what is finished, manage the API key. Reserved to an IdP permission.
- **Settings** (Admin → Impostazioni): the audience **theme** for everyone. **Automatic** by default: it follows a calendar of periods that come back every year, on Milan's days (`src/shared/theme-calendar.ts`). Admins edit it in Settings: each period has a theme and either two dates (it may cross New Year), a number of days from Easter, for feasts that move with it, or a number of days from a weekday of a month ("the second Sunday of May", or the last one; up to 14 days either way); the same theme may come back in several periods, and where periods overlap the higher one in the list wins. Until they change it, `DEFAULT_CALENDAR` applies: the feasts, each from a couple of days before to a couple after (the days of remembrance on their own day only: Giornata della Memoria 27 January, the victims of the mafias 21 March, against violence on women 25 November; Epiphany 4–8 January; San Valentino 12–16 February; Festa della donna 6–10 March; San Patrizio 16–17 March; Festa del papà 18–20 March; the Ambrosian carnival, Easter − 59 to Easter − 41; Easter from Palm Sunday to the Wednesday after; Pesce d'aprile 1 April (Easter wins when it falls on it); Liberazione 23–28 April; 1° maggio 29 April–3 May; Festa della mamma from the Friday before the second Sunday of May to the Monday after; 2 giugno 31 May–4 June; Ferragosto 13–17 August; the first week of lectures, roughly 15–21 September and 23 February–1 March; Halloween 24 October–2 November; Christmas 1–27 December with Sant'Ambrogio and the Immacolata 6–9 December and Santa Lucia 12–15 December above it; New Year's Eve 28 December–3 January; graduation sessions have no default days), then the four seasons for every other day. Settings previews the next twelve months as edited, before saving; admins `GET`/`PUT`/`DELETE` `/api/admin/theme-calendar` (`{ periods }`, in order; `DELETE` restores the default; both take an optional `previous`, the calendar the editor loaded, and answer 409 if it changed since). On a feast's own day the phones' waiting screen has a **wish** as its title ("Buon Natale!"), whatever the theme: a list edited in Settings like the calendar (a text of up to 60 characters and its days; the higher one wins), `DEFAULT_GREETINGS` until then (each feast on its day, Sabato grasso for the carnival, the second Sunday of May for Festa della mamma, and the first day of each season, spring on 22 March); admins `GET`/`PUT`/`DELETE` `/api/admin/theme-greetings` (`{ greetings }`, with the same `previous` and 409). An admin can also pick one theme, which stays until they go back to Automatic. `GET /api/theme` gives `{ theme, greeting, choice, seasonal, today, christmas }` (`theme` is the one shown now, `greeting` today's wish or null, `choice` is `auto` or the picked one, `seasonal` the calendar's for `today`, Milan's date); admins `PUT /api/admin/theme` with `{ theme }` (a theme id or `auto`), or the older `{ christmas }`, whose `false` picks no theme at all ("Nessuno"), not Automatic. Themes are listed in `src/shared/themes.ts`; those not drawn yet show as coming soon and cannot be picked; on the calendar their periods are skipped (the next period holding the day applies, or no theme if none does) until they are ready. Also the admin's **language**: Italian by default, English on request, remembered per browser. The audience page has no switch and speaks Italian (activity types' names come from `src/client/admin/activity-types.ts`; the server's error messages stay in English for the API key, and phones show their own Italian wording by status).
- **Presentation API** (`/api/v1`): one global API key lets an HTML presentation open/close activities as slides change and read live results to draw its own charts.
- **Secret Santa** (off stage, no points): anyone signed in (only Soci when it is marked **Soci only**) writes a letter on the Christmas-themed `/secret-santa` page. The admin sets sign-up and draw dates. After the gift draw, letters cannot be edited; each participant sees only their own recipient and confirms when they have bought or prepared the gift. At the optional confirmation deadline, unconfirmed participants receive a final warning and can still confirm until midnight of that calendar day in Europe/Rome. At midnight they are removed and the gift cycle is rewired, with removal/reassignment emails. Confirmations of reassigned participants stay valid. Gadget participation is collected, but its draw and winner reveal are currently suspended. Private matches, confirmations and contact details never leave through the presentation API key.

There is one running presentation at a time: no join codes, no QR codes. Signing in is the ticket.

## Groups, presentations and points

Every activity belongs to a **group** (called a *presentation* in the API and the database, so slide
decks keep working). A group runs as a **presentation**, from slides through the API with its
leaderboard between activities, or **live**, from the admin page; only presentation groups become
the running presentation. Activities without a group when this was introduced moved to a live
group named "Generale". A group with activities cannot be deleted: archive it instead.

**Archiving** a group or an activity (Admin; `POST /api/admin/presentations/:id/archive` or
`/api/admin/activities/:id/archive` with `{ archived }`) hides it from lists and pickers and takes
it off its stage; it cannot go back on one until restored from Admin → Archivio.
Answers and points are kept. An archived Secret Santa is paused: off the home page, no sign-ups,
and its draws, deadlines and emails wait until it is restored.

Games score points, and the points of a group's activities add up to its leaderboard. Putting
an activity of a presentation group on the main stage makes it the running presentation (other stages leave it be); it stays running when the stage
is cleared, until another one starts or it is ended (Admin, or `POST /api/v1/stage/presentation`).
While one runs, enable **Mostra classifica** in the admin stage bar to show its top 3 and each person’s place between activities. This switch starts off, persists across restarts and updates connected phones immediately; it only controls visibility, so scores and presentation results keep working while hidden.

Points are decided when a game is (its draw or reveal), saved, and deleted with its answers:
up to 1000 per activity, times the answer's accuracy, losing up to half of that over the first
30 seconds after answers open (`src/activities/scoring.ts`). A changed answer counts from when
it was changed.

| Type | Accuracy |
| --- | --- |
| Memory quiz | 1 if correct, else 0 |
| Guess the real number | 1 for the exact figure, down to 0 when off by 100% of it |
| Number lottery | 1 − distance / 100 from the drawn number |

Polls, word clouds, purchase interest and the wheel have no right answer and score nothing; Secret Santa
runs off stage and never scores.
An activity with **Counts towards the leaderboard** off (Admin, activity page) still scores, and
phones still show the points, but they stay off the leaderboard; switching it back adds them again.
Leaderboards export the account names of the people on them, never account ids.

## Stack

One Node 24 process, no build step for the server:

- [Hono](https://hono.dev) HTTP server, run as TypeScript by Node's type stripping (`src/server`)
- React 19 + Vite + Tailwind 4 single-page app (`src/client`)
- SQLite through Node's built-in `node:sqlite` (one file, no native deps, no ORM)
- Server-Sent Events for live updates
- [`openid-client`](https://github.com/panva/openid-client) for login (confidential client, authorization code + PKCE)

## Development

```sh
pnpm install
cp .env.example .env   # DEV_LOGIN=1: fake sign-in, no IdP needed
pnpm dev               # http://localhost:5173 (Vite) → proxies /api and /auth to :8787
```

With `DEV_LOGIN=1`, "Sign in" leads to `/auth/dev-login`, which offers Ada Admin, Sara Socia and Nico Newcomer (not a Socio). Add `&n=2` to the link to be a different person (e.g. `/auth/dev-login?as=socio&n=2`), handy for voting from several tabs or with curl. `DEV_LOGIN` is refused in production and on non-localhost URLs.

Then try `examples/demo-presentation.html?url=http://localhost:5173&key=<API key>` (the key is under Admin → API), with a poll whose slug is `dinner-poll`.

```sh
pnpm test        # Vitest
pnpm typecheck
pnpm check       # Biome (pnpm check:fix to fix)
```

## Setting up the IdP

The app is a regular OIDC client of `auth.polinetwork.org`.

1. **Register the application** at `<IdP>/applications/new`:
   - application type **web**, redirect URI `https://<host>/auth/callback`, post-logout redirect URI `https://<host>/`
   - credential **client secret** (`client_secret_basic`)
   - scopes `openid profile email polinetwork:identity` (`email` is used only for the Secret Santa draw email)
   - optionally enable end-session (logout also signs out of the IdP) and skip consent (first-party app)

   For local development against a local IdP (`http://localhost:3000`), register a separate **native** app with redirect URI `http://localhost:5173/auth/callback`: the IdP refuses localhost redirects for web apps.
2. **Admin permission**: at `<IdP>/access`, create the permission `live-audience:admin` and attach it to the role(s) that should run presentations (or set `ADMIN_PERMISSION` to an existing one).
3. **Audience**: anyone with a PoliNetwork account may take part. Activities marked **Soci only** (Admin, activity page) take answers only from people with the `socio` role, which also includes custom roles inheriting from Socio. Change the role with `AUDIENCE_ROLE`. Admins can always take part.

Roles and permissions are read from the ID token (`polinetwork_roles`, `polinetwork_permissions`) at sign-in and kept for the session (`SESSION_DAYS`, default 7). Someone who stops being a Socio keeps access until their session ends; signing out and in again refreshes it.

## Configuration

| Variable | Default | |
| --- | --- | --- |
| `PUBLIC_URL` | `http://localhost:5173` | Origin users open. Builds the OIDC redirect URI. |
| `PORT` | `8787` | |
| `DATABASE_PATH` | `data/live-audience.db` | `/data/live-audience.db` in Docker |
| `OIDC_ISSUER` | | `https://auth.polinetwork.org/api/auth` |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | | From the IdP registration |
| `AUDIENCE_ROLE` | `socio` | IdP role needed to answer activities marked Soci only |
| `ADMIN_PERMISSION` | `live-audience:admin` | IdP permission needed for `/admin` |
| `SESSION_DAYS` | `7` | |
| `DEV_LOGIN` | `false` | Local fake sign-in |
| `MAILER_URL`, `MAILER_TOKEN` | | Secret Santa emails, set together (see below) |

## Deployment

Every push to `main` publishes `ghcr.io/polinetworkorg/live-audience:latest` (amd64 and arm64).

```sh
docker run -p 8787:8787 -v live-audience-data:/data \
  -e PUBLIC_URL=https://live.polinetwork.org \
  -e OIDC_ISSUER=https://auth.polinetwork.org/api/auth \
  -e OIDC_CLIENT_ID=... -e OIDC_CLIENT_SECRET=... \
  ghcr.io/polinetworkorg/live-audience:latest
```

- Run **one replica**: state is a SQLite file and live updates go through an in-process event bus. A single small container easily handles a room full of people.
- Persist `/data`. Back it up if you care about old answers.
- Server-Sent Events go through Cloudflare and Traefik as is; the server pings every 20 s so idle connections stay open.
- `GET /healthz` returns `ok`.

### Secret Santa emails

Live sends template data to the PoliNetwork backend; the backend uses its existing transactional sender.
Set `MAILER_URL` on Live to `https://<backend>/internal/secret-santa/emails` and set the same random secret
(at least 32 characters) in Live's `MAILER_TOKEN` and the backend's `LIVE_MAILER_TOKEN`. Set backend
`LIVE_PUBLIC_URL` to Live's public origin (default `https://live.polinetwork.org`); email links are restricted
to its `/secret-santa` page. HTTP is supported for internal connections too, for example `http://backend:3000/internal/secret-santa/emails`. Use HTTPS when the connection crosses a public network.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:478edeb9e62026e55cca7d3c1dd47dddc5b093244aa00c066321c050a5877483 -->

Without transport configuration, development logs notifications. In production missing configuration
or delivery errors leave emails pending for retry; they are never marked as sent by logging. Configure
delivery before enabling a confirmation deadline. For released draws, an outage
does not extend the midnight deadline; expired warnings are replaced by removal notifications.
Normal successful notifications are recorded once; a lost HTTP response after provider acceptance can
cause a retry. The backend supplies stable Message-IDs for reconciliation.

If a draft misses the scheduled confirmation reminder, it stays held until an organizer sets a future
confirmation deadline or clears it to disable automatic removal.

<!-- /coderabbit-ai-generated:v1 -->

Email links require sign-in and an explicit confirmation button. Opening a link or email cannot confirm
a gift. The date field is an ISO instant; midnight is calculated in Europe/Rome, including DST changes.
The Secret Santa activity editor includes an admin-only operations panel with participant/confirmation
counters, both directions of every gift assignment, contact details, full letters, search and status filters.
Organizers can reorder the gift cycle with a preview, correct a gift confirmation or a letter, remove a
participant, or readmit a former one with their letter.
Corrections require a reason and reject stale snapshots. Assignment changes keep existing confirmations
and notify affected participants; manual interventions are recorded with author, time and before/after values.

Reset/undo starts a new round and clears confirmations and removal notices. Intervention history is retained
until the activity is deleted. See `docs/secret-santa/`.

## Presentation API

Admin → API shows the key, a ready-to-paste snippet and the endpoint list. The short version:

```html
<script type="module">
  import { LiveAudience } from "https://live.polinetwork.org/live-audience.js"
  const live = new LiveAudience({ url: "https://live.polinetwork.org", key: "la_..." })

  await live.open("dinner-poll")   // on stage, answers open (replaces what was on stage)
  await live.show("dinner-poll")   // on stage, answers closed
  await live.close()               // close answers on what is on stage
  await live.reopen()              // reopen them
  await live.clear()               // idle screen
  await live.results("dinner-poll")
  await live.reset("dinner-poll")  // delete all answers
  const stop = live.onResults("dinner-poll", ({ results }) => draw(results))  // live
  live.onStage((stage) => console.log(stage))

  await live.startPresentation("welcome-talk")  // or just open one of its activities
  await live.leaderboard("welcome-talk")        // { leaderboard: [{ rank, name, points }] }
  live.onLeaderboard(({ leaderboard }) => drawPodium(leaderboard))  // the running presentation
  live.onAudience(({ connected, answered }) => drawCounter(connected, answered))  // who is here, who answered
  await live.endPresentation()
</script>
```

Slide integration without code: put `data-live="<slug>"` on a slide (plus `data-live-status="closed"` to show it closed, or `data-live="clear"` for the idle screen) and call `live.applySlide(currentSlideElement)` on every slide change. See `examples/demo-presentation.html`.

Plain HTTP: `Authorization: Bearer <key>` (or `?key=`, which `EventSource` needs). CORS is open to every origin, `file://` included.

| | |
| --- | --- |
| `GET /api/v1/stage` | `{ status: "open" \| "closed", showLeaderboard: boolean, activity: { id, slug, type, title } \| null, presentation: { id, slug, title } \| null }` |
| `POST /api/v1/stage` | `{ "activity": "<slug>", "status": "open" \| "closed" }`, status defaults to open |
| `POST /api/v1/stage/open` · `/close` · `/clear` | |
| `POST /api/v1/stage/leaderboard` | `{ "showLeaderboard": true \| false }`: show or hide rankings on audience phones; defaults to false |
| `GET /api/v1/stages` | Every stage, highest first: `[{ id, name, main, audience: { kind: "everyone" \| "members" \| "people", activity?, activityDeleted?, emailCount? }, status, changedAt, activity, answered }]`. The emails never leave |
| `POST /api/v1/stages/:id` | `{ "activity": "<slug>", "status": "open" \| "closed", "from"?: "<stage id>" \| null }`: put it on that stage, taking it off any other. `main` is the main stage. With `from` (the stage you saw it on, null for none) it is refused (409) if it moved meanwhile. Through the API key only stages for everyone can be used (here, in `/open` · `/close` · `/clear` and in `POST /stage`), and an activity on a stage for a narrower audience cannot be taken from there: those stages are run by admins |
| `POST /api/v1/stages/:id/open` · `/close` · `/clear` | Optional `{ "activity": "<slug>" }`: refused (409) if something else is on that stage now, so a stale button never acts on the wrong activity |
| `POST /api/v1/stage/presentation` | `{ "presentation": "<slug>" \| null }`: start or end a presentation |
| `GET /api/v1/activities` | Every activity with its config, `membersOnly`, `restricted`, `audienceActivity` (slug of the activity whose participants see it), `audienceEmailCount` (how many listed emails see it too; the emails never leave; these three are a Secret Santa's), `publicName`, `stage` (`{ id, name, status }` or null), `countsToLeaderboard` and how many answered it |
| `GET /api/v1/activities/:slug/results` | `{ id, slug, type, title, results }` |
| `POST /api/v1/activities/:slug/reset` | Delete all answers |
| `POST /api/v1/activities/:slug/draw` | Draw a lottery, spin the wheel, reveal a real number or a quiz; outcome, winner and points persist |
| `POST /api/v1/activities/:slug/respin` | A wheel only: `{ "after": <drawnAt of the current spin> }`, once that spin has stopped, spins it again for one more prize, among those who haven't won yet; a stale `after` changes nothing and returns the current results |
| `GET /api/v1/audience` | `{ connected, answered, activity }`: people with the audience page open (several tabs count once), and answers to the activity on stage (`activity` is its slug, null with nothing on stage) |
| `GET /api/v1/presentations` | Every presentation |
| `GET /api/v1/presentations/:slug/leaderboard` | `{ id, slug, title, leaderboard: [{ rank, name, points }] }`, best first, ties share a rank |
| `GET /api/v1/events[?activity=<slug>]` | SSE: `stage` events, `results` for what is on stage (or for that activity), `leaderboard` for the running presentation, `audience` (as `GET /audience`) whenever people connect, leave or answer, `stages` (as `GET /stages`) whenever a stage changes or answers to what is on one do |

Poll results look like `{ question, totalVoters, options: [{ id, label, votes, percent }] }`. Results never include who answered.

Word clouds accept free words or short phrases, one per line. In Admin, create a **Word cloud**,
set its prompt and the maximum entries per person (1–10, default 3), then put it on stage.
Each entry can contain up to 60 characters. Case, Unicode and whitespace variants are merged;
phrases stay together and repeated entries count once per person. A new answer replaces that
person's previous entries, until answers close.

The admin's live preview shows a cloud with larger text for more frequent entries. Presentation
results are `{ prompt, totalRespondents, words: [{ text, count }] }`, sorted by frequency, without
respondent identities. The existing stage, results, reset and SSE endpoints work for this type too.

For a standalone presentation example, create a word cloud with slug `gadget-ideas` and open
`examples/demo-word-cloud.html?url=http://localhost:5173&key=<API key>&activity=gadget-ideas`.
The example receives the live cloud and lets the presenter open or close answers.

The key is the only protection of this API: keep it out of public repositories and regenerate it (Admin → API) if it leaks. Old keys stop working immediately.

## Adding an activity type

**Purchase interest** (`type: "purchase-interest"`) asks `{ question }` with yes/no responses:
`{ buy: false }`, or `{ buy: true, price: number }`, requiring a non-negative whole euro price
for yes. No responses discard any attached price. Each person's latest response replaces the
previous one until closure. Results are `{ question, totalRespondents, yes, no, noPercent, bands }`;
each band contains `{ min, max, label, count, percent }`. Prices use €10 bands: 0–10 inclusive,
11–20, 21–30, etc. Only populated price bands are returned, sorted ascending; no responses
form a single separate bar. Percentages use all respondents, and results include no identities.

Games with a winner never ask people for their name: they take part as the name on their
PoliNetwork account (the IdP's `name` claim), saved with each answer. Only those names leave
the API, never account ids.

**Guess the real number** (`type: "number-estimate"`) asks for `{ number }`, an integer
from 0 to 1,000,000. Config is `{ prompt, target }`; participants receive only
`{ prompt }`. The draw endpoint reveals the configured real figure, selects the nearest
guess and randomly chooses one winner among ties. Results contain
`{ prompt, totalParticipants, draw }`, where draw is
`{ number, distance, tied, winner: { name, number } | null, drawnAt }`.
Other guesses and account identities never leave the API. Empty rounds can reveal the
figure without a winner. Reset is required to reopen or change the target after guesses.

**Memory quiz** (`type: "memory-quiz"`) accepts a free-text `{ answer }` response.
Config is `{ question, scoring, acceptedAnswers: string[] }`; participants receive only
`{ question, scoring }`. With `scoring: "points"` (the default for new quizzes) every correct
answer scores by speed, nobody learns whether they are right until the draw reveals the answer,
and the fastest correct answer wins. With `scoring: "first"` (and for quizzes saved before scoring
existed) the first correct answer wins, scores and closes the quiz immediately.
Optional `answerMode: "choice" | "order"` and `choices: string[]` add multiple choice
and ordering (2–4 choices or 2–6 distinct ordered items). Choices are public; acceptedAnswers stay private.
Order answers join every item exactly once with ` → `. The audience drags the items into
order with a finger or the mouse, or focuses one and moves it with the arrow keys. Legacy free-text config remains unchanged.
Case, Unicode/whitespace variants and trailing `. ! ?` are ignored; guessing several possible
answers in one string does not match. Wrong answers can be updated while the quiz is open.

Results are `{ question, totalParticipants, draw }`, where `draw` is null until a winner or
reveal, then `{ answer, winner: { name, answer } | null, correct?, drawnAt }` (`correct` counts
the correct answers, with points only). Only the winner's account name and answer are exported,
not other answers or account ids. The answer, winner, scores and closure are committed together.
Reopening requires reset; retries and reloads cannot replace the winner. `POST /activities/:slug/draw`
(or Admin → Reveal the answer) closes and reveals the quiz; a first-correct quiz nobody solved
gets no invented winner.

**Number lottery** (`type: "number-lottery"`) accepts `{ number }`, with one integer
from 0 to 100 per signed-in participant and config `{ prompt }`. Participants can update
their guess until extraction. `POST /api/v1/activities/:slug/draw` (also available under
`/api/admin`) closes guesses and draws an inclusive 0–100 number on the server. Closest
absolute distance wins; ties always select one winner randomly among the closest entries.
This rule is announced on the participant page and the presentation.

Results contain `{ prompt, totalParticipants, entries: [{ name, number }], draw }`; `draw`
is null until extraction, then `{ number, distance, closest, winners, drawnAt }` with one
winner. Only account names and guesses are exposed, not account ids.
The outcome persists in SQLite and through SSE; retries and refreshes cannot reroll it.
Reset deletes the answers and the outcome, allowing a new round. Reopening after a draw
is rejected until reset. `LiveAudience.draw(slug)` wraps the draw endpoint.

**Wheel of fortune** (`type: "wheel"`) puts each signed-in participant on the wheel once.
Its config is `{ prompt }`, its response is `{}` (joining is the whole answer), and its results
are `{ prompt, totalParticipants, names: string[] }` with the account names of everyone who
joined; account ids are not exported. Two people with the same name retain two separate chances.
`names` are in the order people joined. **The server spins it**: `POST /api/v1/activities/:slug/draw`
(or the admin's **Gira la ruota**) closes entries, picks the winner at random and saves it, so
retries and reloads cannot reroll it; results then carry
`draw: { winner: { name }, index, drawnAt }`, where `names[index]` is the winner. Slides should
call the draw and land their own wheel on `index`: every phone spins at the same moment and stops
on the same name, and the winner's phone says they won. Reopening entries after a draw needs a
reset, which also forgets the winner. For one more prize, `POST /api/v1/activities/:slug/respin`
with `{ "after": drawnAt }` (or the admin's **Gira di nuovo**) spins it again without a reset: the
new winner is drawn among those who haven't won yet, everyone stays on the wheel, the draw gets a
new `drawnAt` and `earlier: [{ name }]` with the previous winners (oldest first), phones spin on
from where the wheel stopped (earlier winners stay on their wheel) and the earlier winners' phones
say they already won. It is refused (409) while the last spin is still turning (8 seconds) and
once everyone on the wheel has won. Slides spin again only if they spin on every new `drawnAt`
(not just when `draw` stops being null); otherwise they show the new winner.
Luck scores no points. Decks that still pick their own winner keep working, but phones then only show the closed wheel and point to the screen: switch them to the draw so everyone spins together (and never press **Gira la ruota** while such a deck runs, or the two winners differ).

Each type lives in `src/activities/<type>/` and has two halves:

1. **`definition.ts`**: data and pure functions, used by the server and the browser.

   ```ts
   export const wordCloud = defineActivity<Config, Response, Results>({
     type: "word-cloud",            // stored in the DB: never rename
     label: "Word cloud",
     description: "Everyone sends up to three words.",
     configSchema,                  // zod: what the admin saves
     defaultConfig: () => ({ prompt: "", maxWords: 3 }),
     responseSchema: (config) => …, // zod: one person's answer, checked against the config
     aggregate: (config, responses) => …, // results for presentations; avoid personal data
     audienceConfig: (config) => …, // optional: hide parts of the config from the audience
     audienceResults: (results, { open }) => …, // optional: the live results phones animate (small!)
     drawLabel: "Reveal the answer", // optional: types decided by the draw endpoint
   })
   ```

2. **`ui.tsx`**: React components.

   ```tsx
   export const wordCloudUI = defineActivityUI({
     definition: wordCloud,
     Editor,    // ({ config, onChange }) for the admin page
     Audience,  // ({ config, me, outcome, response, open, submit, live }) for phones; me.name
                // comes from the IdP, outcome says who won once a draw is decided, live is
                // what audienceResults shares
     Results,   // optional preview on the admin page (JSON otherwise)
     Admin,     // optional extra admin controls (Secret Santa's operations panel)
   })
   ```

3. Register them in `src/activities/registry.ts` and `src/activities/ui-registry.ts`.

Storage, validation, one-answer-per-person, stage control, the API and live updates come for free. `src/activities/poll/` is the reference implementation.
