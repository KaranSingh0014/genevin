import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { errorMessage } from "../data/errors.ts"
import { useStore } from "../data/store-context.tsx"
import type { InboxItem } from "../data/types.ts"
import { formatWhen } from "../lib/format.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { EmptyMessage, QueryGate, StatusMessage } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { Button } from "../components/ui/button.tsx"

function InboxRow({ item }: { item: InboxItem }) {
  const { store } = useStore()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function decide(decision: "accepted" | "declined") {
    setError(null)
    setPending(true)
    try {
      if (item.kind === "intro") await store.respondIntroRequest(item.id, decision)
      else await store.respondProposal(item.id, decision)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="space-y-2 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">
          <Link className="underline decoration-border underline-offset-4" to={`/inbox/${item.kind}/${item.id}`}>
            {item.title}
          </Link>
        </h2>
        <Badge>{item.status}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        {item.kind === "intro" ? "Introduction" : "Proposal"} · {item.direction === "incoming" ? "From" : "To"} {item.counterpart.displayName} ·{" "}
        {item.subtitle}
      </p>
      <p className="whitespace-pre-wrap">{item.note}</p>
      <p className="text-sm text-muted-foreground">{formatWhen(item.updatedAt)}</p>
      {item.canMessage ? (
        <Link className="text-primary underline" to={`/inbox/${item.kind}/${item.id}`}>
          Open conversation
        </Link>
      ) : null}
      {item.canDecide ? (
        <div className="flex gap-2">
          <Button size="sm" disabled={pending} onClick={() => void decide("accepted")}>
            Accept
          </Button>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => void decide("declined")}>
            Decline
          </Button>
        </div>
      ) : null}
      {error && item.canDecide ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </article>
  )
}

function InboxList() {
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  const result = useStoreQuery("inbox", (store) => store.listInbox())
  usePageTitle("Inbox")
  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Inbox</h1>
      <p className="text-muted-foreground">Introduction requests and proposals. A private conversation opens only after acceptance.</p>
      {notice ? <StatusMessage>{notice}</StatusMessage> : null}
      <QueryGate {...result}>
        {(items) =>
          items.length === 0 ? (
            <EmptyMessage title="No requests yet">When someone asks for an introduction, or you send one, it will show up here.</EmptyMessage>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <InboxRow key={`${item.kind}:${item.id}`} item={item} />
              ))}
            </div>
          )
        }
      </QueryGate>
    </div>
  )
}

export function InboxPage() {
  return (
    <RequireSession>
      <InboxList />
    </RequireSession>
  )
}
