import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { OPPORTUNITY_KINDS, OPPORTUNITY_PLACES } from "../config/vocab.ts"
import { errorMessage } from "../data/errors.ts"
import { useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label, Select, Textarea } from "../components/ui/controls.tsx"

function Editor() {
  const { store } = useStore()
  const navigate = useNavigate()
  usePageTitle("Post an opportunity")
  const [kind, setKind] = useState("pilot")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [requirements, setRequirements] = useState("")
  const [location, setLocation] = useState("")
  const [deadline, setDeadline] = useState("")
  const [budget, setBudget] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    const trimmed = budget.trim()
    if (trimmed && !/^\d+$/.test(trimmed)) {
      setError("Pilot budget must be a whole number of rupees, or left blank.")
      return
    }
    setPending(true)
    try {
      const created = await store.createOpportunity({
        kind,
        title,
        description,
        requirements,
        location,
        deadline,
        pilotBudgetInr: trimmed ? Number(trimmed) : null,
      })
      navigate(`/opportunities/${created.id}`, { state: { notice: "Opportunity posted." } })
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
      <h1 className="text-4xl">Post an opportunity</h1>
      <p className="text-muted-foreground">{brand.noMoney}</p>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="opp-kind">Kind</Label>
        <Select id="opp-kind" value={kind} onChange={(event) => setKind(event.target.value)}>
          {OPPORTUNITY_KINDS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-title">Title</Label>
        <Input id="opp-title" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-description">Description</Label>
        <Textarea id="opp-description" required maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-requirements">Requirements</Label>
        <Textarea id="opp-requirements" required maxLength={2000} value={requirements} onChange={(event) => setRequirements(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-location">Place or Remote</Label>
        <Input id="opp-location" required maxLength={80} list="places" value={location} onChange={(event) => setLocation(event.target.value)} />
        <datalist id="places">
          {OPPORTUNITY_PLACES.map((place) => (
            <option key={place} value={place} />
          ))}
        </datalist>
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-deadline">Deadline</Label>
        <Input id="opp-deadline" type="date" required value={deadline} onChange={(event) => setDeadline(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-budget">{brand.pilotBudgetLabel}</Label>
        <Input id="opp-budget" inputMode="numeric" value={budget} onChange={(event) => setBudget(event.target.value)} />
        <p className="text-sm text-muted-foreground">Leave blank if there is no pilot budget. This is not an offer to invest.</p>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Posting…" : "Post opportunity"}
      </Button>
    </form>
  )
}

export function OpportunityEditorPage() {
  return (
    <RequireSession>
      <Editor />
    </RequireSession>
  )
}
