import { useRef, type PointerEvent, type ReactNode } from "react"
import { cn } from "../../lib/utils.ts"

export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  function reset() {
    const node = ref.current
    if (!node) return
    node.style.transform = ""
    node.style.setProperty("--glare-x", "50%")
    node.style.setProperty("--glare-y", "40%")
    node.style.setProperty("--glare-o", "0")
  }

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current
    if (!node || event.pointerType !== "mouse") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = node.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    const rotateX = (0.5 - y) * 12
    const rotateY = (x - 0.5) * 14
    node.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(8px)`
    node.style.setProperty("--glare-x", `${x * 100}%`)
    node.style.setProperty("--glare-y", `${y * 100}%`)
    node.style.setProperty("--glare-o", "1")
  }

  return (
    <div ref={ref} className={cn("tilt-stage", className)} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </div>
  )
}
