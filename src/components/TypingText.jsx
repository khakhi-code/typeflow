import { useLayoutEffect, useRef } from 'react'

const CORRECT_COLORS = {
  green: 'var(--success)',
  gold: 'var(--gold)',
  indigo: 'var(--indigo)',
  blue: '#6EA8FE',
}

export default function TypingText({
  text = '', typed = [], index = 0, settings = {}, idleHint = true,
}) {
  const scrollRef = useRef(null)
  const activeRef = useRef(null)
  const fontSize = settings.fontSize || 24
  const fontFamily = settings.fontFamily === 'sans' ? 'var(--font-sans)' : 'var(--font-mono)'
  const caret = settings.caretStyle || 'block'
  const correctColor = CORRECT_COLORS[settings.correctColor] || 'var(--success)'

  // Keep the caret visible by scrolling the passage container itself, and only
  // by the minimum amount needed. Measuring with getBoundingClientRect avoids
  // offsetTop being calculated against the page instead of this container.
  useLayoutEffect(() => {
    const container = scrollRef.current
    const active = activeRef.current
    if (!container || !active) return

    // A fresh test must always start at the very top of the passage.
    if (index === 0 || typed.length === 0) {
      if (container.scrollTop !== 0) container.scrollTop = 0
      return
    }

    const box = container.getBoundingClientRect()
    const caretBox = active.getBoundingClientRect()
    const padding = Math.min(64, Math.max(24, box.height * 0.16))

    let delta = 0
    if (caretBox.bottom > box.bottom - padding) delta = caretBox.bottom - (box.bottom - padding)
    else if (caretBox.top < box.top + padding) delta = caretBox.top - (box.top + padding)
    if (Math.abs(delta) < 1) return

    // Set scrollTop directly instead of relying on the browser's smooth-scroll
    // animation: an interrupted animation can leave the caret below the fold.
    // The adjustment is at most a line or two, so it still feels smooth.
    container.scrollTop = Math.max(0, container.scrollTop + delta)
  }, [index, text])

  const chars = Array.from(text)
  const idle = typed.length === 0

  return (
    <div
      ref={scrollRef}
      className="typing-scroll"
      style={{
        fontSize,
        fontFamily,
        '--typing-correct': correctColor,
        maxHeight: Math.max(300, fontSize * 10.5),
      }}
      aria-label="Text to type"
    >
      <div className="typing-text" aria-hidden="true">
        {chars.map((char, i) => {
          const t = typed[i]
          const isCurrent = i === index
          let cls = 'typing-char'
          if (t) cls += t.correct ? ' is-correct' : ' is-incorrect'
          else if (isCurrent) cls += ' is-current'
          else cls += ' is-pending'
          if (isCurrent) cls += ` caret-${caret}`
          const shown = char === '\n' ? '↵' : char === ' ' ? '\u00A0' : char === '\t' ? '⇥' : char
          return (
            <span key={i} ref={isCurrent ? activeRef : null} className={cls}>
              {shown}
            </span>
          )
        })}
      </div>
      {idle && idleHint && (
        <div className="mt-6 flex items-center gap-2 text-xs text-muted">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold" />
          Start typing — no need to click anywhere.
        </div>
      )}
    </div>
  )
}
