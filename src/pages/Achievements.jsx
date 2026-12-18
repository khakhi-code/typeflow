import { Trophy, Sparkles } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useStore } from '../store/useStore'
import { ACHIEVEMENTS } from '../utils/achievements'
import AchievementCard from '../components/AchievementCard'
import ProgressBar from '../components/ProgressBar'
import { calculateStreak } from '../utils/stats'

export default function Achievements() {
  useSEO({
    title: 'Typing Achievements & Badges | TYPEFLOW',
    description: 'Earn badges for typing speed, accuracy, streaks, numbers, punctuation and lesson mastery. Achievements unlock from your real typing performance.',
  })
  const unlocked = useStore((s) => s.achievements)
  const sessions = useStore((s) => s.sessions)
  const streak = calculateStreak(sessions)
  const pct = (unlocked.length / ACHIEVEMENTS.length) * 100

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card relative overflow-hidden p-6">
        <div className="hero-glow" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold"><Trophy size={13} /> Milestones</div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">Achievements</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">Every badge is earned from real performance. Keep typing and the rest will follow.</p>
          </div>
          <div className="w-full max-w-xs">
            <div className="flex justify-between text-xs"><span className="text-muted">Unlocked</span><span className="font-semibold text-gold">{unlocked.length} / {ACHIEVEMENTS.length}</span></div>
            <div className="mt-2"><ProgressBar value={pct} height={7} /></div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted"><Sparkles size={14} className="text-gold" /> Current streak: <strong className="text-ink">{streak} days</strong></div>
          </div>
        </div>
      </section>

      {['Getting Started', 'Speed', 'Precision', 'Consistency', 'Specialist', 'Learning', 'Dedication'].map((tier) => {
        const list = ACHIEVEMENTS.filter((a) => a.tier === tier)
        if (!list.length) return null
        return (
          <section key={tier}>
            <div className="mb-4 flex items-center gap-3">
              <h3 className="section-title">{tier}</h3>
              <span className="text-xs text-muted">{list.filter((a) => unlocked.includes(a.id)).length}/{list.length}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((a, i) => <AchievementCard key={a.id} achievement={a} unlocked={unlocked.includes(a.id)} index={i} />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
