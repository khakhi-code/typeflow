import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Lock, Star, Target, TrendingUp } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useStore } from '../store/useStore'
import { LESSONS, TIERS, isLessonUnlocked } from '../data/lessons'
import ProgressBar from '../components/ProgressBar'

const TIER_META = {
  Beginner: { desc: 'Build the foundation and learn every key.', color: 'success' },
  Intermediate: { desc: 'Expand your reach and handle the Shift key.', color: 'indigo' },
  Advanced: { desc: 'Refine speed, accuracy and real-world typing.', color: 'gold' },
}

function Stars({ count }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={13} className={i <= count ? 'fill-gold text-gold' : 'text-muted/40'} />)}
    </div>
  )
}

export default function Lessons() {
  useSEO({
    title: 'Touch Typing Lessons — Learn to Type Step by Step | TYPEFLOW',
    description: 'A free progressive touch-typing course: home row, top and bottom rows, capitals, numbers, punctuation and advanced drills with a visual keyboard and finger guide.',
  })
  const completed = useStore((s) => s.lessonProgress)
  const done = Object.keys(completed).length
  const pct = (done / LESSONS.length) * 100

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card overflow-hidden">
        <div className="hero-glow" />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo/25 bg-indigo/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo">Structured course</div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">From first key to confident typist</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Twenty-one progressive lessons. Each one introduces a small set of keys, shows you the correct finger,
              and unlocks the next lesson when you meet its speed and accuracy targets.
            </p>
          </div>
          <div className="w-full max-w-xs shrink-0">
            <div className="flex justify-between text-xs"><span className="text-muted">Course progress</span><span className="font-semibold text-ink">{done}/{LESSONS.length}</span></div>
            <div className="mt-2"><ProgressBar value={pct} color="indigo" height={7} /></div>
            <div className="mt-3 flex gap-4 text-[11px] text-muted">
              <span className="flex items-center gap-1"><Target size={13} /> {LESSONS.length} lessons</span>
              <span className="flex items-center gap-1"><TrendingUp size={13} /> 3 levels</span>
            </div>
          </div>
        </div>
      </section>

      {TIERS.map((tier) => {
        const lessons = LESSONS.filter((l) => l.tier === tier)
        const meta = TIER_META[tier]
        return (
          <section key={tier}>
            <div className="mb-4 flex items-center gap-3">
              <h2 className="section-title">{tier}</h2>
              <span className="text-xs text-muted">{meta.desc}</span>
              <span className="ml-auto text-xs text-muted">{lessons.filter((l) => completed[l.id]).length}/{lessons.length}</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {lessons.map((lesson, i) => {
                const unlocked = isLessonUnlocked(lesson.id, completed)
                const progress = completed[lesson.id]
                return (
                  <motion.div key={lesson.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.025, 0.3) }}>
                    {unlocked ? (
                      <Link to={`/lessons/${lesson.id}`} className="card card-hover group flex h-full flex-col p-5">
                        <div className="flex items-start justify-between">
                          <div className={`lesson-number tier-${tier.toLowerCase()}`}>{String(lesson.id).padStart(2, '0')}</div>
                          {progress ? <Stars count={progress.stars} /> : <ArrowRight size={17} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-gold" />}
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-ink">{lesson.title}</h3>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{lesson.description}</p>
                        <div className="mt-4 flex items-center gap-3 border-t border-line pt-3 text-[11px] text-muted">
                          <span className="flex items-center gap-1"><Target size={12} /> {lesson.wpmReq} WPM</span>
                          <span className="flex items-center gap-1"><Check size={12} /> {lesson.accuracyReq}% acc</span>
                          {progress && <span className="ml-auto text-success">{progress.wpm} WPM best</span>}
                        </div>
                      </Link>
                    ) : (
                      <div className="card flex h-full flex-col p-5 opacity-60">
                        <div className="flex items-start justify-between">
                          <div className="lesson-number tier-locked">{String(lesson.id).padStart(2, '0')}</div>
                          <Lock size={16} className="text-muted" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-muted">{lesson.title}</h3>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted/70">Complete lesson {lesson.id - 1} to unlock this one.</p>
                        <div className="mt-4 border-t border-line pt-3 text-[11px] text-muted">Locked</div>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
