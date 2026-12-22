import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  calculateAccuracy, calculateConsistency, calculateRawWpm, calculateWpm,
} from '../utils/typingCalculations'
import { playCountdownSound, playErrorSound, playFinishSound, playKeySound } from '../utils/sound'

function normalizeSegments(source, segments) {
  if (Array.isArray(segments) && segments.length) {
    return segments
      .filter((segment) => segment && Number.isFinite(segment.start) && typeof segment.source === 'string')
      .map((segment) => ({ start: segment.start, source: segment.source }))
      .sort((a, b) => a.start - b.start)
  }
  return source ? [{ start: 0, source }] : []
}

function freshState(text, source = '', segments = null) {
  return {
    status: 'idle',
    text: typeof text === 'string' ? text : '',
    source: typeof source === 'string' ? source : '',
    segments: normalizeSegments(source, segments),
    typed: [],
    index: 0,
    startTime: 0,
    elapsedMs: 0,
    lastSampleSec: 0,
    wpmHistory: [],
    result: null,
  }
}

/**
 * Headless typing engine. Listens on `window` so typing works immediately
 * without clicking an input. All mutable data lives in a ref to avoid stale
 * closures; React state is a mirror used only for rendering.
 */
export function useTypingEngine({
  text = '',
  source = '',
  segments = null,
  mode = 'time',
  timeLimit = 30,
  getMoreText,
  onFinish,
  active = true,
  soundEnabled = false,
  keySounds = true,
  countdownSounds = true,
  restartShortcut = 'tabEnter',
  resetKey = 0,
} = {}) {
  const [state, setState] = useState(() => freshState(text, source, segments))
  const ref = useRef(state)
  const initialRef = useRef({ text, source, segments })
  const tabHeld = useRef(false)
  const finished = useRef(false)
  const onFinishRef = useRef(onFinish)
  const getMoreRef = useRef(getMoreText)
  const optionsRef = useRef({ mode, timeLimit, soundEnabled, keySounds, countdownSounds, restartShortcut })

  initialRef.current = { text, source, segments }
  onFinishRef.current = onFinish
  getMoreRef.current = getMoreText
  optionsRef.current = { mode, timeLimit, soundEnabled, keySounds, countdownSounds, restartShortcut }

  const commit = useCallback((patch) => {
    const prev = ref.current
    const update = typeof patch === 'function' ? patch(prev) : patch
    const next = { ...prev, ...update }
    ref.current = next
    setState(next)
    return next
  }, [])

  const reset = useCallback((newText) => {
    const initial = initialRef.current
    const fallback = typeof initial.text === 'string' ? initial.text : ''
    const next = freshState(typeof newText === 'string' ? newText : fallback, initial.source, initial.segments)
    finished.current = false
    tabHeld.current = false
    ref.current = next
    setState(next)
  }, [])

  const pause = useCallback(() => {
    const s = ref.current
    if (s.status !== 'running') return
    const elapsedMs = s.startTime ? Math.max(0, Date.now() - s.startTime) : s.elapsedMs
    commit({ status: 'paused', elapsedMs })
  }, [commit])

  const resume = useCallback(() => {
    const s = ref.current
    if (s.status !== 'paused') return
    // Shift the start time forward by the paused duration so the countdown,
    // WPM history and final result continue as if the pause never happened.
    commit({ status: 'running', startTime: Date.now() - (s.elapsedMs || 0) })
  }, [commit])

  // Re-initialise when the configured text or explicit reset key changes.
  useEffect(() => {
    reset(text)
  }, [text, resetKey, reset])

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    const s = ref.current
    const elapsedMs = s.status === 'paused'
      ? s.elapsedMs
      : s.startTime ? Date.now() - s.startTime : s.elapsedMs
    const correct = s.typed.filter((t) => t.correct).length
    const total = s.typed.length
    const result = {
      wpm: calculateWpm(correct, elapsedMs),
      rawWpm: calculateRawWpm(total, elapsedMs),
      accuracy: calculateAccuracy(correct, total),
      correctChars: correct,
      incorrectChars: total - correct,
      totalChars: total,
      elapsedMs,
      durationSec: Math.max(0.1, Math.round(elapsedMs / 1000)),
      consistency: calculateConsistency(s.wpmHistory),
      wpmHistory: [...s.wpmHistory, { t: Math.round(elapsedMs / 1000), wpm: calculateWpm(correct, elapsedMs), raw: calculateRawWpm(total, elapsedMs), acc: calculateAccuracy(correct, total) }],
      typed: [...s.typed],
      text: typeof s.text === 'string' ? s.text : '',
      mode: optionsRef.current.mode,
    }
    commit({ status: 'finished', elapsedMs, result })
    if (optionsRef.current.soundEnabled) playFinishSound()
    onFinishRef.current?.(result)
  }, [commit])

  // Timer + per-second history sampling.
  useEffect(() => {
    if (state.status !== 'running') return undefined
    const id = setInterval(() => {
      const s = ref.current
      if (s.status !== 'running') return
      const elapsedMs = Date.now() - s.startTime
      const sec = Math.floor(elapsedMs / 1000)

      let wpmHistory = s.wpmHistory
      let lastSampleSec = s.lastSampleSec
      if (sec > lastSampleSec) {
        const correct = s.typed.filter((t) => t.correct).length
        const total = s.typed.length
        wpmHistory = [...wpmHistory, {
          t: sec,
          wpm: calculateWpm(correct, elapsedMs),
          raw: calculateRawWpm(total, elapsedMs),
          acc: calculateAccuracy(correct, total),
        }]
        lastSampleSec = sec
        if (optionsRef.current.soundEnabled && optionsRef.current.countdownSounds) {
          const left = optionsRef.current.timeLimit - sec
          if (left > 0 && left <= 3) playCountdownSound(left === 1)
        }
      }

      if (optionsRef.current.mode === 'time' && elapsedMs >= optionsRef.current.timeLimit * 1000) {
        commit({ elapsedMs, wpmHistory, lastSampleSec })
        finish()
        return
      }
      commit({ elapsedMs, wpmHistory, lastSampleSec })
    }, 50)
    return () => clearInterval(id)
  }, [state.status, commit, finish])

  // Keyboard input.
  useEffect(() => {
    if (!active) return undefined

    const handleKeyDown = (event) => {
      // Never steal keystrokes from the setup textarea, settings inputs, etc.
      const target = event.target
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return

      const s = ref.current
      const opts = optionsRef.current

      if (event.key === 'Tab') {
        // Keep focus off the toolbar buttons while a test is being typed.
        event.preventDefault()
        tabHeld.current = true
        return
      }
      if (event.key === 'Enter' && tabHeld.current && opts.restartShortcut !== 'escape') {
        event.preventDefault()
        tabHeld.current = false
        reset()
        return
      }
      if (event.key === 'Escape') {
        // Escape resets an active test; on results it is a no-op reset too.
        event.preventDefault()
        tabHeld.current = false
        reset()
        return
      }
      if (s.status === 'finished') {
        tabHeld.current = false
        return
      }
      if (s.status === 'paused') {
        tabHeld.current = false
        if (event.key.length === 1 || event.key === 'Backspace') {
          event.preventDefault()
          if (document.activeElement instanceof HTMLElement && document.activeElement.tagName === 'BUTTON') {
            document.activeElement.blur()
          }
        }
        return
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return

      if (event.key === 'Backspace') {
        event.preventDefault()
        if (document.activeElement instanceof HTMLElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur()
        }
        if (s.index === 0) return
        commit((prev) => ({
          ...prev,
          typed: prev.typed.slice(0, -1),
          index: Math.max(0, prev.index - 1),
        }))
        return
      }

      let char = event.key
      if (char === 'Enter') char = '\n'
      if (char.length !== 1) return
      event.preventDefault()
      if (document.activeElement instanceof HTMLElement && document.activeElement.tagName === 'BUTTON') {
        document.activeElement.blur()
      }

      let text = typeof s.text === 'string' ? s.text : ''
      let segments = Array.isArray(s.segments) ? s.segments : []
      // Timed and unlimited tests keep generating content so the runner never
      // runs out of text. Generators may return a plain string or a segment
      // object such as { text, source } (used to chain quotes and their authors).
      if ((opts.mode === 'time' || opts.mode === 'unlimited') && s.index >= text.length - 12 && getMoreRef.current) {
        const more = getMoreRef.current()
        let moreText = ''
        let moreSource = ''
        if (typeof more === 'string') {
          moreText = more
        } else if (more && typeof more === 'object') {
          moreText = typeof more.text === 'string' ? more.text : ''
          moreSource = typeof more.source === 'string' ? more.source : ''
        }
        if (moreText) {
          const start = text.length + 1
          text = `${text} ${moreText}`
          if (moreSource) segments = [...segments, { start, source: moreSource }]
        }
      }

      const expected = text[s.index]
      const correct = char === expected
      const typed = [...s.typed, { char, correct }]
      const index = s.index + 1

      if (opts.soundEnabled && opts.keySounds) playKeySound(correct)
      if (opts.soundEnabled && !correct) playErrorSound()

      const patch = { text, typed, index, segments }
      if (s.status === 'idle') {
        patch.status = 'running'
        patch.startTime = Date.now()
        patch.elapsedMs = 0
      }
      commit(patch)

      // Completion rules.
      if (opts.mode === 'time') {
        // Without a generator (e.g. custom text) the end of the text ends the test.
        if (index >= text.length && !getMoreRef.current) {
          finish()
          return
        }
        const elapsed = patch.startTime ? Date.now() - patch.startTime : ref.current.elapsedMs
        if (elapsed >= opts.timeLimit * 1000) finish()
      } else if (opts.mode === 'unlimited') {
        // No countdown: the user decides when to stop. Custom text without a
        // generator still ends naturally at the last character.
        if (index >= text.length && !getMoreRef.current) finish()
      } else if (index >= text.length) {
        finish()
      }
    }

    const handleKeyUp = (event) => {
      if (event.key === 'Tab') tabHeld.current = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [active, commit, finish, reset])

  const derived = useMemo(() => {
    const s = state
    const currentText = typeof s.text === 'string' ? s.text : ''
    const correct = s.typed.filter((t) => t.correct).length
    const total = s.typed.length
    const elapsedMs = s.status === 'running' ? Math.max(1, s.elapsedMs) : s.elapsedMs
    const timeLeft = mode === 'time' ? Math.max(0, timeLimit - Math.floor(elapsedMs / 1000)) : 0
    const progress = mode === 'time' && timeLimit > 0
      ? Math.min(100, Math.round((elapsedMs / (timeLimit * 1000)) * 100))
      : currentText.length ? Math.min(100, Math.round((s.index / currentText.length) * 100)) : 0

    const segments = Array.isArray(s.segments) ? s.segments : []
    let currentSource = typeof s.source === 'string' ? s.source : ''
    if (segments.length) {
      currentSource = segments[0].source
      for (const segment of segments) {
        if (segment.start <= s.index) currentSource = segment.source
        else break
      }
    }

    return {
      wpm: s.status === 'idle' ? 0 : calculateWpm(correct, elapsedMs),
      rawWpm: s.status === 'idle' ? 0 : calculateRawWpm(total, elapsedMs),
      accuracy: calculateAccuracy(correct, total),
      correctChars: correct,
      incorrectChars: total - correct,
      totalTyped: total,
      timeLeft,
      progress,
      status: s.status,
      result: s.result,
      index: s.index,
      typed: s.typed,
      text: currentText,
      source: currentSource,
      wpmHistory: s.wpmHistory,
      elapsedMs,
    }
  }, [state, mode, timeLimit])

  return { ...derived, reset, finish, pause, resume }
}
