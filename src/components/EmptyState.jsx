import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({
  icon: Icon = Sparkles,
  title = 'Nothing here yet',
  description = 'Your progress will appear here once you start typing.',
  action = 'Start your first test',
  to = '/typing-test',
  compact = false,
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-10' : 'py-20'}`}>
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-gold/20 blur-2xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-card text-gold shadow-soft">
          <Icon size={28} strokeWidth={1.6} />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      {action && (
        <Link to={to} className="btn btn-primary mt-6">
          {action} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}
