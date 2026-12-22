import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calculator, HelpCircle, Keyboard } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { siteConfig } from '../config/site'

export default function WpmCalculator() {
  useSEO({
    title: 'WPM Calculator — Gross WPM, Net WPM & Accuracy | TYPEFLOW',
    description: 'Calculate your typing speed in Gross WPM, Net WPM, and accuracy percentage. Learn how words per minute are measured with clear formulas and examples.',
    canonical: `${siteConfig.url}/wpm-calculator`,
  })

  const [wordsTyped, setWordsTyped] = useState('250')
  const [minutes, setMinutes] = useState('5')
  const [seconds, setSeconds] = useState('0')
  const [errors, setErrors] = useState('8')

  const result = useMemo(() => {
    const words = Math.max(0, Number(wordsTyped) || 0)
    const totalMinutes = Math.max(0, (Number(minutes) || 0) + (Number(seconds) || 0) / 60)
    const err = Math.max(0, Number(errors) || 0)

    if (totalMinutes <= 0) {
      return { grossWpm: 0, netWpm: 0, accuracy: words > 0 ? 100 : 0, valid: false }
    }

    const grossWpm = Math.round(words / totalMinutes)
    const netWpm = Math.max(0, Math.round((words - err) / totalMinutes))
    const accuracy = words > 0 ? Math.max(0, Math.min(100, Math.round(((words - err) / words) * 100))) : 100
    return { grossWpm, netWpm, accuracy, valid: true }
  }, [wordsTyped, minutes, seconds, errors])

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section className="card p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Calculator size={20} className="text-gold" />
          <h2 className="text-xl font-bold text-ink">Words Per Minute (WPM) Calculator</h2>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Enter how many words you typed, the time taken, and any uncorrected errors to calculate your Gross WPM, Net WPM, and accuracy percentage.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="calc-words" className="config-label">Total words typed</label>
            <input
              id="calc-words"
              type="number"
              min="0"
              className="input"
              value={wordsTyped}
              onChange={(e) => setWordsTyped(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="calc-minutes" className="config-label">Minutes</label>
            <input
              id="calc-minutes"
              type="number"
              min="0"
              className="input"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="calc-seconds" className="config-label">Seconds</label>
            <input
              id="calc-seconds"
              type="number"
              min="0"
              max="59"
              className="input"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="calc-errors" className="config-label">Uncorrected errors (words)</label>
            <input
              id="calc-errors"
              type="number"
              min="0"
              className="input"
              value={errors}
              onChange={(e) => setErrors(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Gross WPM</div>
            <div className="mt-1 text-3xl font-extrabold text-ink tabular-nums">{result.grossWpm}</div>
            <div className="mt-1 text-xs text-muted">Raw speed before subtracting errors</div>
          </div>
          <div className="rounded-xl border border-gold/30 bg-gold/5 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gold">Net WPM</div>
            <div className="mt-1 text-3xl font-extrabold text-gold tabular-nums">{result.netWpm}</div>
            <div className="mt-1 text-xs text-muted">Adjusted speed after errors</div>
          </div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-success">Accuracy</div>
            <div className="mt-1 text-3xl font-extrabold text-success tabular-nums">{result.accuracy}%</div>
            <div className="mt-1 text-xs text-muted">Correct words out of total typed</div>
          </div>
        </div>

        {!result.valid && (
          <p className="mt-3 text-xs text-danger">Enter a duration greater than 0 seconds to calculate WPM.</p>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="card p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <HelpCircle size={17} className="text-gold" /> What Does WPM Mean?
          </div>
          <p className="text-sm leading-relaxed text-muted">
            WPM stands for <strong>Words Per Minute</strong>. In typing tests, one standardized &ldquo;word&rdquo; is counted as <strong>5 characters</strong> (including spaces and punctuation) so that passages with short or long words can be compared fairly.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            <strong>Gross WPM</strong> measures your raw typing rate regardless of mistakes. <strong>Net WPM</strong> subtracts errors so it reflects your usable, accurate output.
          </p>
        </article>

        <article className="card p-6 space-y-3">
          <h3 className="text-sm font-semibold text-ink">Formulas &amp; Example</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><strong className="text-ink">Gross WPM:</strong> Total words &divide; Time in minutes</li>
            <li><strong className="text-ink">Net WPM:</strong> (Total words &minus; Uncorrected errors) &divide; Time in minutes</li>
            <li><strong className="text-ink">Accuracy:</strong> ((Total words &minus; Errors) &divide; Total words) &times; 100</li>
          </ul>
          <p className="rounded-lg border border-line bg-surface p-3 text-xs leading-relaxed text-muted">
            <strong>Example:</strong> If you type 250 words in 5 minutes with 8 errors, your Gross WPM is <code>250 / 5 = 50 WPM</code>, your Net WPM is <code>(250 - 8) / 5 = 48 WPM</code>, and your accuracy is <code>97%</code>.
          </p>
        </article>
      </section>

      <section className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-ink">Measure Your Live WPM Now</h3>
          <p className="mt-1 text-sm text-muted">Take an interactive timed or word-count typing test on TYPEFLOW — free, no sign-up required.</p>
        </div>
        <Link to="/typing-test" className="btn btn-primary shrink-0">
          <Keyboard size={16} /> Start Typing Test <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  )
}
