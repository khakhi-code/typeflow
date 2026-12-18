import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GripVertical, X, Zap } from 'lucide-react'
import { useStore } from '../store/useStore'
import { bestWpm } from '../utils/stats'
import { safeGetItem, safeSetItem } from '../utils/guestMigration'

const POS_KEY = 'typeflow:wpm-widget-pos'

export default function FloatingWpmWidget() {
  const liveWpm = useStore((s) => s.liveWpm)
  const sessions = useStore((s) => s.sessions)
  const navigate = useNavigate()

  const [hidden, setHidden] = useState(false)
  const [pos, setPos] = useState(() => {
    const saved = safeGetItem(POS_KEY)
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // ignore
      }
    }
    return { x: 20, y: 20 } // bottom-right offset
  })

  const dragging = useRef(false)
  const moved = useRef(false)
  const start = useRef({ x: 0, y: 0, origX: 0, origY: 0 })

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return
      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved.current = true
      const nextX = Math.max(8, Math.min(window.innerWidth - 116, start.current.origX - dx))
      const nextY = Math.max(8, Math.min(window.innerHeight - 54, start.current.origY - dy))
      setPos({ x: nextX, y: nextY })
    }
    const onUp = () => {
      if (!dragging.current) return
      dragging.current = false
      setPos((current) => {
        safeSetItem(POS_KEY, JSON.stringify(current))
        return current
      })
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  const onPointerDown = (e) => {
    if (e.target.closest('button[data-close]')) return
    dragging.current = true
    moved.current = false
    start.current = { x: e.clientX, y: e.clientY, origX: pos.x, origY: pos.y }
  }

  const latestWpm = sessions[0]?.wpm ?? bestWpm(sessions)
  const displayedWpm = liveWpm !== null ? liveWpm : latestWpm
  const isLive = liveWpm !== null

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        style={{ right: 16, bottom: 16 }}
        className="fixed z-40 flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-surface/95 text-gold shadow-lg backdrop-blur hover:bg-gold/15"
        title="Show mini WPM meter"
        aria-label="Show mini WPM meter"
      >
        <Zap size={15} />
      </button>
    )
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onClick={() => { if (!moved.current && !isLive) navigate('/typing-test') }}
      style={{ right: pos.x, bottom: pos.y, touchAction: 'none' }}
      className="fixed z-40 flex cursor-grab select-none items-center gap-1.5 rounded-full border border-gold/40 bg-surface/95 px-2.5 py-1.5 shadow-lg backdrop-blur active:cursor-grabbing"
      title={isLive ? 'Live WPM (drag to move)' : 'Latest WPM (drag to move, click to test)'}
      aria-label={`Mini WPM indicator: ${displayedWpm} WPM`}
    >
      <GripVertical size={12} className="text-muted/70" />
      <Zap size={13} className={isLive ? 'animate-pulse text-gold' : 'text-gold'} />
      <span className="font-mono text-xs font-extrabold tabular-nums text-ink">{displayedWpm}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">WPM</span>
      <button
        type="button"
        data-close="true"
        onClick={(e) => { e.stopPropagation(); setHidden(true) }}
        className="ml-0.5 rounded-full p-0.5 text-muted hover:text-ink"
        aria-label="Hide mini WPM meter"
      >
        <X size={11} />
      </button>
    </div>
  )
}
