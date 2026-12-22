import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, BookOpen, ChartNoAxesCombined, Clock3, FileText, Flame,
  Hash, Keyboard, Dumbbell, Play, Sparkles, Target, Trophy, Type, Zap,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { useSEO } from '../hooks/useSEO'
import StatsCard from '../components/StatsCard'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import { WpmAreaChart } from '../components/Charts'
import {
  averageAccuracy, averageWpm, bestWpm, buildChartData, calculateStreak,
  recentAverageWpm, sessionWords, todayMinutes, totalMinutes, totalWords,
} from '../utils/stats'
import { formatDate, formatDuration } from '../utils/typingCalculations'

const QUICK = [
  { to: '/typing-test', label: 'Typing Test', desc: 'Measure your speed', icon: Keyboard, color: 'gold' },
  { to: '/lessons', label: 'Lessons', desc: 'Learn step by step', icon: BookOpen, color: 'indigo' },
  { to: '/practice', label: 'Practice', desc: 'Targeted drills', icon: Dumbbell, color: 'success' },
  { to: '/numbers', label: 'Numbers', desc: 'Digit training', icon: Hash, color: 'gold' },
  { to: '/custom-text', label: 'Custom Text', desc: 'Type your own words', icon: FileText, color: 'indigo' },
  { to: '/statistics', label: 'Statistics', desc: 'Track your growth', icon: ChartNoAxesCombined, color: 'success' },
]

const FAQ = [
  { q: 'What is a good typing speed?', a: 'Around 40 WPM is good for everyday use, 60 WPM is strong, and 80+ WPM is fast. TYPEFLOW measures your WPM using the standard five-characters-per-word rule.' },
  { q: 'How does TYPEFLOW calculate accuracy?', a: 'Accuracy is the number of correctly typed characters divided by all characters typed, shown as a percentage. Mistakes you backspace are counted so you can improve.' },
  { q: 'Is TYPEFLOW really free?', a: 'Yes. Every test, lesson, and statistic runs locally in your browser with no account and no backend. Your data stays on your device.' },
]

export default function Home() {
  useSEO({
    title: 'TYPEFLOW — Learn to Type Faster, Free',
    description: 'Track your typing speed, accuracy and progress with TYPEFLOW. Free speed tests, structured lessons and numbers practice that work right in your browser.',
  })
  const sessions = useStore((s) => s.sessions)
  const goal = useStore((s) => s.settings.dailyGoalMinutes)
  const achievements = useStore((s) => s.achievements)
  const lessonProgress = useStore((s) => s.lessonProgress)

  const stats = useMemo(() => ({
    current: recentAverageWpm(sessions, 10),
    average: averageWpm(sessions),
    best: bestWpm(sessions),
    accuracy: averageAccuracy(sessions),
    words: totalWords(sessions),
    minutes: totalMinutes(sessions),
    streak: calculateStreak(sessions),
    today: todayMinutes(sessions),
  }), [sessions])

  const chartData = useMemo(() => buildChartData(sessions, 7), [sessions])
  const goalPct = goal ? (stats.today / goal) * 100 : 0
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const hasData = sessions.length > 0

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <h1 className="sr-only">TYPEFLOW — free typing speed test and practice</h1>
      {/* Hero */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="hero-panel">
        <div className="hero-glow" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-[11px] font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {greeting}. <span className="text-muted">Ready to get faster?</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              {hasData
                ? `You've typed ${stats.words.toLocaleString()} words across ${sessions.length} sessions. A few focused minutes today will keep your streak alive.`
                : 'Build a real skill, one keystroke at a time. Start with a quick speed test or follow the structured lesson path.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/typing-test" className="btn btn-primary"><Play size={16} fill="currentColor" /> Start Typing</Link>
              <Link to="/lessons" className="btn btn-secondary"><BookOpen size={16} /> Browse Lessons</Link>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="hero-metric"><div className="text-3xl font-extrabold text-gold">{stats.current}</div><div className="text-[11px] uppercase tracking-wider text-muted">Current WPM</div></div>
            <div className="hero-metric"><div className="text-3xl font-extrabold text-ink">{stats.streak}</div><div className="text-[11px] uppercase tracking-wider text-muted">Day streak</div></div>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <section aria-label="Your typing statistics">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">At a glance</h2>
          <span className="text-xs text-muted">Calculated from {sessions.length} saved sessions</span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          <StatsCard icon={Zap} label="Current WPM" value={stats.current} tone="gold" hint="Last 10 tests" />
          <StatsCard icon={ChartNoAxesCombined} label="Average WPM" value={stats.average} />
          <StatsCard icon={Trophy} label="Best WPM" value={stats.best} />
          <StatsCard icon={Target} label="Accuracy" value={stats.accuracy} suffix="%" tone="success" />
          <StatsCard icon={Type} label="Words typed" value={stats.words.toLocaleString()} />
          <StatsCard icon={Clock3} label="Practice time" value={Math.round(stats.minutes)} suffix="min" />
          <StatsCard icon={Flame} label="Day streak" value={stats.streak} tone="gold" />
          <StatsCard icon={Sparkles} label="Tests done" value={sessions.length} />
        </div>
      </section>

      {!hasData ? (
        <section className="card">
          <EmptyState
            icon={Keyboard}
            title="Your journey starts with one test"
            description="Take a 30-second typing test to unlock your dashboard. Everything you see here is calculated from real sessions — no fake numbers."
          />
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Weekly chart */}
          <section className="card p-5 lg:col-span-2">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="section-title">Weekly progress</h2>
                <p className="mt-1 text-xs text-muted">Average WPM and accuracy per day</p>
              </div>
              <Link to="/statistics" className="text-xs font-medium text-gold hover:underline">View all <ArrowRight size={12} className="inline" /></Link>
            </div>
            <WpmAreaChart data={chartData} height={250} />
          </section>

          {/* Goal + highlights */}
          <section className="space-y-5">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink"><Target size={17} className="text-gold" /> Daily goal</div>
                <span className="text-xs font-semibold text-gold">{Math.round(goalPct)}%</span>
              </div>
              <p className="mt-2 text-xs text-muted">Your goal: <span className="font-medium text-ink">{goal} minutes</span> of typing today</p>
              <div className="mt-4"><ProgressBar value={goalPct} height={7} /></div>
              <div className="mt-3 flex justify-between text-[11px] text-muted"><span>{Math.round(stats.today)} min done</span><span>{Math.max(0, goal - Math.round(stats.today))} min to go</span></div>
              {goalPct >= 100 && <div className="mt-4 rounded-lg border border-success/25 bg-success/10 px-3 py-2 text-xs font-medium text-success">Goal complete. Nicely done!</div>}
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink"><Trophy size={17} className="text-gold" /> Achievements</div>
              <p className="mt-2 text-xs text-muted">{achievements.length} of 16 unlocked</p>
              <div className="mt-4"><ProgressBar value={(achievements.length / 16) * 100} color="indigo" height={6} /></div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted">
                <BookOpen size={14} className="text-indigo" /> {Object.keys(lessonProgress).length} lessons completed
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Recent history */}
      {hasData && (
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <h2 className="section-title">Recent tests</h2>
              <p className="mt-1 text-xs text-muted">Your latest sessions</p>
            </div>
            <Link to="/statistics" className="text-xs font-medium text-gold hover:underline">All statistics <ArrowRight size={12} className="inline" /></Link>
          </div>
          <div className="divide-y divide-line border-t border-line">
            {sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 sm:grid-cols-[1.2fr_1fr_1fr_1fr_auto]">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 text-gold"><Zap size={16} /></div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium capitalize text-ink">{s.label || s.mode || 'Typing test'}</div>
                    <div className="text-[11px] text-muted">{formatDate(s.date)} · {formatDuration(s.durationSec)}</div>
                  </div>
                </div>
                <div className="hidden text-sm font-semibold text-ink sm:block">{s.wpm} WPM</div>
                <div className="hidden text-sm text-success sm:block">{s.accuracy}%</div>
                <div className="hidden text-sm text-muted sm:block">{sessionWords(s)} words</div>
                <div className="text-right text-xs text-muted">{s.rawWpm} raw</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick access */}
      <section>
        <h2 className="section-title mb-4">Jump back in</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK.map(({ to, label: l, desc, icon: Icon, color }) => (
            <Link key={to} to={to} className="group card card-hover flex items-center gap-4 p-4">
              <div className={`quick-icon quick-${color}`}><Icon size={20} strokeWidth={1.7} /></div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-ink">{l}</div>
                <div className="text-xs text-muted">{desc}</div>
              </div>
              <ArrowRight size={17} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-gold" />
            </Link>
          ))}
        </div>
      </section>

      {/* SEO content */}
      <section className="card p-6">
        <h2 className="text-lg font-semibold text-ink">Why practice typing with TYPEFLOW?</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          TYPEFLOW combines the distraction-free speed testing of a typing test with a structured touch-typing course.
          Every session is measured locally: WPM, raw speed, accuracy, consistency and a full WPM-over-time chart.
          Practice common words, difficult words, punctuation, programming vocabulary, numbers, or paste your own text.
          No account, no backend, and no data leaving your browser.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="text-sm font-semibold text-ink">{f.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
