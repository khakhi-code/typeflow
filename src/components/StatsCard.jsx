import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function StatsCard({ icon: Icon, label, value, suffix, delta, tone = 'default', hint }) {
  return (
    <div className="card stat-card">
      <div className="flex items-start justify-between gap-3">
        <div className="stat-icon"><Icon size={18} strokeWidth={1.8} /></div>
        {typeof delta === 'number' && (
          <span className={`flex items-center gap-0.5 text-[11px] font-semibold ${delta >= 0 ? 'text-success' : 'text-danger'}`}>
            {delta >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(delta)}{suffix === '%' ? '%' : ''}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-baseline gap-1.5">
        <span className={`stat-value ${tone === 'gold' ? 'text-gold' : ''}`}>{value}</span>
        {suffix && <span className="text-sm font-medium text-muted">{suffix}</span>}
      </div>
      <div className="mt-1 text-[13px] font-medium text-muted">{label}</div>
      {hint && <div className="mt-2 text-[11px] text-muted/70">{hint}</div>}
    </div>
  )
}
