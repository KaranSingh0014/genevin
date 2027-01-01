import type { ReactNode, SVGProps } from "react"

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

type IconProps = SVGProps<SVGSVGElement>

export function Bookmark({ className, fill }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.2L6 20V5.5a1 1 0 0 1 1-1z" fill={fill === "currentColor" ? "currentColor" : "none"} />
    </Svg>
  )
}

export function Compass({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="m14.8 9.2-1.3 4.3-4.3 1.3 1.3-4.3z" />
    </Svg>
  )
}

export function GitBranch({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="7" cy="6" r="2" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="10" r="2" />
      <path d="M7 8v8M17 12c0 3-2.5 4-6 4" />
    </Svg>
  )
}

export function HelpCircle({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.3 2.4c-.7.3-1.3.8-1.3 1.6" />
      <path d="M12 17h.01" />
    </Svg>
  )
}

export function IdCard({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="11" r="1.6" />
      <path d="M7 15.2c.5-1 1.2-1.5 2-1.5s1.5.5 2 1.5M13.5 10h4M13.5 13.5h4" />
    </Svg>
  )
}

export function Inbox({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 13h4l1.2 2h5.6L16 13h4v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
      <path d="M4 13 6.2 5.5h11.6L20 13" />
    </Svg>
  )
}

export function LayoutGrid({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
    </Svg>
  )
}

export function Plus({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function Rocket({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M14 10a6 6 0 0 0-8 6c2 .2 3.5-.2 5-1.5" />
      <path d="M14 10c2.5-2 5-2.2 6-2-0 1-.2 3.5-2 6" />
      <path d="M8.5 15.5 5 19M10 8l1.2 1.2" />
    </Svg>
  )
}

export function Search({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </Svg>
  )
}

export function Settings({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.2l1.6 1.6M17.6 16.2l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.8l1.6-1.6M17.6 7.8l1.6-1.6" />
    </Svg>
  )
}

export function Sparkles({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3.5 13.2 8 17.5 9.2 13.2 10.4 12 15l-1.2-4.6L6.5 9.2 10.8 8z" />
      <path d="M18 14.5 18.6 16.4 20.5 17 18.6 17.6 18 19.5 17.4 17.6 15.5 17 17.4 16.4z" />
    </Svg>
  )
}

export function ArrowRight({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  )
}
