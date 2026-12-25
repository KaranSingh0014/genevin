import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CITIES, NEEDS, SECTORS, STAGES } from "../config/vocab.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { Reveal } from "../components/motion/Reveal.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label, Select } from "../components/ui/controls.tsx"

function read(params: URLSearchParams, name: string): string {
  return params.get(name) ?? ""
}

const intents: Record<string, string> = {
  idea: "You said you have an idea. Publish when the problem and the solution are clear enough to show.",
  building: "You said you are building. The feed shows work other founders have already published.",
  discover: "You asked to discover startups. Filters narrow the feed. They do not rank anyone by followers.",
  investor: "You are reading as someone interested in startups. Nothing on this page is an investment offer.",
  join: "You want to join a startup. Read what each founder says they need, then request an introduction.",
  business: "You represent a business. Opportunities are where a pilot or a problem is posted.",
  mentor: "You want to mentor. An introduction opens only if the founder accepts.",
}

export function DiscoverPage() {
  usePageTitle("Discover")
  const [params, setParams] = useSearchParams()
  const q = read(params, "q")
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])
  const blind = params.get("blind") === "1"
  const layout = params.get("view") === "list" ? "list" : "grid"
  const intent = typeof window === "undefined" ? "" : window.sessionStorage.getItem("genevin.demo.intent") ?? ""

  const query = {
    q,
    sector: read(params, "sector"),
    stage: read(params, "stage"),
    city: read(params, "city"),
    need: read(params, "need"),
    page: Number(read(params, "page") || "1"),
    pageSize: 12,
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

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl">Explore startups</h1>
        <p className="max-w-2xl text-muted-foreground">
          {intents[intent] ?? "Published pitches only. A draft never appears here, and a public link to a draft does not open."}
        </p>
      </div>
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault()
          setFilter("q", draft.trim())
        }}
      >
        <Label htmlFor="q" className="sr-only">
          Search
        </Label>
        <Input id="q" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Search by name, city, or problem" />
        <Button type="submit">Search</Button>
      </form>
      <details className="border border-foreground bg-card p-4 md:open" open>
        <summary className="cursor-pointer text-sm font-medium md:hidden">Filters</summary>
        <div className="mt-3 grid gap-3 md:mt-0 md:grid-cols-4">
          <Field label="Industry" name="sector" value={query.sector} options={SECTORS} onChange={setFilter} />
          <Field label="Location" name="city" value={query.city} options={CITIES} onChange={setFilter} />
          <Field label="Stage" name="stage" value={query.stage} options={STAGES} onChange={setFilter} />
          <Field label="Looking for" name="need" value={query.need} options={NEEDS} onChange={setFilter} />
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={blind ? "default" : "outline"} aria-pressed={blind} onClick={() => setFilter("blind", blind ? "" : "1")}>
          {blind ? "Showing the work, not the name" : "Blind read"}
        </Button>
        <Button size="sm" variant={layout === "grid" ? "default" : "outline"} onClick={() => setFilter("view", "")}>
          Grid
        </Button>
        <Button size="sm" variant={layout === "list" ? "default" : "outline"} onClick={() => setFilter("view", "list")}>
          List
        </Button>
      </div>
      <QueryGate {...result}>
        {(page) =>
          page.items.length === 0 ? (
            <EmptyMessage title="No published startups match">
              Clear a filter or search a broader word. Drafts are not included.
            </EmptyMessage>
          ) : (
            <div className="space-y-4">
              <div className={layout === "grid" ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
                {page.items.map((startup, index) => (
                  <Reveal key={startup.id} delay={Math.min(index, 6) * 70}>
                    <StartupCard startup={startup} blind={blind} layout={layout} />
                  </Reveal>
                ))}
              </div>
              <div className="flex items-center justify-between text-sm">
                <p className="text-muted-foreground">
                  Page {page.page} · {page.total} published
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page.page <= 1} onClick={() => setFilter("page", String(page.page - 1))}>
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page.page * page.pageSize >= page.total}
                    onClick={() => setFilter("page", String(page.page + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )
        }
      </QueryGate>
    </div>
  )
}

function Field({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string
  name: string
  value: string
  options: readonly string[]
  onChange: (name: string, value: string) => void
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Select id={name} value={value} onChange={(event) => onChange(name, event.target.value)}>
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </Select>
    </div>
  )
}
