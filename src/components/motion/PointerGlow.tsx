import { useEffect, useRef, type ReactNode } from "react"

export function PointerGlow({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    function move(event: PointerEvent) {
      const box = node!.getBoundingClientRect()
      node!.style.setProperty("--px", `${event.clientX - box.left}px`)
      node!.style.setProperty("--py", `${event.clientY - box.top}px`)
    }

    node.addEventListener("pointermove", move)
    return () => node.removeEventListener("pointermove", move)
  }, [])

  return (
    <div ref={ref} className={className}>
      <div className="pointer-glow" aria-hidden="true" />
      {children}
    </div>
  )
}
