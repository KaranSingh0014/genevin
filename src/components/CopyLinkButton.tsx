import { useState } from "react"
import { Button } from "./ui/button.tsx"

export function CopyLinkButton() {
  const [message, setMessage] = useState<string | null>(null)

  async function copy() {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      setMessage("Link copied.")
    } catch {
      setMessage(url)
    }
  }

  return (
    <div className="space-y-2">
      <Button variant="outline" size="sm" onClick={() => void copy()}>
        Copy link
      </Button>
      {message ? (
        <p role="status" className="break-all text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  )
}
