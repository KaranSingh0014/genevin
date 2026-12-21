import { brand } from "../../config/brand.ts"
import { cn } from "../../lib/utils.ts"

/** Geometric G with a node in the opening, for the moment a conversation can start. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-8 w-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M20.6 11.2a6.6 6.6 0 1 0 0.2 9.8"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M15.4 16.1h5.2" fill="none" className="stroke-primary-foreground" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="23.6" cy="16.1" r="1.7" className="fill-primary-foreground" />
    </svg>
  )
}

export function Logo({ className, word = true }: { className?: string; word?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <LogoMark />
      {word ? <span className="font-display text-lg font-semibold tracking-tight">{brand.name}</span> : null}
    </span>
  )
}
