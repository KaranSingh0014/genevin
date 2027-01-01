import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { INTRO_PURPOSES } from "../config/vocab.ts"
import { errorMessage } from "../data/errors.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { DemoIdentityPicker } from "../components/DemoIdentityPicker.tsx"
import { ProgressForm } from "../components/ProgressForm.tsx"
import { QueryGate, StatusMessage } from "../components/StateMessage.tsx"
import { StartupProfile } from "../components/startup/StartupProfile.tsx"
import { Button } from "../components/ui/button.tsx"
import { Label, Select, Textarea } from "../components/ui/controls.tsx"

function IntroPanel({ startupId, ownerId }: { startupId: string; ownerId: string }) {
  const actor = useActor()
  const { store } = useStore()
  const mine = useStoreQuery(`my-intro:${startupId}:${actor?.id ?? "none"}`, (current) => current.getMyIntro(startupId))
  const [purpose, setPurpose] = useState<(typeof INTRO_PURPOSES)[number]>(INTRO_PURPOSES[0])
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (actor?.id === ownerId) return null

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      await store.createIntroRequest(startupId, { purpose, note })
      setNote("")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-border p-4">
      <h2 className="text-2xl">Request introduction</h2>
      {!actor ? (
        <div className="space-y-3">
          {store.backend === "hosted" ? (
            <p>
              <Link className="text-primary underline" to="/sign-in">
                Sign in
              </Link>{" "}
              to send a request.
            </p>
          ) : (
            <>
              <p>Choose a fictional demo identity to send a request. This does not create an account.</p>
              <DemoIdentityPicker />
            </>
          )}
        </div>
      ) : (
        <QueryGate {...mine}>
          {(intro) =>
            intro && (intro.status === "pending" || intro.status === "accepted") ? (
              <div className="space-y-2">
                <p>{intro.status === "pending" ? "Your request is waiting for the founder." : "The founder accepted. You can talk in private."}</p>
                {intro.status === "accepted" ? (
                  <Link className="text-primary underline" to={`/inbox/intro/${intro.id}`}>
                    Open conversation
                  </Link>
                ) : null}
              </div>
            ) : (
              <form onSubmit={(event) => void onSubmit(event)} className="space-y-3">
                {intro?.status === "declined" ? <p>Your last request was declined. You can send a new one.</p> : null}
                {error ? (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
                <div className="space-y-1">
                  <Label htmlFor="purpose">Purpose</Label>
                  <Select id="purpose" value={purpose} onChange={(event) => setPurpose(event.target.value as (typeof INTRO_PURPOSES)[number])}>
                    {INTRO_PURPOSES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="note">Note</Label>
                  <Textarea id="note" required maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
                </div>
                <Button type="submit" disabled={pending}>
                  {pending ? "Sending…" : "Request introduction"}
                </Button>
              </form>
            )
          }
        </QueryGate>
      )}
    </section>
  )
}

export function StartupPage() {
  const { startupId = "" } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const actor = useActor()
  const { store } = useStore()
  const location = useLocation()
  const result = useStoreQuery(`startup:${startupId}`, (current) => current.getPublicStartup(startupId))
  usePageTitle(result.data?.name ?? "Startup")
  const notice = (location.state as { notice?: string } | null)?.notice
  const [error, setError] = useState<string | null>(null)
  const tab = params.get("tab") ?? "overview"

  return (
    <QueryGate {...result}>
      {(startup) => {
        const owner = actor?.id === startup.founder.id
        return (
          <div className="space-y-6">
            {notice ? <StatusMessage>{notice}</StatusMessage> : null}
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <StartupProfile
              startup={startup}
              tab={tab}
              onTab={(next) => {
                setParams((current) => {
                  const copy = new URLSearchParams(current)
                  if (next === "overview") copy.delete("tab")
                  else copy.set("tab", next)
                  return copy
                })
              }}
              updates={owner ? <ProgressForm startupId={startup.id} /> : null}
              aside={
                owner ? (
                  <div className="flex flex-col gap-2">
                    <Link to={`/my/startups/${startup.id}/edit`} className="text-sm text-primary">
                      Edit
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!window.confirm("Unpublish this startup? It will leave search and the public link will stop working.")) return
                        void store.unpublishStartup(startup.id).then(
                          () => navigate("/my/startups", { state: { notice: "Unpublished. It is hidden from search and public links." } }),
                          (caught: unknown) => setError(errorMessage(caught)),
                        )
                      }}
                    >
                      Unpublish
                    </Button>
                  </div>
                ) : (
                  <IntroPanel startupId={startup.id} ownerId={startup.founder.id} />
                )
              }
            />
          </div>
        )
      }}
    </QueryGate>
  )
}
