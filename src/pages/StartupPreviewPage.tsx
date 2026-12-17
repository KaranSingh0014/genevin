import { Link, useParams, useSearchParams } from "react-router-dom"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { ProgressForm } from "../components/ProgressForm.tsx"
import { RequireSession } from "../components/RequireSession.tsx"
import { QueryGate } from "../components/StateMessage.tsx"
import { StartupProfile } from "../components/startup/StartupProfile.tsx"

function Preview() {
  const { startupId = "" } = useParams()
  const [params, setParams] = useSearchParams()
  const result = useStoreQuery(`preview:${startupId}`, (store) => store.getOwnedStartup(startupId))
  usePageTitle("Preview")
  const tab = params.get("tab") ?? "overview"
  return (
    <QueryGate {...result}>
      {(startup) => (
        <div className="space-y-6">
          <p role="note" className="rounded-2xl border border-border bg-accent px-3 py-2 text-sm text-accent-foreground">
            Preview. {startup.status === "draft" ? "This draft is not on the public feed or a public link." : "This is how the public page reads."}
          </p>
          <StartupProfile
            startup={startup}
            tab={tab}
            onTab={(next) => {
              setParams((current) => {
                const copy = new URLSearchParams(current)
                if (next === "overview") copy.delete("tab")
                else copy.set("tab", next)
                return copy
              })
            }}
            updates={<ProgressForm startupId={startup.id} />}
          />
          <div className="flex flex-wrap gap-4 text-sm">
            <Link className="underline" to={`/my/startups/${startup.id}/edit`}>
              Back to edit
            </Link>
            {startup.status === "published" ? (
              <Link className="underline" to={`/startups/${startup.id}`}>
                Open public page
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </QueryGate>
  )
}

export function StartupPreviewPage() {
  return (
    <RequireSession>
      <Preview />
    </RequireSession>
  )
}
