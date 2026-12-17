import { useState, type FormEvent } from "react"
import { useParams } from "react-router-dom"
import { StoreError, errorMessage } from "../data/errors.ts"
import { useStore } from "../data/store-context.tsx"
import { formatWhen } from "../lib/format.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { QueryGate } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { Button } from "../components/ui/button.tsx"
import { Label, Textarea } from "../components/ui/controls.tsx"

function Thread() {
  const { threadKind = "", threadId = "" } = useParams()
  const kind = threadKind === "intro" || threadKind === "proposal" ? threadKind : null
  const { store } = useStore()
  const result = useStoreQuery(kind ? `thread:${kind}:${threadId}` : "thread:none", (current) => {
    if (!kind || !threadId) return Promise.reject(new StoreError("not_found", "That conversation was not found."))
    return current.getThread(kind, threadId)
  })
  usePageTitle(result.data?.title ?? "Conversation")
  const [body, setBody] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!kind) return
    setError(null)
    setPending(true)
    try {
      await store.sendMessage(kind, threadId, body)
      setBody("")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  async function decide(decision: "accepted" | "declined") {
    if (!kind) return
    setError(null)
    setPending(true)
    try {
      if (kind === "intro") await store.respondIntroRequest(threadId, decision)
      else await store.respondProposal(threadId, decision)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <QueryGate {...result}>
      {(thread) => (
        <div className="space-y-5">
          <div className="space-y-2">
            <Badge>{thread.status}</Badge>
            <h1 className="text-4xl text-balance">{thread.title}</h1>
            <p className="text-muted-foreground">
              {thread.subtitle} · {thread.counterpart.displayName}
            </p>
          </div>
          <section className="space-y-2">
            <h2 className="text-2xl">{thread.contextLabel}</h2>
            <p className="whitespace-pre-wrap">{thread.context}</p>
          </section>
          {thread.canDecide ? (
            <div className="flex gap-2">
              <Button disabled={pending} onClick={() => void decide("accepted")}>
                Accept
              </Button>
              <Button variant="outline" disabled={pending} onClick={() => void decide("declined")}>
                Decline
              </Button>
            </div>
          ) : null}
          {thread.status === "declined" ? <p>This was declined. There is no private thread.</p> : null}
          {thread.status === "pending" && !thread.canDecide ? <p>Waiting for a response. Messages open after acceptance.</p> : null}
          {thread.canMessage ? (
            <section className="space-y-4">
              <h2 className="text-2xl">Messages</h2>
              {thread.messages.length === 0 ? <p className="text-muted-foreground">No messages yet.</p> : null}
              <ol className="space-y-3">
                {thread.messages.map((message) => (
                  <li key={message.id} className="rounded-lg border border-border px-3 py-2">
                    <p className="text-sm text-muted-foreground">
                      {message.mine ? "You" : message.authorName} · <time dateTime={message.createdAt}>{formatWhen(message.createdAt)}</time>
                    </p>
                    <p className="whitespace-pre-wrap">{message.body}</p>
                  </li>
                ))}
              </ol>
              <form onSubmit={(event) => void send(event)} className="space-y-3">
                {error ? (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
                <div className="space-y-1">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" required maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} />
                </div>
                <Button type="submit" disabled={pending}>
                  {pending ? "Sending…" : "Send"}
                </Button>
              </form>
            </section>
          ) : error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      )}
    </QueryGate>
  )
}

export function ThreadPage() {
  return (
    <RequireSession>
      <Thread />
    </RequireSession>
  )
}
