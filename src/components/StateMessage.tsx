import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { errorMessage, isStoreError } from "../data/errors.ts"
import { Button } from "./ui/button.tsx"

export function LoadingMessage({ label = "Loading" }: { label?: string }) {
  return (
    <div aria-live="polite" aria-busy="true" className="space-y-3">
      <span className="sr-only">{label}</span>
      <div className="h-7 w-40 animate-pulse rounded-2xl bg-secondary" />
      <div className="h-36 animate-pulse rounded-2xl bg-secondary" />
      <div className="h-24 animate-pulse rounded-2xl bg-secondary" />
    </div>
  )
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-md border border-destructive/40 bg-card px-3 py-3 text-sm">
      <p>{message}</p>
      {onRetry ? (
        <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}

export function NotFoundMessage({ title = "Nothing is published at this link." }: { title?: string }) {
  return (
    <div className="space-y-3">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted-foreground">Drafts, closed posts, and private conversations stay hidden.</p>
      <Link to="/discover" className="text-primary underline">
        Back to discover
      </Link>
    </div>
  )
}

export function EmptyMessage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-8">
      <h2 className="text-2xl">{title}</h2>
      {children ? <div className="mt-2 text-muted-foreground">{children}</div> : null}
    </div>
  )
}

export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-md border border-border bg-accent px-3 py-2 text-sm text-accent-foreground">
      {children}
    </p>
  )
}

export function QueryGate<T>({
  status,
  data,
  error,
  retry,
  children,
}: {
  status: "loading" | "ready" | "error"
  data?: T
  error?: unknown
  retry: () => void
  children: (data: T) => ReactNode
}) {
  if (data !== undefined) {
    return (
      <div className="space-y-4">
        {status === "error" ? <ErrorMessage message={errorMessage(error)} onRetry={retry} /> : null}
        {children(data)}
      </div>
    )
  }
  if (status === "error") {
    if (isStoreError(error) && error.code === "not_found") return <NotFoundMessage title={error.message} />
    return <ErrorMessage message={errorMessage(error)} onRetry={retry} />
  }
  return <LoadingMessage />
}
