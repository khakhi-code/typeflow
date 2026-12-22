import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, RotateCcw, Settings2, SlidersHorizontal } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useSEO } from '../hooks/useSEO'
import { useSessionSaver } from '../hooks/useSessionSaver'
import { buildMoreText, buildTestText } from '../utils/textGenerators'
import { bestWpm } from '../utils/stats'
import TypingSession from '../components/TypingSession'
import { PRACTICE_CATEGORIES } from '../utils/textGenerators'

const TIME_OPTIONS = [15, 30, 60, 120, { id: 'unlimited', label: 'Unlimited' }]
const WORD_OPTIONS = [10, 25, 50, 100]

const SOURCES = [
  { id: 'words', label: 'English words' },
  { id: 'quote', label: 'Quotes' },
  { id: 'paragraph', label: 'Paragraphs' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'punctuation', label: 'Punctuation' },
  { id: 'numbers-punctuation', label: 'Numbers + punctuation' },
  { id: 'custom', label: 'Custom text' },
]

function Segmented({ options, value, onChange, className = '' }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((o) => {
        const val = typeof o === 'object' ? o.id : o
        const label = typeof o === 'object' ? o.label : o
        return (
          <button key={val} type="button" onClick={() => onChange(val)} className={`chip ${value === val ? 'is-active' : ''}`}>{label}</button>
        )
      })}
    </div>
  )
}

export default function TypingTest() {
  useSEO({
    title: 'Free Online Typing Test — Measure Your WPM | TYPEFLOW',
    description: 'Take a free typing test with time or word modes, quotes, paragraphs, numbers and punctuation. Get live WPM, accuracy and a detailed results chart.',
  })
  const settings = useStore((s) => s.settings)
  const sessions = useStore((s) => s.sessions)
  const saveSession = useSessionSaver()

  const [config, setConfig] = useState({
    mode: settings.defaultMode || 'time',
    duration: settings.defaultDuration || 30,
    wordCount: 25,
    customDuration: 45,
    customWords: 30,
    source: 'words',
    category: 'common',
    customText: 'Type the words you want to practise. Every character counts — including spaces and punctuation!',
  })
  const [sessionConfig, setSessionConfig] = useState(null)

  const set = (key, value) => setConfig((c) => ({ ...c, [key]: value }))
  const start = () => setSessionConfig({ ...config, seed: Date.now() })
  const newTest = () => setSessionConfig((c) => ({ ...c, seed: Date.now() }))
  const effective = sessionConfig || config

  const resolved = useMemo(() => {
    const cfg = { ...effective }
    if (cfg.mode === 'time' && cfg.duration === 'unlimited') {
      cfg.mode = 'unlimited'
      cfg.duration = 0
    } else if (cfg.mode === 'time') cfg.duration = cfg.duration === 'custom' ? Number(cfg.customDuration) || 45 : cfg.duration
    else cfg.wordCount = cfg.wordCount === 'custom' ? Number(cfg.customWords) || 30 : cfg.wordCount
    if (cfg.source === 'punctuation') cfg.category = 'punctuation'
    if (cfg.source === 'numbers-punctuation') { cfg.category = 'common'; cfg.numbers = true; cfg.punctuation = true }
    if (cfg.source === 'numbers') cfg.category = 'numbers'
    return cfg
  }, [effective])

  const text = useMemo(() => buildTestText(resolved), [resolved])
  const lastQuoteRef = useRef('')

  useEffect(() => {
    if (resolved.source !== 'quote' || !text || typeof text !== 'object') return
    const quotes = Array.isArray(text.quotes) ? text.quotes : []
    lastQuoteRef.current = quotes.length ? quotes[quotes.length - 1].text : text.text || ''
  }, [text, resolved.source])

  const getMore = useCallback(() => {
    if (resolved.source === 'quote') {
      const next = buildMoreText({ ...resolved, excludeQuote: lastQuoteRef.current })
      if (next && typeof next === 'object' && typeof next.text === 'string') lastQuoteRef.current = next.text
      return next
    }
    return buildMoreText(resolved)
  }, [resolved])
  const label = resolved.source === 'numbers' ? 'Numbers Test' : resolved.source === 'quote' ? 'Quote Test' : resolved.source === 'paragraph' ? 'Paragraph Test' : 'Typing Test'

  const handleFinish = useCallback((result) => {
    saveSession(result, {
      mode: resolved.mode,
      source: resolved.source,
      label,
      punctuation: Boolean(resolved.punctuation) || resolved.source === 'punctuation' || resolved.source === 'numbers-punctuation',
    })
  }, [saveSession, resolved.mode, resolved.source, resolved.punctuation, label])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="card p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <SlidersHorizontal size={17} className="text-gold" />
          <h2 className="text-sm font-semibold text-ink">Test setup</h2>
          <span className="ml-auto text-xs text-muted">Tip: press <kbd>Tab</kbd> + <kbd>Enter</kbd> to restart</span>
        </div>

        <div className="space-y-5">
          <div>
            <label className="config-label">Test mode</label>
            <Segmented options={[{ id: 'time', label: 'Time' }, { id: 'words', label: 'Words' }]} value={config.mode} onChange={(v) => set('mode', v)} />
          </div>

          {config.mode === 'time' ? (
            <div>
              <label className="config-label">Duration</label>
              <div className="flex flex-wrap items-center gap-2">
                <Segmented
                  options={[...TIME_OPTIONS, { id: 'custom', label: 'Custom' }]}
                  value={config.duration}
                  onChange={(v) => set('duration', v)}
                />
                {config.duration === 'custom' && (
                  <input className="input w-24" type="number" min="5" max="600" value={config.customDuration} onChange={(e) => set('customDuration', e.target.value)} aria-label="Custom duration in seconds" />
                )}
              </div>
            </div>
          ) : (
            <div>
              <label className="config-label">Word count</label>
              <div className="flex flex-wrap items-center gap-2">
                <Segmented
                  options={[...WORD_OPTIONS, { id: 'custom', label: 'Custom' }]}
                  value={config.wordCount}
                  onChange={(v) => set('wordCount', v)}
                />
                {config.wordCount === 'custom' && (
                  <input className="input w-24" type="number" min="5" max="500" value={config.customWords} onChange={(e) => set('customWords', e.target.value)} aria-label="Custom word count" />
                )}
              </div>
            </div>
          )}

          <div>
            <label className="config-label">Content</label>
            <Segmented options={SOURCES} value={config.source} onChange={(v) => set('source', v)} />
          </div>

          {config.source === 'words' && (
            <div>
              <label className="config-label">Word category</label>
              <Segmented options={PRACTICE_CATEGORIES.map((c) => c.label)} value={PRACTICE_CATEGORIES.find((c) => c.id === config.category)?.label} onChange={(label) => set('category', PRACTICE_CATEGORIES.find((c) => c.label === label)?.id || 'common')} />
            </div>
          )}

          {config.source === 'custom' && (
            <div>
              <label className="config-label">Your text</label>
              <textarea className="textarea min-h-24" value={config.customText} onChange={(e) => set('customText', e.target.value)} placeholder="Paste or write any text you want to practise..." />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <button type="button" className="btn btn-primary" onClick={start}>Start test <ArrowUpRight size={16} /></button>
            {sessionConfig && <button type="button" className="btn btn-ghost" onClick={newTest}><RotateCcw size={15} /> New test</button>}
            <span className="ml-auto flex items-center gap-1.5 text-xs text-muted"><Settings2 size={14} /> Personal best: <strong className="text-gold">{bestWpm(sessions)} WPM</strong></span>
          </div>
        </div>
      </section>

      {sessionConfig && (
        <TypingSession
          text={text}
          label={label}
          mode={resolved.mode}
          timeLimit={resolved.mode === 'time' ? resolved.duration : 30}
          getMoreText={resolved.source === 'custom' ? undefined : getMore}
          onFinish={handleFinish}
          onNewTest={newTest}
          previousBest={bestWpm(sessions)}
          resetKey={sessionConfig.seed}
        />
      )}
    </div>
  )
}
