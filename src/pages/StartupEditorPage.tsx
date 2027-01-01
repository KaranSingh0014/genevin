import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import { CITIES, NEEDS, SECTORS, STAGES } from "../config/vocab.ts"
import { errorMessage } from "../data/errors.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import type { SaveIntent, StartupInput, StartupStatus } from "../data/types.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { LoadingMessage, StatusMessage } from "../components/StateMessage.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label, Select, Textarea } from "../components/ui/controls.tsx"

const emptyStartup: StartupInput = {
  name: "",
  pitch: "",
  problem: "",
  solution: "",
  sector: "",
  stage: "",
  city: "",
  needs: [],
  demoUrl: "",
}

function Editor() {
  const { startupId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { store } = useStore()
  const actor = useActor()
  const actorId = actor?.id
  const routedNotice = (location.state as { notice?: string } | null)?.notice
  const [form, setForm] = useState<StartupInput>(emptyStartup)
  const [status, setStatus] = useState<StartupStatus | null>(null)
  const [phase, setPhase] = useState<"loading" | "ready" | "error">(startupId ? "loading" : "ready")
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(routedNotice ?? null)
  const [pending, setPending] = useState<SaveIntent | "unpublish" | null>(null)
  const [step, setStep] = useState(0)
  const steps = ["Basics", "The business", "What you need", "Preview"]
  usePageTitle(startupId ? "Edit startup" : "Publish a startup")

  useEffect(() => {
    if (!startupId || !actorId) return
    let live = true
    setPhase("loading")
    store.getOwnedStartup(startupId).then(
      (startup) => {
        if (!live) return
        setForm({
          name: startup.name,
          pitch: startup.pitch,
          problem: startup.problem,
          solution: startup.solution,
          sector: startup.sector,
          stage: startup.stage,
          city: startup.city,
          needs: startup.needs,
          demoUrl: startup.demoUrl,
        })
        setStatus(startup.status)
        setPhase("ready")
      },
      (caught: unknown) => {
        if (!live) return
        setLoadError(errorMessage(caught))
        setPhase("error")
      },
    )
    return () => {
      live = false
    }
  }, [store, startupId, actorId])

  function patch(partial: Partial<StartupInput>) {
    setForm((current) => ({ ...current, ...partial }))
  }

  async function save(intent: SaveIntent) {
    setError(null)
    setNotice(null)
    setPending(intent)
    try {
      const saved = await store.saveStartup(form, { id: startupId, intent })
      setStatus(saved.status)
      if (!startupId) {
        navigate(intent === "publish" ? `/startups/${saved.id}` : `/my/startups/${saved.id}/edit`, {
          replace: true,
          state: { notice: intent === "publish" ? "Published. People can now find this startup." : "Draft saved." },
        })
        return
      }
      if (intent === "publish") {
        navigate(`/startups/${saved.id}`, { state: { notice: "Published. People can now find this startup." } })
        return
      }
      setNotice(saved.status === "published" ? "Changes saved." : "Draft saved.")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(null)
    }
  }

  if (phase === "loading") return <LoadingMessage />
  if (phase === "error") {
    return (
      <p role="alert" className="text-destructive">
        {loadError}
      </p>
    )
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        void save(status === "published" ? "keep" : "draft")
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">{startupId ? "Edit startup" : "Publish a startup"}</h1>
        {status ? <Badge>{status === "published" ? "Published" : "Draft"}</Badge> : null}
      </div>
      <ol className="flex flex-wrap gap-2">
        {steps.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              className={index === step ? "rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground" : "rounded-full border border-border px-3 py-1 text-sm"}
              onClick={() => setStep(index)}
            >
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">An idea-stage pitch can be published before a product or a registered company exists. Photographs and private files are not uploaded in this demo.</p>
      {notice ? <StatusMessage>{notice}</StatusMessage> : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className={step === 0 ? "space-y-4" : "hidden"}>
      <div className="space-y-1">
        <Label htmlFor="name">Name</Label>
        <Input id="name" required maxLength={80} value={form.name} onChange={(event) => patch({ name: event.target.value })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="pitch">One-line pitch</Label>
        <Input id="pitch" maxLength={140} value={form.pitch} onChange={(event) => patch({ pitch: event.target.value })} />
      </div>
      </div>
      <div className={step === 1 ? "space-y-4" : "hidden"}>
      <div className="space-y-1">
        <Label htmlFor="problem">Problem</Label>
        <Textarea id="problem" maxLength={2000} value={form.problem} onChange={(event) => patch({ problem: event.target.value })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="solution">Solution</Label>
        <Textarea id="solution" maxLength={2000} value={form.solution} onChange={(event) => patch({ solution: event.target.value })} />
      </div>
      </div>
      <div className={step === 0 ? "grid gap-3 sm:grid-cols-3" : "hidden"}>
        <div className="space-y-1">
          <Label htmlFor="edit-sector">Sector</Label>
          <Select id="edit-sector" value={form.sector} onChange={(event) => patch({ sector: event.target.value })}>
            <option value="">Select a sector</option>
            {SECTORS.map((sector) => (
              <option key={sector}>{sector}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="edit-stage">Stage</Label>
          <Select id="edit-stage" value={form.stage} onChange={(event) => patch({ stage: event.target.value })}>
            <option value="">Select a stage</option>
            {STAGES.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="edit-city">City</Label>
          <Select id="edit-city" value={form.city} onChange={(event) => patch({ city: event.target.value })}>
            <option value="">Select a city</option>
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </Select>
        </div>
      </div>
      <fieldset className={step === 2 ? "space-y-2" : "hidden"}>
        <legend className="text-sm font-medium">Current needs</legend>
        {NEEDS.map((need) => (
          <label key={need} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.needs.includes(need)}
              onChange={(event) => {
                patch({
                  needs: event.target.checked ? [...form.needs, need] : form.needs.filter((item) => item !== need),
                })
              }}
            />
            {need}
          </label>
        ))}
      </fieldset>
      <div className={step === 0 ? "space-y-1" : "hidden"}>
        <Label htmlFor="demo">Public demo link, optional</Label>
        <Input id="demo" type="url" inputMode="url" maxLength={300} placeholder="https://" value={form.demoUrl} onChange={(event) => patch({ demoUrl: event.target.value })} />
      </div>
      {step === 3 ? (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-xl">{form.name || "Untitled"}</h2>
          <p>{form.pitch || "Add a one-line pitch."}</p>
          <p className="text-sm text-muted-foreground">
            {form.sector || "Sector"} · {form.city || "City"} · {form.stage || "Stage"}
          </p>
          <p>{form.problem}</p>
          <p>{form.solution}</p>
          <p className="text-sm">Public fields are the name, pitch, problem, solution, sector, stage, city, needs, and demo link. Your email stays on your profile.</p>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {step < 3 ? (
          <Button type="button" onClick={() => setStep((value) => value + 1)}>
            Continue
          </Button>
        ) : null}
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={() => setStep((value) => value - 1)}>
            Back
          </Button>
        ) : null}
        {status === "published" ? (
          <Button type="submit" disabled={pending !== null}>
            {pending === "keep" ? "Saving…" : "Save changes"}
          </Button>
        ) : (
          <>
            <Button type="submit" variant="outline" disabled={pending !== null}>
              {pending === "draft" ? "Saving…" : "Save draft"}
            </Button>
            <Button type="button" disabled={pending !== null} onClick={() => void save("publish")}>
              {pending === "publish" ? "Publishing…" : "Publish"}
            </Button>
          </>
        )}
        {startupId ? (
          <Link to={`/my/startups/${startupId}/preview`} className="inline-flex h-11 items-center text-primary underline">
            Preview
          </Link>
        ) : null}
        {status === "published" && startupId ? (
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => {
              if (!window.confirm("Unpublish this startup? It will leave search and the public link will stop working.")) return
              setPending("unpublish")
              void store.unpublishStartup(startupId).then(
                (saved) => {
                  setStatus(saved.status)
                  setNotice("Unpublished. It is hidden from search and public links.")
                  setPending(null)
                },
                (caught: unknown) => {
                  setError(errorMessage(caught))
                  setPending(null)
                },
              )
            }}
          >
            Unpublish
          </Button>
        ) : null}
      </div>
    </form>
  )
}

export function StartupEditorPage() {
  return (
    <RequireSession>
      <Editor />
    </RequireSession>
  )
}
