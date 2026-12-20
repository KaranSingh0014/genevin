import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { catalogFor } from "../demo/catalog.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { QueryGate } from "../components/StateMessage.tsx"
import { Button } from "../components/ui/button.tsx"
import { Label, Select } from "../components/ui/controls.tsx"

type Note = { title: string; body: string }

function review(startup: {
  problem: string
  solution: string
  pitch: string
  demoUrl: string
  needs: string[]
  updates: { title: string }[]
  id: string
}): Note[] {
  const catalog = catalogFor(startup.id)
  const notes: Note[] = []
  if (startup.problem.trim().length < 40) notes.push({ title: "Problem is thin", body: "Say who has the problem and what happens today. A reader cannot judge a one-line problem." })
  if (startup.solution.trim().length < 40) notes.push({ title: "Solution is thin", body: "Say what you built or plan to build, and what it does not do yet." })
  if (!startup.demoUrl) notes.push({ title: "No demo link", body: "A demo link is optional. Without one, a reader only has your words." })
  if (startup.updates.length === 0) notes.push({ title: "No progress note", body: "A dated note helps a reader see what changed. Mark it as your own report." })
  if (startup.needs.length === 0) notes.push({ title: "No stated need", body: "Say what conversation you want: a pilot, a collaborator, or a mentor." })
  if (!catalog) notes.push({ title: "Business model is not on this page", body: "This public pitch does not include a separate business-model field. Put the customer and the offer in the solution if they are missing." })
  notes.unshift({
    title: "What is already written",
    body: `Problem: ${startup.problem} Solution: ${startup.solution} Needs: ${startup.needs.join(", ") || "none stated"}. Progress notes: ${startup.updates.length}.`,
  })
  if (notes.length === 2) notes.push({ title: "The written pitch covers the basics", body: "A reader can see the problem, the solution, a need, and a progress note. This check does not verify any claim." })
  notes.push({
    title: "What this guide will not do",
    body: "It does not search competitors, name customers, write a pitch deck, or judge whether an investor should meet you. It only reads the words already on this startup.",
  })
  return notes
}

export function AssistantPage() {
  usePageTitle("Pitch guide")
  const list = useStoreQuery("assistant-list", (store) => store.searchStartups({ pageSize: 24 }))
  const [startupId, setStartupId] = useState("")
  const selected = startupId || list.data?.items[0]?.id || ""
  const detail = useStoreQuery(`assistant:${selected}`, (store) => (selected ? store.getPublicStartup(selected) : Promise.resolve(null)))
  const notes = useMemo(() => (detail.data ? review(detail.data) : []), [detail.data])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-primary uppercase">Pitch guide</p>
        <h1 className="text-4xl sm:text-5xl">Check a pitch before you share it</h1>
        <p className="max-w-2xl text-muted-foreground">
          This guide reads the published words on Genevin. It is not an AI model, it does not browse the web, and it does not invent competitors or customers.
        </p>
      </div>
      <QueryGate {...list}>
        {(page) => (
          <div className="max-w-xl space-y-1">
            <Label htmlFor="assistant-startup">Published startup</Label>
            <Select id="assistant-startup" value={selected} onChange={(event) => setStartupId(event.target.value)}>
              {page.items.map((startup) => (
                <option key={startup.id} value={startup.id}>
                  {startup.name}
                </option>
              ))}
            </Select>
          </div>
        )}
      </QueryGate>
      {selected ? (
        <QueryGate {...detail}>
          {(startup) =>
            startup ? (
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                <article className="space-y-3 rounded-[28px] border border-border bg-card p-6">
                  <h2 className="text-3xl">{startup.name}</h2>
                  <p>{startup.pitch}</p>
                  <p className="text-sm text-muted-foreground">
                    {startup.sector} · {startup.city} · {startup.stage}
                  </p>
                  <Link to={`/startups/${startup.id}`} className="text-sm text-primary">
                    Open the pitch room
                  </Link>
                </article>
                <div className="space-y-3">
                  {notes.map((note) => (
                    <article key={note.title} className="lift-card rounded-[22px] border border-border bg-card p-4">
                      <h3 className="text-lg">{note.title}</h3>
                      <p className="text-sm text-muted-foreground">{note.body}</p>
                    </article>
                  ))}
                  <Button type="button" variant="outline" onClick={() => setStartupId(selected)}>
                    Check again
                  </Button>
                </div>
              </div>
            ) : (
              <p>Choose a published startup.</p>
            )
          }
        </QueryGate>
      ) : null}
    </div>
  )
}
