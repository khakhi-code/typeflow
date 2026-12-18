import { useCallback, useMemo, useState } from 'react'
import { ArrowUpRight, RefreshCw, Sparkles } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useSessionSaver } from '../hooks/useSessionSaver'
import { useStore } from '../store/useStore'
import { NUMBER_DIFFICULTIES, NUMBER_KINDS, generateNumbers } from '../data/numbers'
import { bestWpm } from '../utils/stats'
import TypingSession from '../components/TypingSession'

export default function Numbers() {
  useSEO({
    title: 'Numbers Typing Practice — Digits, Decimals & Phone Numbers | TYPEFLOW',
    description: 'Train number typing with easy to expert difficulty: individual digits, long sequences, decimals, phone numbers and numeric paragraphs. Track WPM and accuracy.',
  })
  const sessions = useStore((s) => s.sessions)
  const saveSession = useSessionSaver()
  const [difficulty, setDifficulty] = useState('medium')
  const [kind, setKind] = useState('individual')
  const [customLength, setCustomLength] = useState('')
  const [mode, setMode] = useState('time')
  const [duration, setDuration] = useState(30)
  const [seed, setSeed] = useState(1)
  const [session, setSession] = useState(null)

  const config = useMemo(() => ({
    difficulty: session?.difficulty || difficulty,
    kind: session?.kind || kind,
    customLength: session?.customLength || customLength,
    count: session?.count || 40,
    mode: session?.mode || mode,
    duration: session?.duration || duration,
  }), [difficulty, kind, customLength, mode, duration, session])

  const text = useMemo(() => generateNumbers({
    difficulty: config.difficulty,
    kind: config.kind,
    customLength: config.customLength,
    count: config.count,
  }), [config, seed])
  const getMore = useCallback(() => generateNumbers({ difficulty: config.difficulty, kind: config.kind, customLength: config.customLength, count: 30 }), [config])

  const start = (fresh = true, nextMode = mode, nextDuration = duration) => {
    if (fresh) setSeed((s) => s + 1)
    setSession({ difficulty, kind, customLength, count: 40, mode: nextMode, duration: nextDuration, seed: fresh ? seed + 1 : seed })
  }

  const handleFinish = useCallback((result) => {
    saveSession(result, { mode: config.mode, source: 'numbers', label: 'Numbers Practice' })
  }, [saveSession, config.mode])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles size={17} className="text-gold" />
          <h2 className="text-sm font-semibold text-ink">Number training setup</h2>
          <button type="button" className="btn btn-ghost btn-sm ml-auto" onClick={() => { setSeed((s) => s + 1); setSession(null) }}><RefreshCw size={14} /> Generate fresh</button>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <label className="config-label">Difficulty</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.entries(NUMBER_DIFFICULTIES).map(([id, d]) => (
                <button key={id} type="button" className={`chip flex-col items-start ${difficulty === id ? 'is-active' : ''}`} onClick={() => setDifficulty(id)}>
                  <span className="font-semibold">{d.label}</span>
                  <span className="text-[10px] opacity-70">{d.digits}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="config-label">Number style</label>
            <div className="flex flex-wrap gap-2">
              {NUMBER_KINDS.map((k) => (
                <button key={k.id} type="button" className={`chip ${kind === k.id ? 'is-active' : ''}`} onClick={() => setKind(k.id)} title={k.hint}>{k.label}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-4 border-t border-line pt-5">
          <div>
            <label className="config-label">Custom length (digits)</label>
            <input className="input w-32" type="number" min="1" max="80" value={customLength} onChange={(e) => setCustomLength(e.target.value)} placeholder="Auto" />
          </div>
          <div>
            <label className="config-label">Mode</label>
            <div className="segmented">
              {['time', 'words', 'unlimited'].map((m) => <button key={m} type="button" className={`chip ${mode === m ? 'is-active' : ''}`} onClick={() => { setMode(m); start(true, m, duration) }}>{m === 'time' ? 'Time' : m === 'words' ? 'Words' : 'Unlimited'}</button>)}
            </div>
          </div>
          {mode === 'time' && (
            <div>
              <label className="config-label">Duration</label>
              <div className="segmented">
                {[15, 30, 60, 120].map((d) => <button key={d} type="button" className={`chip ${duration === d ? 'is-active' : ''}`} onClick={() => { setDuration(d); start(true, 'time', d) }}>{d}s</button>)}
              </div>
            </div>
          )}
          <button type="button" className="btn btn-primary ml-auto" onClick={() => start()}><ArrowUpRight size={16} /> Start numbers</button>
        </div>
      </section>

      {session && (
        <TypingSession
          text={text}
          label="Numbers Practice"
          mode={config.mode}
          timeLimit={config.mode === 'time' ? config.duration : 30}
          getMoreText={getMore}
          onFinish={handleFinish}
          onNewTest={() => start()}
          previousBest={bestWpm(sessions)}
          showKeyboard
          keyboardVariant="numbers"
          resetKey={session.seed}
        />
      )}
    </div>
  )
}
