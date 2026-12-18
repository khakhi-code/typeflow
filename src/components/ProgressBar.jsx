export default function ProgressBar({ value = 0, color = 'gold', height = 6, className = '', label }) {
  const pct = Math.max(0, Math.min(100, value))
  const colors = {
    gold: 'linear-gradient(90deg, #B98A3E, #E5B567)',
    indigo: 'linear-gradient(90deg, #6B7BD8, #8B9CF6)',
    success: 'linear-gradient(90deg, #4E9C71, #7AC99A)',
    danger: 'linear-gradient(90deg, #C85454, #F07878)',
  }
  return (
    <div className={className}>
      {label && <div className="mb-2 flex justify-between text-xs text-muted"><span>{label}</span><span>{Math.round(pct)}%</span></div>}
      <div className="w-full overflow-hidden rounded-full bg-[var(--track)]" style={{ height }}>
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%`, background: colors[color] || colors.gold }}
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  )
}
