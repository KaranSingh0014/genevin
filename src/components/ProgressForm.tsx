import { useState, type FormEvent } from "react"
import { errorMessage } from "../data/errors.ts"
import { useStore } from "../data/store-context.tsx"
import { todayIso } from "../lib/format.ts"
import { StatusMessage } from "./StateMessage.tsx"
import { Button } from "./ui/button.tsx"
import { Input, Label, Textarea } from "./ui/controls.tsx"

export function ProgressForm({ startupId }: { startupId: string }) {
  const { store } = useStore()
  const [date, setDate] = useState(todayIso)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setPending(true)
    try {
      await store.addProgressUpdate(startupId, { date, title, body })
      setTitle("")
      setBody("")
      setNotice("Progress update added. It is labelled self-reported.")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-3 rounded-xl border border-border p-4" aria-describedby={error ? "progress-error" : undefined}>
      <h2 className="text-2xl">Add a progress update</h2>
      {notice ? <StatusMessage>{notice}</StatusMessage> : null}
      {error ? (
        <p id="progress-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="progress-date">Date</Label>
        <Input id="progress-date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="progress-title">Milestone</Label>
        <Input id="progress-title" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="progress-body">What happened</Label>
        <Textarea id="progress-body" maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save update"}
      </Button>
    </form>
  )
}
