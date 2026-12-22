import { useEffect, useMemo, useRef } from 'react'
import { ArrowLeft, Keyboard, Pause as PauseIcon, Play, RotateCcw, Square, Timer } from 'lucide-react'
import { motion } from 'framer-motion'
import { useStore } from '../store/useStore'
import { useTypingEngine } from '../hooks/useTypingEngine'
import TypingText from './TypingText'
import TypingKeyboard from './TypingKeyboard'
import ProgressBar from './ProgressBar'
import ResultsView from './ResultsView'
import { formatDuration } from '../utils/typingCalculations'

export default function TypingSession({
  text = '',
  sourceLabel = '',
  label = 'Typing Test',
  mode = 'time',
  timeLimit = 30,
  getMoreText,
  onFinish,
  onNewTest,
  onExit,
  showKeyboard = false,
  keyboardVariant = 'full',
  previousBest = 0,
  active = true,
  resetKey = 0,
  extraActions = null,
}) {
  const settings = useStore((s) => s.settings)
  const setLiveWpm = useStore((s) => s.setLiveWpm)
  const plainText = typeof text === 'string' ? text : text?.text || ''
  const source = typeof text === 'string' ? sourceLabel : text?.source || sourceLabel
  const segments = typeof text === 'object' && Array.isArray(text?.segments) ? text.segments : undefined

  const engine = useTypingEngine({
    text: plainText,
    source,
    segments,
    mode,
    timeLimit,
    getMoreText,
    onFinish,
    active,
    soundEnabled: settings.soundEnabled,
    keySounds: settings.keySounds,
    countdownSounds: settings.countdownSounds,
    restartShortcut: settings.restartShortcut,
    resetKey,
  })

  // The engine may extend the text while a timed/unlimited test is running
  // (for example, the next quote in a quote test), so render the live text.
  const displayText = engine.text && engine.text.startsWith(plainText) ? engine.text : plainText
  const currentSource = engine.source || source
  const last = useMemo(() => engine.typed[engine.typed.length - 1] || null, [engine.typed])
  const activeChar = displayText[engine.index] || ''
  const finished = engine.status === 'finished'
  const paused = engine.status === 'paused'
  const idle = engine.status === 'idle'
  const unlimited = mode === 'unlimited'
  const width = { narrow: 720, medium: 960, wide: 1140, full: 1320 }[settings.areaWidth] || 960

  useEffect(() => {
    if (engine.status === 'running') setLiveWpm(engine.wpm)
    else setLiveWpm(null)
    return () => setLiveWpm(null)
  }, [engine.status, engine.wpm, setLiveWpm])

  // Freeze the personal best from before this attempt so "New personal best"
  // is accurate after the finished session has been saved to the store.
  const bestAtStart = useRef(previousBest)
  if (engine.status === 'idle') bestAtStart.current = previousBest

  // When a test is started, bring the passage into view without hiding its top
  // lines under the sticky topbar.
  const passageRef = useRef(null)
  useEffect(() => {
    passageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [resetKey])

  return (
    <div className="mx-auto w-full" style={{ maxWidth: width }}>
      {!finished ? (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {onExit && (
                <button type="button" className="icon-btn" onClick={onExit} aria-label="Exit session"><ArrowLeft size={18} /></button>
              )}
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</div>
                {currentSource && <div className="mt-1 text-sm font-medium text-ink">{currentSource}</div>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'time' && (
                <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-sm font-semibold text-ink" data-testid="session-timer">
                  <Timer size={15} className="text-gold" /> {engine.timeLeft.toString().padStart(2, '0')}s
                </div>
              )}
              {unlimited && (
                <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-sm font-semibold text-ink" data-testid="session-timer">
                  <Timer size={15} className="text-gold" /> {formatDuration(Math.floor(engine.elapsedMs / 1000))}
                </div>
              )}
              {mode !== 'time' && !unlimited && (
                <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-sm font-semibold text-ink" data-testid="session-timer">
                  <Timer size={15} className="text-gold" /> {engine.progress}% · {formatDuration(Math.floor(engine.elapsedMs / 1000))}
                </div>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm !px-2 sm:px-3"
                onClick={() => (paused ? engine.resume() : engine.pause())}
                disabled={idle}
                aria-label={paused ? 'Resume test' : 'Pause test'}
                title={paused ? 'Resume test' : 'Pause test'}
              >
                {paused ? <Play size={14} fill="currentColor" /> : <PauseIcon size={14} />}
                <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => engine.finish()}
                disabled={idle}
                title="End test and see your result"
              >
                <Square size={13} fill="currentColor" /> End<span className="hidden sm:inline"> test</span>
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => engine.reset()} title="Restart (Tab + Enter)">
                <RotateCcw size={15} /> <span className="hidden sm:inline">Restart</span>
              </button>
            </div>
          </div>

          <ProgressBar value={engine.progress} height={3} className="mb-8" />

          <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {settings.showLiveWpm && <LiveStat label="WPM" value={engine.wpm} tone="gold" />}
            <LiveStat label="Raw" value={engine.rawWpm} />
            {settings.showLiveAccuracy && <LiveStat label="Accuracy" value={`${engine.accuracy}%`} tone="success" />}
            <LiveStat
              label={mode === 'time' ? 'Time left' : unlimited ? 'Elapsed' : 'Progress'}
              value={mode === 'time' ? `${engine.timeLeft}s` : unlimited ? formatDuration(Math.floor(engine.elapsedMs / 1000)) : `${engine.progress}%`}
            />
          </div>

          <motion.div ref={passageRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card relative scroll-mt-24 px-4 py-6 sm:px-8 sm:py-8">
            <TypingText
              text={displayText}
              typed={engine.typed}
              index={engine.index}
              settings={settings}
            />
            {paused && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-bg/85 p-6 text-center backdrop-blur-sm" role="status" aria-live="polite">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-gold">
                  <PauseIcon size={20} />
                </span>
                <div>
                  <div className="text-base font-bold text-ink">Test paused</div>
                  <p className="mt-1 text-xs text-muted">Timer stopped. Resume whenever you are ready.</p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => engine.resume()}>
                  <Play size={14} fill="currentColor" /> Resume test
                </button>
              </div>
            )}
          </motion.div>

          {showKeyboard && (
            <div className="mt-6 overflow-x-auto pb-2">
              <TypingKeyboard
                activeChar={activeChar}
                lastKey={last?.char}
                lastCorrect={last?.correct}
                showFingers
                variant={keyboardVariant}
                onKeyPress={(key) => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))}
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-muted">
            <span className="flex items-center gap-1.5"><Keyboard size={13} /> Type anywhere to begin</span>
            <span><kbd>Backspace</kbd> to correct</span>
            <span><kbd>Tab</kbd> + <kbd>Enter</kbd> restart</span>
            <span><kbd>Esc</kbd> reset</span>
          </div>
        </>
      ) : (
        <ResultsView
          result={engine.result}
          label={label}
          previousBest={bestAtStart.current}
          onRestart={() => engine.reset()}
          onNewTest={onNewTest}
          onExit={onExit}
          extraActions={extraActions}
        />
      )}
    </div>
  )
}

function LiveStat({ label, value, tone }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3">
      <div className={`text-xl font-bold tabular-nums ${tone === 'gold' ? 'text-gold' : tone === 'success' ? 'text-success' : 'text-ink'}`}>{value}</div>
      <div className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-muted">{label}</div>
    </div>
  )
}
