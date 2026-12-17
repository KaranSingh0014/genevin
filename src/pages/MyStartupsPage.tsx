import { Link, useLocation } from "react-router-dom"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { EmptyMessage, QueryGate, StatusMessage } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { buttonVariants } from "../components/ui/button.tsx"

function List() {
  usePageTitle("My startups")
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  const result = useStoreQuery("my-startups", (store) => store.listMyStartups())
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">My startups</h1>
        <Link to="/my/startups/new" className={buttonVariants()}>
          Publish a startup
        </Link>
      </div>
      {notice ? <StatusMessage>{notice}</StatusMessage> : null}
      <QueryGate {...result}>
        {(startups) =>
          startups.length === 0 ? (
            <EmptyMessage title="No startups yet">
              <Link to="/my/startups/new">Save a draft or publish one.</Link>
            </EmptyMessage>
          ) : (
            <ul className="space-y-3">
              {startups.map((startup) => (
                <li key={startup.id} className="space-y-2 rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-2xl">
                      <Link
                        className="underline decoration-border underline-offset-4"
                        to={startup.status === "published" ? `/startups/${startup.id}` : `/my/startups/${startup.id}/preview`}
                      >
                        {startup.name}
                      </Link>
                    </h2>
                    <Badge>{startup.status === "published" ? "Published" : "Draft"}</Badge>
                  </div>
                  <p>{startup.pitch || "No pitch yet."}</p>
                  <div className="flex gap-4 text-sm">
                    <Link className="underline" to={`/my/startups/${startup.id}/edit`}>
                      Edit
                    </Link>
                    <Link className="underline" to={`/my/startups/${startup.id}/preview`}>
                      Preview
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </QueryGate>
    </div>
  )
}

export function MyStartupsPage() {
  return (
    <RequireSession>
      <List />
    </RequireSession>
  )
}
