import { useState, type FormEvent } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { kindLabel } from "../config/vocab.ts"
import { errorMessage } from "../data/errors.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import { formatDate, formatInr } from "../lib/format.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { CopyLinkButton } from "../components/CopyLinkButton.tsx"
import { DemoIdentityPicker } from "../components/DemoIdentityPicker.tsx"
import { QueryGate, StatusMessage } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { Button } from "../components/ui/button.tsx"
import { Label, Select, Textarea } from "../components/ui/controls.tsx"

function ProposalPanel({ opportunityId, ownerId }: { opportunityId: string; ownerId: string }) {
  const actor = useActor()
  const { store } = useStore()
  const proposals = useStoreQuery(`proposals:${opportunityId}:${actor?.id ?? "none"}`, (current) => current.listVisibleProposals(opportunityId))
  const mine = useStoreQuery(`proposal-startups:${actor?.id ?? "none"}`, (current) =>
    actor ? current.listMyStartups() : Promise.resolve([]),
  )
  const [startupId, setStartupId] = useState("")
  const [body, setBody] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [deciding, setDeciding] = useState<string | null>(null)

  const isOwner = actor?.id === ownerId

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      await store.createProposal(opportunityId, { startupId, body })
      setBody("")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  async function decide(proposalId: string, decision: "accepted" | "declined") {
    setError(null)
    setDeciding(proposalId)
    try {
      await store.respondProposal(proposalId, decision)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setDeciding(null)
    }
  }

  if (!actor) {
    return (
      <section className="space-y-3">
        <h2 className="text-2xl">Respond with a startup</h2>
        {store.backend === "hosted" ? (
          <p>
            <Link className="text-primary underline" to="/sign-in">
              Sign in
            </Link>{" "}
            to send a private proposal.
          </p>
        ) : (
          <>
            <p>Choose a fictional demo identity to send a private proposal.</p>
            <DemoIdentityPicker />
          </>
        )}
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl">{isOwner ? "Proposals" : "Your proposal"}</h2>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <QueryGate {...proposals}>
        {(items) => (
          <div className="space-y-4">
            {items.length === 0 ? <p className="text-muted-foreground">{isOwner ? "No proposals yet." : "You have not sent a proposal."}</p> : null}
            {items.map((proposal) => (
              <article key={proposal.id} className="space-y-2 rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl">{proposal.startupName}</h3>
                  <Badge>{proposal.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{proposal.author.displayName}</p>
                <p className="whitespace-pre-wrap">{proposal.body}</p>
                {proposal.status === "accepted" ? (
                  <Link className="text-primary underline" to={`/inbox/proposal/${proposal.id}`}>
                    Open conversation
                  </Link>
                ) : null}
                {isOwner && proposal.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={deciding === proposal.id} onClick={() => void decide(proposal.id, "accepted")}>
                      Accept
                    </Button>
                    <Button size="sm" variant="outline" disabled={deciding === proposal.id} onClick={() => void decide(proposal.id, "declined")}>
                      Decline
                    </Button>
                  </div>
                ) : null}
              </article>
            ))}
            {!isOwner ? (
              <QueryGate {...mine}>
                {(startups) => {
                  const published = startups.filter((startup) => startup.status === "published")
                  const used = new Set(items.map((proposal) => proposal.startupId))
                  const available = published.filter((startup) => !used.has(startup.id))
                  if (published.length === 0) {
                    return (
                      <p>
                        Publish a startup before you respond.{" "}
                        <Link className="text-primary underline" to="/my/startups/new">
                          Publish a startup
                        </Link>
                      </p>
                    )
                  }
                  if (available.length === 0) return <p>Each of your published startups already has a proposal here.</p>
                  return (
                    <form onSubmit={(event) => void onSubmit(event)} className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="proposal-startup">Published startup</Label>
                        <Select id="proposal-startup" required value={startupId} onChange={(event) => setStartupId(event.target.value)}>
                          <option value="">Choose a startup</option>
                          {available.map((startup) => (
                            <option key={startup.id} value={startup.id}>
                              {startup.name}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="proposal-body">Private proposal</Label>
                        <Textarea id="proposal-body" required maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} />
                      </div>
                      <Button type="submit" disabled={pending}>
                        {pending ? "Sending…" : "Send proposal"}
                      </Button>
                    </form>
                  )
                }}
              </QueryGate>
            ) : null}
          </div>
        )}
      </QueryGate>
    </section>
  )
}

export function OpportunityPage() {
  const { opportunityId = "" } = useParams()
  const location = useLocation()
  const actor = useActor()
  const { store } = useStore()
  const notice = (location.state as { notice?: string } | null)?.notice
  const result = useStoreQuery(`opportunity:${opportunityId}:${actor?.id ?? "none"}`, (current) => current.getOpportunity(opportunityId))
  usePageTitle(result.data?.title ?? "Opportunity")
  const [error, setError] = useState<string | null>(null)

  return (
    <QueryGate {...result}>
      {(opportunity) => {
        const owner = actor?.id === opportunity.owner.id
        return (
          <div className="space-y-6">
            {notice ? <StatusMessage>{notice}</StatusMessage> : null}
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <div className="space-y-2">
              <Badge>{kindLabel(opportunity.kind)}</Badge>
              <h1 className="text-4xl text-balance">{opportunity.title}</h1>
              <p className="text-sm text-muted-foreground">
                {opportunity.owner.displayName} · {opportunity.location} · Deadline{" "}
                <time dateTime={opportunity.deadline}>{formatDate(opportunity.deadline)}</time>
                {opportunity.status === "closed" ? " · Closed" : ""}
              </p>
            </div>
            <p className="text-pretty">{opportunity.description}</p>
            <section className="space-y-2">
              <h2 className="text-2xl">Requirements</h2>
              <p className="text-pretty">{opportunity.requirements}</p>
            </section>
            {opportunity.pilotBudgetInr !== null ? (
              <p>
                <span className="font-medium">{brand.pilotBudgetLabel}. </span>
                {formatInr(opportunity.pilotBudgetInr)}
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">{brand.noMoney}</p>
            <CopyLinkButton />
            {opportunity.status === "closed" ? <p>This opportunity is closed. New proposals are blocked.</p> : null}
            {owner && opportunity.status === "open" ? (
              <Button
                variant="outline"
                onClick={() => {
                  if (!window.confirm("Close this opportunity? New proposals will be blocked.")) return
                  void store.closeOpportunity(opportunity.id).then(
                    () => undefined,
                    (caught: unknown) => setError(errorMessage(caught)),
                  )
                }}
              >
                Close opportunity
              </Button>
            ) : null}
            {opportunity.status === "open" || owner ? <ProposalPanel opportunityId={opportunity.id} ownerId={opportunity.owner.id} /> : null}
          </div>
        )
      }}
    </QueryGate>
  )
}
