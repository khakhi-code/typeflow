import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Cloud, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../store/useStore'
import { getInviteState, saveInviteState } from '../utils/guestMigration'

/**
 * Non-intrusive registration invitation shown to guests after completing their
 * first typing test (and infrequently at milestone counts if dismissed).
 */
export default function GuestInviteModal() {
  const { isAuthenticated, loading } = useAuth()
  const sessionCount = useStore((s) => s.sessions.length)
  const navigate = useNavigate()
  const prevCount = useRef(sessionCount)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (loading || isAuthenticated) {
      prevCount.current = sessionCount
      setOpen(false)
      return
    }

    // Only trigger when a new typing session was just completed.
    if (sessionCount > prevCount.current) {
      const invite = getInviteState()
      const shouldShowFirst = sessionCount === 1 && invite.dismissedCount === 0
      const shouldShowMilestone =
        invite.dismissedCount > 0 &&
        invite.dismissedCount < 3 &&
        sessionCount - (invite.lastPromptAtSessions || 0) >= 6

      if (shouldShowFirst || shouldShowMilestone) {
        // Small delay so the user sees their results first.
        const t = setTimeout(() => setOpen(true), 600)
        prevCount.current = sessionCount
        return () => clearTimeout(t)
      }
    }
    prevCount.current = sessionCount
  }, [sessionCount, isAuthenticated, loading])

  const dismiss = () => {
    const invite = getInviteState()
    saveInviteState({
      dismissedCount: (invite.dismissedCount || 0) + 1,
      lastPromptAtSessions: sessionCount,
    })
    setOpen(false)
  }

  const handleSignUp = () => {
    dismiss()
    navigate('/signup')
  }

  return (
    <AnimatePresence>
      {open && !isAuthenticated && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-invite-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="card relative w-full max-w-md p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={dismiss}
              className="icon-btn absolute right-4 top-4"
              aria-label="Close invitation"
            >
              <X size={18} />
            </button>

            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
              <Cloud size={22} />
            </div>

            <h2 id="guest-invite-title" className="text-xl font-bold text-ink">
              Save Your Typing Progress!
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Create a free TYPEFLOW account to save your typing history, track your improvements, unlock achievements, and synchronize your progress across devices.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-muted">
              <Sparkles size={14} className="shrink-0 text-gold" />
              <span>Your existing guest sessions will be transferred automatically when you sign up.</span>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button type="button" onClick={dismiss} className="btn btn-ghost">
                Maybe Later
              </button>
              <button type="button" onClick={handleSignUp} className="btn btn-primary">
                Create Free Account
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
