import { brand } from "../../config/brand.ts"
import { cn } from "../../lib/utils.ts"

/** Original geometric mark: a G formed by a stroke and a connecting node. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-8 w-8", className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M21.5 11.2a6.4 6.4 0 1 0 1.5 6.6H16"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="22.6" cy="17.8" r="1.5" fill="white" />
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
