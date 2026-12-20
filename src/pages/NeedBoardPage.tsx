import { useState } from "react"
import { Link } from "react-router-dom"
import { CITIES, SECTORS, STAGES } from "../config/vocab.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { Button } from "../components/ui/button.tsx"
import { Label, Select } from "../components/ui/controls.tsx"

export function NeedBoardPage({
  title,
  eyebrow,
  intro,
  needs,
}: {
  title: string
  eyebrow: string
  intro: string
  needs: readonly string[]
}) {
  usePageTitle(title)
  const [need, setNeed] = useState("")
  const [sector, setSector] = useState("")
  const [city, setCity] = useState("")
  const [stage, setStage] = useState("")
  const result = useStoreQuery(`needs:${need}:${sector}:${city}:${stage}`, (store) =>
    store.searchStartups({ sector, city, stage, pageSize: 24 }),
  )

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <p className="max-w-2xl text-muted-foreground">{intro}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={need === "" ? "default" : "outline"} aria-pressed={need === ""} onClick={() => setNeed("")}>
          Any of these
        </Button>
        {needs.map((item) => (
          <Button key={item} size="sm" variant={need === item ? "default" : "outline"} aria-pressed={need === item} onClick={() => setNeed(item)}>
            {item}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="need-sector">Industry</Label>
          <Select id="need-sector" value={sector} onChange={(event) => setSector(event.target.value)}>
            <option value="">Any</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="need-city">Location</Label>
          <Select id="need-city" value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">Any</option>
            {CITIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="need-stage">Stage</Label>
          <Select id="need-stage" value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="">Any</option>
            {STAGES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
      </div>
      <QueryGate {...result}>
        {(page) => {
          const items = page.items.filter((startup) => (need ? startup.needs.includes(need) : startup.needs.some((item) => needs.includes(item))))
          return items.length === 0 ? (
            <EmptyMessage title="No published startup matches">
              Try another need or clear a filter. A match is only a published pitch, not a hire and not a payment.
            </EmptyMessage>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((startup) => (
                <div key={startup.id} className="space-y-2">
                  <StartupCard startup={startup} />
                  <Link to={`/startups/${startup.id}`} className="text-sm text-primary">
                    Request an introduction
                  </Link>
                </div>
              ))}
            </div>
          )
        }}
      </QueryGate>
    </div>
  )
}

export function TalentPage() {
  return (
    <NeedBoardPage
      eyebrow="People and roles"
      title="Find a co-founder or collaborator"
      intro="These published startups say they need a person. Genevin does not hire anyone, set pay, or take a fee. An introduction opens only if the founder accepts."
      needs={["Co-founder", "Student collaborator", "Technical partner", "Design partner", "Mentor"]}
    />
  )
}

export function PartnersPage() {
  return (
    <NeedBoardPage
      eyebrow="Startup to startup"
      title="Find a partner startup"
      intro="Published startups can look for a pilot, a manufacturer, or a distributor. This is a conversation request, not a sale and not an investment."
      needs={["Pilot customer", "Pilot site", "Pilot farm", "Manufacturing partner", "Distribution partner", "Technical partner"]}
    />
  )
}
