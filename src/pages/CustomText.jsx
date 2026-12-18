import { useCallback, useMemo, useState } from 'react'
import { ArrowUpRight, Bookmark, Play, Trash2 } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useSessionSaver } from '../hooks/useSessionSaver'
import { useStore } from '../store/useStore'
import { countCharacters, countWords, formatDate } from '../utils/typingCalculations'
import { bestWpm } from '../utils/stats'
import TypingSession from '../components/TypingSession'

export default function CustomText() {
  useSEO({
    title: 'Practice Typing With Your Own Text | TYPEFLOW',
    description: 'Paste any text and practise typing it with live WPM and accuracy tracking. Save your favourite custom texts locally and revisit them anytime.',
  })
  const sessions = useStore((s) => s.sessions)
  const saved = useStore((s) => s.customTexts)
  const saveCustomText = useStore((s) => s.saveCustomText)
  const removeCustomText = useStore((s) => s.removeCustomText)
  const saveSession = useSessionSaver()

  const [text, setText] = useState('The best way to learn to type is to practise with text you actually care about. Every character you type makes you a little faster.')
  const [timer, setTimer] = useState(true)
  const [unlimited, setUnlimited] = useState(false)
  const [duration, setDuration] = useState(60)
  const [session, setSession] = useState(null)

  const chars = useMemo(() => countCharacters(text), [text])
  const words = useMemo(() => countWords(text), [text])
  const handleFinish = useCallback((result) => {
    const mode = session?.unlimited ? 'unlimited' : session?.timer ? 'time' : 'words'
    saveSession(result, { mode, source: 'custom', label: 'Custom Text' })
  }, [saveSession, session])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">Your text</h2>
            <p className="mt-1 text-xs text-muted">Paste notes, emails, code — anything you want to type fluently.</p>
          </div>
          <div className="flex gap-4 text-xs text-muted">
            <span><strong className="text-ink">{chars}</strong> characters</span>
            <span><strong className="text-ink">{words}</strong> words</span>
          </div>
        </div>

        <textarea
          className="textarea mt-5 min-h-40"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or write your text here..."
          aria-label="Custom practice text"
        />

        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <div className="flex items-center gap-2">
            <label className="config-label mb-0">Timer</label>
            <div className="segmented">
              <button type="button" className={`chip ${timer && !unlimited ? 'is-active' : ''}`} onClick={() => { setTimer(true); setUnlimited(false) }}>On</button>
              <button type="button" className={`chip ${!timer && !unlimited ? 'is-active' : ''}`} onClick={() => { setTimer(false); setUnlimited(false) }}>Off</button>
              <button type="button" className={`chip ${unlimited ? 'is-active' : ''}`} onClick={() => { setUnlimited(true); setTimer(false) }}>Unlimited</button>
            </div>
          </div>
          {timer && !unlimited && (
            <div className="segmented">
              {[30, 60, 120].map((d) => <button key={d} type="button" className={`chip ${duration === d ? 'is-active' : ''}`} onClick={() => setDuration(d)}>{d}s</button>)}
            </div>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => saveCustomText(text)} disabled={!text.trim()}><Bookmark size={15} /> Save text</button>
          <button
            type="button"
            className="btn btn-primary ml-auto"
            onClick={() => setSession({ text, timer, unlimited, duration, key: Date.now() })}
            disabled={!text.trim()}
          >
            <Play size={15} fill="currentColor" /> Start practice <ArrowUpRight size={15} />
          </button>
        </div>
      </section>

      {saved.length > 0 && (
        <section className="card overflow-hidden">
          <div className="px-5 py-4"><h2 className="section-title">Saved texts</h2></div>
          <div className="divide-y divide-line border-t border-line">
            {saved.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{s.text.slice(0, 120)}</p>
                  <p className="mt-1 text-[11px] text-muted">{countWords(s.text)} words · saved {formatDate(s.createdAt)}</p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(s.text)}>Load</button>
                <button type="button" className="icon-btn" onClick={() => removeCustomText(s.id)} aria-label="Delete saved text"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </section>
      )}

      {session && (
        <TypingSession
          text={session.text}
          label="Custom Text Practice"
          mode={session.unlimited ? 'unlimited' : session.timer ? 'time' : 'words'}
          timeLimit={session.duration}
          getMoreText={session.unlimited ? () => session.text : undefined}
          onFinish={handleFinish}
          onNewTest={() => setSession((s) => ({ ...s, key: Date.now() }))}
          previousBest={bestWpm(sessions)}
          resetKey={session.key}
        />
      )}
    </div>
  )
}
