import { Link, useParams } from "react-router-dom"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { ProgressForm } from "../components/ProgressForm.tsx"
import { RequireSession } from "../components/RequireSession.tsx"
import { QueryGate } from "../components/StateMessage.tsx"
import { StartupView } from "../components/startup/StartupView.tsx"

function Preview() {
  const { startupId = "" } = useParams()
  const result = useStoreQuery(`preview:${startupId}`, (store) => store.getOwnedStartup(startupId))
  usePageTitle("Preview")
  return (
    <QueryGate {...result}>
      {(startup) => (
        <div className="space-y-6">
          <p role="note" className="rounded-md border border-border bg-accent px-3 py-2 text-sm text-accent-foreground">
            Preview. {startup.status === "draft" ? "This draft is not on the public feed or a public link." : "This is the public page."}
          </p>
          <StartupView startup={startup} />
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
          <ProgressForm startupId={startup.id} />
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
