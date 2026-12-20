import { useState } from "react"
import { Link } from "react-router-dom"
import { CITIES, SECTORS, STAGES } from "../config/vocab.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { Label, Select } from "../components/ui/controls.tsx"

export function InvestorDeskPage() {
  usePageTitle("Investors")
  const [sector, setSector] = useState("")
  const [city, setCity] = useState("")
  const [stage, setStage] = useState("")
  const result = useStoreQuery(`investor-desk:${sector}:${city}:${stage}`, (store) =>
    store.searchStartups({ sector, city, stage, pageSize: 24 }),
  )

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-primary uppercase">Reading desk</p>
        <h1 className="text-4xl sm:text-5xl">Read startups by industry, place, and stage</h1>
        <p className="max-w-2xl text-muted-foreground">
          This desk lists published pitches. It does not show cheque sizes, rank founders, or offer an investment. A private conversation starts only after the founder accepts an introduction.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="investor-sector">Industry</Label>
          <Select id="investor-sector" value={sector} onChange={(event) => setSector(event.target.value)}>
            <option value="">Any</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="investor-city">Location</Label>
          <Select id="investor-city" value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">Any</option>
            {CITIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="investor-stage">Stage</Label>
          <Select id="investor-stage" value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="">Any</option>
            {STAGES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </div>
      </div>
      <QueryGate {...result}>
        {(page) =>
          page.items.length === 0 ? (
            <EmptyMessage title="No published startup matches">Clear a filter. Drafts are not listed.</EmptyMessage>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {page.items.map((startup) => (
                <div key={startup.id} className="space-y-2">
                  <StartupCard startup={startup} />
                  <Link to={`/startups/${startup.id}`} className="text-sm text-primary">
                    Request a private conversation
                  </Link>
                </div>
              ))}
            </div>
          )
        }
      </QueryGate>
    </div>
  )
}
