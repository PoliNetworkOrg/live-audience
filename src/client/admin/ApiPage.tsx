import { useState } from "react"
import { api, useApi } from "../api.ts"
import { Icon } from "../icons.tsx"
import { Button, Card } from "../ui.tsx"
import { PageHeader } from "./AdminLayout.tsx"

export function ApiPage() {
  const key = useApi<{ apiKey: string }>("/api/admin/api-key")
  const [revealed, setRevealed] = useState(false)
  const origin = window.location.origin
  const apiKey = key.data?.apiKey ?? ""

  const regenerate = async () => {
    if (!confirm("Every presentation using the current key will stop working. Continue?")) return
    key.setData(await api<{ apiKey: string }>("/api/admin/api-key", { method: "POST" }))
    setRevealed(true)
  }

  const snippet = `<script type="module">
  import { LiveAudience } from "${origin}/live-audience.js"
  const live = new LiveAudience({ url: "${origin}", key: "${revealed ? apiKey : "<API key>"}" })

  // Flow control, e.g. from your slide-change handler
  await live.open("dinner-poll")   // on stage, answers open
  await live.close()               // answers closed, still on stage
  await live.clear()               // idle screen

  // Or mark slides: <section data-live="dinner-poll"> / data-live-status="closed" / data-live="clear">
  // and call live.applySlide(currentSlide) on every slide change.

  // Live results for your own charts
  live.onResults("dinner-poll", ({ results }) => console.log(results))

  // People connected to the audience page, and how many answered what is on stage
  live.onAudience(({ connected, answered }) => console.log(connected, answered))
</script>`

  return (
    <div className="space-y-10">
      <PageHeader kicker="Live admin" title="API" />
      <Card className="space-y-4">
        <h2 className="kicker">API key</h2>
        <p className="text-sm text-slate-600">
          One global key lets presentations control the stage and read results. Anyone with it can do the
          same, so do not publish it; regenerate it if it leaks.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <code className="rounded-xl border-[1.5px] border-slate-200 bg-white px-3 py-1.5 font-mono text-sm break-all">
            {revealed ? apiKey : apiKey.replace(/./g, "•").slice(0, 32)}
          </code>
          <Button onClick={() => setRevealed((r) => !r)}>{revealed ? "Hide" : "Reveal"}</Button>
          <Button onClick={() => void navigator.clipboard.writeText(apiKey)}>Copy</Button>
          <Button variant="danger" onClick={() => void regenerate()}>
            <Icon name="rotate-ccw" /> Regenerate
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="kicker">Quick start (JavaScript client)</h2>
        <pre className="overflow-auto rounded-2xl bg-slate-900 p-5 text-xs leading-relaxed text-slate-100 shadow-[0_20px_40px_-24px_rgb(17_86_174/0.6)]">
          {snippet}
        </pre>
      </Card>

      <Card className="space-y-4 [&_code]:text-[0.85em]">
        <h2 className="kicker">HTTP reference</h2>
        <p className="text-sm text-slate-600">
          Send <code>Authorization: Bearer &lt;key&gt;</code> (or <code>?key=</code>, needed for EventSource).
          Activities are addressed by slug or id. CORS is open to every origin.
        </p>
        <table className="block w-full text-left text-sm sm:table">
          {/* Phones: each endpoint above its description. */}
          <tbody className="block divide-y divide-slate-200/80 text-slate-700 sm:table-row-group [&_td]:block [&_td]:py-1 sm:[&_td]:table-cell sm:[&_td]:py-2.5 [&_td:first-child]:pt-2.5 [&_td:first-child]:font-mono [&_td:first-child]:text-xs [&_td:first-child]:break-all [&_td:first-child]:text-pn sm:[&_td:first-child]:pr-4 sm:[&_td:first-child]:break-normal sm:[&_td:first-child]:whitespace-nowrap [&_td:last-child]:pb-2.5 [&_tr]:block sm:[&_tr]:table-row [&_code]:break-words">
            <tr>
              <td>GET /api/v1/stage</td>
              <td>What is on stage: {"{ status, activity, presentation }"}</td>
            </tr>
            <tr>
              <td>POST /api/v1/stage</td>
              <td>
                Body <code>{'{ "activity": "<slug>", "status": "open" | "closed" }'}</code>; status defaults
                to open
              </td>
            </tr>
            <tr>
              <td>POST /api/v1/stage/open</td>
              <td>Open answers on what is on stage</td>
            </tr>
            <tr>
              <td>POST /api/v1/stage/close</td>
              <td>Close answers on what is on stage</td>
            </tr>
            <tr>
              <td>POST /api/v1/stage/clear</td>
              <td>Nothing on stage (idle screen)</td>
            </tr>
            <tr>
              <td>POST /api/v1/stage/presentation</td>
              <td>
                Body <code>{'{ "presentation": "<slug>" | null }'}</code>: start or end a presentation.
                Putting one of its activities on the main stage starts it too (other stages do not)
              </td>
            </tr>
            <tr>
              <td>GET /api/v1/stages</td>
              <td>
                Every stage, highest first, with what is on it; <code>main</code> is the one of /stage
              </td>
            </tr>
            <tr>
              <td>POST /api/v1/stages/:id</td>
              <td>
                <code>{'{ "activity": "<slug>", "status": "open" | "closed" }'}</code> on that stage. With the
                key, only stages for everyone
              </td>
            </tr>
            <tr>
              <td>POST /api/v1/stages/:id/open · /close · /clear</td>
              <td>
                Open, close or empty one stage. Optional body <code>{'{ "activity": "<slug>" }'}</code>:
                refused (409) if something else is on it now
              </td>
            </tr>
            <tr>
              <td>GET /api/v1/activities</td>
              <td>All activities with their config</td>
            </tr>
            <tr>
              <td>GET /api/v1/activities/:slug/results</td>
              <td>Aggregated results</td>
            </tr>
            <tr>
              <td>POST /api/v1/activities/:slug/reset</td>
              <td>Delete all answers</td>
            </tr>
            <tr>
              <td>POST /api/v1/activities/:slug/draw</td>
              <td>
                Draw a number lottery, reveal a real number or a memory quiz and score it, or spin a wheel
                (the server picks the winner, so phones stop on the same name); repeats return the same saved
                outcome
              </td>
            </tr>
            <tr>
              <td>POST /api/v1/activities/:slug/respin</td>
              <td>
                A wheel only, with <code>{'{ "after": drawnAt }'}</code> of the current spin, once it has
                stopped: spins it again for one more prize, among those who haven't won yet; the earlier
                winners are in <code>draw.earlier</code>. A stale <code>after</code> changes nothing
              </td>
            </tr>
            <tr>
              <td>GET /api/v1/audience</td>
              <td>
                <code>{"{ connected, answered, activity }"}</code>: people with the audience page open, and
                how many answered the activity on stage (its slug)
              </td>
            </tr>
            <tr>
              <td>GET /api/v1/presentations</td>
              <td>All presentations</td>
            </tr>
            <tr>
              <td>GET /api/v1/presentations/:slug/leaderboard</td>
              <td>
                <code>{"{ id, slug, title, leaderboard: [{ rank, name, points }] }"}</code>, best first
              </td>
            </tr>
            <tr>
              <td>GET /api/v1/events</td>
              <td>
                Server-Sent Events: <code>stage</code> on every change, <code>results</code> for what is on
                stage (or for <code>?activity=&lt;slug&gt;</code> only), <code>leaderboard</code> for the
                running presentation, <code>audience</code> whenever people connect, leave or answer,{" "}
                <code>stages</code> whenever a stage changes
              </td>
            </tr>
          </tbody>
        </table>
      </Card>
    </div>
  )
}
