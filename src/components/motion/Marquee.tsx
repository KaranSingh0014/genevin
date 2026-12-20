const items = [
  "Published pitches only",
  "Drafts stay private",
  "Talk after accept",
  "No payments",
  "Self-reported progress",
  "Built for India",
]

export function Marquee() {
  const line = [...items, ...items]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {line.map((item, index) => (
          <span key={`${item}-${index}`}>{item}</span>
        ))}
      </div>
    </div>
  )
}
