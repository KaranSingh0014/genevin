import { useRef, type PointerEvent, type ReactNode } from "react"
import { cn } from "../../lib/utils.ts"

export function Tilt({ children, className, strength = 1 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)

  function reset() {
    const node = ref.current
    if (!node) return
    node.style.transform = ""
  }

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current
    if (!node || event.pointerType !== "mouse") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = node.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    const rotateX = (0.5 - y) * 8 * strength
    const rotateY = (x - 0.5) * 10 * strength
    node.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
  }

  return (
    <div ref={ref} className={cn("tilt-stage", className)} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </div>
  )
}
