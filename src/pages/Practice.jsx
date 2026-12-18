import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import * as Icons from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useSessionSaver } from '../hooks/useSessionSaver'
import { useStore } from '../store/useStore'
import { buildMoreText, buildTestText, PRACTICE_CATEGORIES } from '../utils/textGenerators'
import { bestWpm } from '../utils/stats'
import TypingSession from '../components/TypingSession'

const DIFFICULTIES = [
  { id: 'relaxed', label: 'Relaxed', count: 25 },
  { id: 'standard', label: 'Standard', count: 50 },
  { id: 'intense', label: 'Intense', count: 100 },
]

export default function Practice() {
  useSEO({
    title: 'Typing Practice Drills — Words, Punctuation & More | TYPEFLOW',
    description: 'Practice common English words, difficult words, misspellings, capitalization, punctuation, programming vocabulary and special characters with real-time WPM and accuracy.',
  })
  const sessions = useStore((s) => s.sessions)
  const saveSession = useSessionSaver()
  const [category, setCategory] = useState('common')
  const [difficulty, setDifficulty] = useState('standard')
  const [mode, setMode] = useState('time')
  const [duration, setDuration] = useState(30)
  const [session, setSession] = useState(null)
  const modeRef = useRef(null)

  const selectCategory = (id) => {
    setCategory(id)
    modeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const startWithMode = (nextMode, nextDuration = duration) => {
    setMode(nextMode)
    setDuration(nextDuration)
    setSession({ mode: nextMode, duration: nextDuration, wordCount: count, category, seed: Date.now() })
  }

  const count = DIFFICULTIES.find((d) => d.id === difficulty)?.count || 50
  const config = useMemo(() => ({
    mode: session?.mode || mode,
    duration: session?.duration || duration,
    wordCount: session?.wordCount || count,
    category: session?.category || category,
  }), [mode, duration, count, category, session])

  const text = useMemo(() => buildTestText(config), [config])
  const getMore = useCallback(() => buildMoreText(config), [config])
  const meta = PRACTICE_CATEGORIES.find((c) => c.id === (session?.category || category))
  const handleFinish = useCallback((result) => {
    saveSession(result, { mode: session?.mode || mode, source: config.category, label: `Practice: ${meta?.label || 'Words'}` })
  }, [saveSession, session, mode, config.category, meta])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">Choose a drill</h2>
            <p className="mt-1 text-xs text-muted">Pick a focus area, then train it with fresh content every time.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((d) => (
              <button key={d.id} type="button" className={`chip ${difficulty === d.id ? 'is-active' : ''}`} onClick={() => setDifficulty(d.id)}>{d.label}</button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICE_CATEGORIES.map((c) => {
            const Icon = Icons[c.icon] || Sparkles
            const selected = category === c.id
            return (
              <button key={c.id} type="button" onClick={() => selectCategory(c.id)} className={`card card-hover flex items-center gap-3 p-4 text-left ${selected ? 'is-selected' : ''}`}>
                <div className={`quick-icon ${selected ? 'quick-gold' : 'quick-indigo'}`}><Icon size={19} strokeWidth={1.7} /></div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-ink">{c.label}</div>
                  <div className="text-xs text-muted">{c.hint}</div>
                </div>
              </button>
            )
          })}
        </div>

        <div ref={modeRef} className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <div className="flex items-center gap-2">
            <span className="config-label mb-0 mr-1">Mode</span>
            <div className="segmented">
              {['time', 'words', 'unlimited'].map((m) => <button key={m} type="button" className={`chip ${mode === m ? 'is-active' : ''}`} onClick={() => startWithMode(m)}>{m === 'time' ? 'Time' : m === 'words' ? 'Words' : 'Unlimited'}</button>)}
            </div>
          </div>
          {mode === 'time' && (
            <div className="flex items-center gap-2">
              <span className="config-label mb-0 mr-1">Duration</span>
              <div className="segmented">
                {[15, 30, 60, 120].map((d) => <button key={d} type="button" className={`chip ${duration === d ? 'is-active' : ''}`} onClick={() => startWithMode('time', d)}>{d}s</button>)}
              </div>
            </div>
          )}
          <button type="button" className="btn btn-primary ml-auto" onClick={() => setSession({ mode, duration, wordCount: count, category, seed: Date.now() })}>
            Start practice <ArrowUpRight size={16} />
          </button>
        </div>
      </section>

      {session && (
        <TypingSession
          text={text}
          label={`${meta?.label || 'Practice'} Drill`}
          mode={config.mode}
          timeLimit={config.mode === 'time' ? config.duration : 30}
          getMoreText={getMore}
          onFinish={handleFinish}
          onNewTest={() => setSession((s) => ({ ...s, seed: Date.now() }))}
          previousBest={bestWpm(sessions)}
          resetKey={session.seed}
        />
      )}
    </div>
  )
}
