import { Link, useSearchParams } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { OPPORTUNITY_KINDS, OPPORTUNITY_PLACES, kindLabel } from "../config/vocab.ts"
import { useActor } from "../data/store-context.tsx"
import { formatDate, formatInr } from "../lib/format.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { Reveal } from "../components/motion/Reveal.tsx"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { buttonVariants } from "../components/ui/button.tsx"
import { Label, Select } from "../components/ui/controls.tsx"
import type { PublicOpportunity } from "../data/types.ts"

function OpportunityCard({ opportunity }: { opportunity: PublicOpportunity }) {
  return (
    <article className="space-y-2 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-2xl">
          <Link className="underline decoration-border underline-offset-4" to={`/opportunities/${opportunity.id}`}>
            {opportunity.title}
          </Link>
        </h2>
        <Badge>{kindLabel(opportunity.kind)}</Badge>
      </div>
      <p>{opportunity.description}</p>
      <p className="text-sm text-muted-foreground">
        {opportunity.location} · Deadline <time dateTime={opportunity.deadline}>{formatDate(opportunity.deadline)}</time> · {opportunity.owner.displayName}
        {opportunity.status === "closed" ? " · Closed" : ""}
      </p>
      {opportunity.pilotBudgetInr !== null ? (
        <p>
          {brand.pilotBudgetLabel}: {formatInr(opportunity.pilotBudgetInr)}
        </p>
      ) : null}
    </article>
  )
}

export function OpportunitiesPage() {
  usePageTitle("Opportunities")
  const actor = useActor()
  const [params, setParams] = useSearchParams()
  const kind = params.get("kind") ?? ""
  const location = params.get("location") ?? ""
  const page = Number(params.get("page") || "1")
  const result = useStoreQuery(`opportunities:${params.toString()}`, (store) => store.searchOpportunities({ kind, location, page }))
  const mine = useStoreQuery(`my-opportunities:${actor?.id ?? "none"}`, (store) => store.listMyOpportunities())

  function setFilter(name: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(name, value)
      else next.delete(name)
      next.delete("page")
      return next
    })
  }

  const filtered = Boolean(kind || location || params.get("page"))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-4xl">Opportunities</h1>
          <p className="max-w-2xl text-muted-foreground">Problems, pilots, collaborations, and areas of interest. A pilot budget is not an investment offer.</p>
        </div>
        <Link to="/opportunities/new" className={buttonVariants()}>
          Post an opportunity
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="kind">Kind</Label>
          <Select id="kind" value={kind} onChange={(event) => setFilter("kind", event.target.value)}>
            <option value="">Any kind</option>
            {OPPORTUNITY_KINDS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="place">Place</Label>
          <Select id="place" value={location} onChange={(event) => setFilter("location", event.target.value)}>
            <option value="">Any place</option>
            {OPPORTUNITY_PLACES.map((place) => (
              <option key={place}>{place}</option>
            ))}
          </Select>
        </div>
      </div>
      {filtered ? (
        <Link to="/opportunities" className="inline-block text-sm text-primary underline">
          Clear filters
        </Link>
      ) : null}
      <QueryGate {...result}>
        {(pageResult) => {
          const pageCount = Math.max(1, Math.ceil(pageResult.total / pageResult.pageSize))
          const href = (pageNumber: number) => {
            const next = new URLSearchParams(params)
            if (pageNumber <= 1) next.delete("page")
            else next.set("page", String(pageNumber))
            const text = next.toString()
            return text ? `/opportunities?${text}` : "/opportunities"
          }
          return pageResult.items.length === 0 ? (
            <EmptyMessage title="No open opportunities match">Try clearing the filters.</EmptyMessage>
          ) : (
            <div className="space-y-4">
              {pageResult.items.map((opportunity, index) => (
                <Reveal key={opportunity.id} delay={Math.min(index, 6) * 70}>
                  <OpportunityCard opportunity={opportunity} />
                </Reveal>
              ))}
              {pageResult.total > pageResult.pageSize ? (
                <nav aria-label="Opportunity pages" className="flex items-center gap-4 text-sm">
                  {pageResult.page > 1 ? (
                    <Link to={href(pageResult.page - 1)} className="underline">
                      Previous
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Previous</span>
                  )}
                  <span>
                    Page {pageResult.page} of {pageCount}
                  </span>
                  {pageResult.page < pageCount ? (
                    <Link to={href(pageResult.page + 1)} className="underline">
                      Next
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Next</span>
                  )}
                </nav>
              ) : null}
            </div>
          )
        }}
      </QueryGate>
      {actor ? (
        <section className="space-y-3">
          <h2 className="text-2xl">Your posts</h2>
          <QueryGate {...mine}>
            {(items) =>
              items.length === 0 ? (
                <p className="text-muted-foreground">You have not posted an opportunity.</p>
              ) : (
                <div className="space-y-4">
                  {items.map((opportunity) => (
                    <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                  ))}
                </div>
              )
            }
          </QueryGate>
        </section>
      ) : null}
    </div>
  )
}
