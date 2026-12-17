import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { CITIES, NEEDS, SECTORS, STAGES } from "../config/vocab.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label, Select } from "../components/ui/controls.tsx"

function read(params: URLSearchParams, name: string): string {
  return params.get(name) ?? ""
}

export function DiscoverPage() {
  usePageTitle("Discover")
  const [params, setParams] = useSearchParams()
  const q = read(params, "q")
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])

  const query = {
    q,
    sector: read(params, "sector"),
    stage: read(params, "stage"),
    city: read(params, "city"),
    need: read(params, "need"),
    page: Number(read(params, "page") || "1"),
  }
  const result = useStoreQuery(`discover:${params.toString()}`, (store) => store.searchStartups(query))

  function setFilter(name: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(name, value)
      else next.delete(name)
      if (name !== "page") next.delete("page")
      return next
    })
  }

  function pageHref(pageNumber: number): string {
    const next = new URLSearchParams(params)
    if (pageNumber <= 1) next.delete("page")
    else next.set("page", String(pageNumber))
    const text = next.toString()
    return text ? `/?${text}` : "/"
  }

  const filtered = ["q", "sector", "stage", "city", "need", "page"].some((key) => params.get(key))

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl">Discover startups</h1>
        <p className="max-w-2xl text-muted-foreground">
          Read pitches from student founders and small businesses. No account is required. {brand.selfReported} means the founder wrote it.
        </p>
      </div>
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault()
          setFilter("q", draft)
        }}
      >
        <div className="grow space-y-1">
          <Label htmlFor="search">Search</Label>
          <Input id="search" value={draft} onChange={(event) => setDraft(event.target.value)} />
        </div>
        <Button type="submit" className="sm:self-end">
          Search
        </Button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="sector">Sector</Label>
          <Select id="sector" value={query.sector} onChange={(event) => setFilter("sector", event.target.value)}>
            <option value="">Any sector</option>
            {SECTORS.map((sector) => (
              <option key={sector}>{sector}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="stage">Stage</Label>
          <Select id="stage" value={query.stage} onChange={(event) => setFilter("stage", event.target.value)}>
            <option value="">Any stage</option>
            {STAGES.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="city">City</Label>
          <Select id="city" value={query.city} onChange={(event) => setFilter("city", event.target.value)}>
            <option value="">Any city</option>
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="need">Need</Label>
          <Select id="need" value={query.need} onChange={(event) => setFilter("need", event.target.value)}>
            <option value="">Any need</option>
            {NEEDS.map((need) => (
              <option key={need}>{need}</option>
            ))}
          </Select>
        </div>
      </div>
      {filtered ? (
        <Link to="/" className="inline-block text-sm text-primary underline">
          Clear filters
        </Link>
      ) : null}
      <QueryGate {...result}>
        {(page) => (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {page.total === 0 ? "No published startups match." : `${page.total} published ${page.total === 1 ? "startup" : "startups"}`}
            </p>
            {page.items.length === 0 ? (
              <EmptyMessage title="No startups on this page">
                {filtered ? <Link to="/">Clear filters</Link> : "Published startups will show up here."}
              </EmptyMessage>
            ) : (
              <div className="space-y-4">
                {page.items.map((startup) => (
                  <StartupCard key={startup.id} startup={startup} />
                ))}
              </div>
            )}
            {page.total > page.pageSize ? (
              <nav aria-label="Pages" className="flex items-center gap-4 text-sm">
                {page.page > 1 ? (
                  <Link to={pageHref(page.page - 1)} className="underline">
                    Previous
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Previous</span>
                )}
                <span>
                  Page {page.page} of {Math.ceil(page.total / page.pageSize)}
                </span>
                {page.page * page.pageSize < page.total ? (
                  <Link to={pageHref(page.page + 1)} className="underline">
                    Next
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Next</span>
                )}
              </nav>
            ) : null}
          </div>
        )}
      </QueryGate>
    </div>
  )
}
