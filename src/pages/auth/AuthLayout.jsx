import { motion } from 'framer-motion'
import { ArrowLeft, BarChart3, Keyboard, LockKeyhole, Sparkles, Target, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const FEATURES = [
  { icon: Keyboard, text: 'Distraction-free speed tests with live WPM' },
  { icon: Target, text: 'Structured touch-typing lessons for every level' },
  { icon: Trophy, text: 'Achievements, streaks and real progress tracking' },
  { icon: BarChart3, text: 'Your history synced securely across devices' },
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  const { configured, supabaseError } = useAuth()

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold/10 blur-[120px]" />
        <div className="absolute -bottom-52 -right-32 h-[560px] w-[560px] rounded-full bg-indigo/10 blur-[130px]" />
        <div className="absolute inset-0 opacity-[0.25] [background-image:linear-gradient(rgb(var(--line-rgb))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--line-rgb))_1px,transparent_1px)] [background-size:48px_48px]" />
      </div>

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-card shadow-soft lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface p-10 lg:flex">
          <div className="hero-glow" />
          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="brand-mark">T</div>
              <div className="text-lg font-extrabold tracking-tight text-ink">TYPE<span className="text-gold">FLOW</span></div>
            </Link>
            <div className="mt-14">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                <Sparkles size={13} /> Typing, refined.
              </div>
              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-ink">Master the keyboard.<br /><span className="text-muted">One keystroke at a time.</span></h2>
            </div>
          </div>
          <div className="relative mt-10 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-muted">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold/10 text-gold"><Icon size={17} /></div>
                {text}
              </div>
            ))}
          </div>
          <div className="relative mt-10 text-xs text-muted/70">Free to use · Your data stays yours</div>
        </div>

        {/* Form panel */}
        <div className="relative p-6 sm:p-10">
          <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"><ArrowLeft size={14} /> Back to home</Link>
          {!configured && (
            <div className="mb-6 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-danger">
              Supabase is not configured. Add <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to a <code className="font-mono">.env</code> file, then restart the dev server. {supabaseError}
            </div>
          )}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-xl bg-gold/12 text-gold"><LockKeyhole size={21} /></div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
