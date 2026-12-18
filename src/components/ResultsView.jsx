import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ClipboardCheck, RotateCcw, Share2, Sparkles, Trophy } from 'lucide-react'
import { TestWpmChart } from './Charts'
import { useToast } from '../store/useToast'
import { formatDuration } from '../utils/typingCalculations'

function Stat({ label, value, suffix, tone }) {
  return (
    <div className="result-stat">
      <div className={`text-2xl font-bold tabular-nums ${tone || 'text-ink'}`}>{value}{suffix && <span className="ml-1 text-sm font-medium text-muted">{suffix}</span>}</div>
      <div className="mt-1 text-[11px] uppercase tracking-[0.08em] text-muted">{label}</div>
    </div>
  )
}

export default function ResultsView({ result, label = 'Typing Test', previousBest = 0, onRestart, onNewTest, onExit, extraActions = null }) {
  const [review, setReview] = useState(false)
  const [copied, setCopied] = useState(false)
  const push = useToast((s) => s.push)

  const mistakes = useMemo(() => {
    const out = []
    result.typed?.forEach((t, i) => {
      if (!t.correct) out.push({ position: i + 1, expected: result.text?.[i] || '—', typed: t.char === ' ' ? 'space' : t.char })
    })
    return out
  }, [result])

  const shareText = `I typed ${result.wpm} WPM with ${result.accuracy}% accuracy on TYPEFLOW. Can you beat me?`

  const handleShare = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'My TYPEFLOW result', text: shareText, url: window.location.origin })
      else await navigator.clipboard.writeText(shareText)
      setCopied(true)
      push({ title: 'Result shared', description: 'Copied to your clipboard.' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      push({ title: 'Share cancelled', description: 'No problem — try again anytime.' })
    }
  }

  const isBest = result.wpm >= previousBest && result.wpm > 0

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mx-auto w-full max-w-4xl">
      <div className="card overflow-hidden">
        <div className="relative border-b border-line px-6 py-8 text-center sm:px-10">
          <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(229,181,103,0.12),transparent_70%)]" />
          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
              <Trophy size={13} /> {label} complete
            </div>
            <div className="flex items-end justify-center gap-2">
              <span className="text-6xl font-extrabold leading-none tracking-tight text-gold sm:text-7xl">{result.wpm}</span>
              <span className="mb-2 text-lg font-semibold text-muted">WPM</span>
            </div>
            {isBest && (
              <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-success">
                <Sparkles size={14} /> New personal best
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          <Stat label="Raw WPM" value={result.rawWpm} />
          <Stat label="Accuracy" value={result.accuracy} suffix="%" tone="text-success" />
          <Stat label="Consistency" value={result.consistency} suffix="%" />
          <Stat label="Time" value={formatDuration(result.durationSec)} />
        </div>
        <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
          <Stat label="Correct" value={result.correctChars} tone="text-success" />
          <Stat label="Incorrect" value={result.incorrectChars} tone="text-danger" />
          <Stat label="Characters" value={result.totalChars} />
          <Stat label="Words" value={Math.floor(result.correctChars / 5)} />
        </div>

        <div className="border-t border-line px-4 py-5 sm:px-6">
          <div className="mb-3 flex items-center justify-between px-2">
            <h3 className="text-sm font-semibold text-ink">WPM over time</h3>
            <span className="text-xs text-muted">Raw WPM shown as dashed line</span>
          </div>
          <TestWpmChart history={result.wpmHistory} />
        </div>

        {review && (
          <div className="border-t border-line px-6 py-5">
            <h3 className="text-sm font-semibold text-ink">Mistake review</h3>
            {mistakes.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {mistakes.slice(0, 60).map((m, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs">
                    <span className="text-muted">#{m.position}</span>
                    <span className="text-danger line-through">{m.typed === ' ' ? 'space' : m.typed}</span>
                    <span className="text-muted">→</span>
                    <span className="font-semibold text-success">{m.expected === ' ' ? 'space' : m.expected}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-success">Perfect run — no mistakes to review.</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-t border-line bg-surface px-6 py-5">
          <button type="button" className="btn btn-primary" onClick={onRestart}><RotateCcw size={16} /> Try Again</button>
          <button type="button" className="btn btn-secondary" onClick={onNewTest}><Sparkles size={16} /> New Test</button>
          {extraActions}
          <button type="button" className="btn btn-ghost" onClick={() => setReview((v) => !v)}><Check size={16} /> {review ? 'Hide Mistakes' : 'Review Mistakes'}</button>
          <button type="button" className="btn btn-ghost" onClick={handleShare}>{copied ? <ClipboardCheck size={16} /> : <Share2 size={16} />} Share Results</button>
          {onExit && <button type="button" className="btn btn-ghost ml-auto" onClick={onExit}>Done</button>}
        </div>
      </div>
    </motion.div>
  )
}
