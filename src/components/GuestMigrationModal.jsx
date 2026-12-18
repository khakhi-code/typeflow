import { useState } from 'react'
import { AlertTriangle, CloudUpload, Loader2, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../store/useStore'
import { useToast } from '../store/useToast'
import {
  clearGuestBackup,
  mergeGuestIntoCloudState,
  pushStateToSupabase,
} from '../utils/guestMigration'

export default function GuestMigrationModal() {
  const { user } = useAuth()
  const pending = useStore((s) => s.pendingGuestMigration)
  const setPending = useStore((s) => s.setPendingGuestMigration)
  const hydrate = useStore((s) => s.hydrate)
  const pushToast = useToast((s) => s.push)
  const [migrating, setMigrating] = useState(false)
  const [error, setError] = useState('')

  if (!user || !pending) return null

  const { guestData, cloudHasData } = pending
  const sessionCount = guestData.sessions?.length || 0
  const lessonCount = Object.keys(guestData.lessonProgress || {}).length
  const achievementCount = guestData.achievements?.length || 0
  const textCount = guestData.customTexts?.length || 0

  const handleMerge = async () => {
    setError('')
    setMigrating(true)
    const currentCloud = useStore.getState()
    const merged = mergeGuestIntoCloudState(
      {
        sessions: currentCloud.sessions,
        lessonProgress: currentCloud.lessonProgress,
        achievements: currentCloud.achievements,
        customTexts: currentCloud.customTexts,
        settings: cloudHasData ? currentCloud.settings : (guestData.settings || currentCloud.settings),
      },
      guestData
    )

    const result = await pushStateToSupabase(user.id, merged)
    setMigrating(false)

    if (!result.ok) {
      setError(result.error || 'Could not transfer guest progress to your account. Your local backup is preserved — please try again.')
      return
    }

    hydrate(merged)
    clearGuestBackup()
    setPending(null)
    pushToast({
      title: 'Progress transferred!',
      description: 'Your guest typing history, lessons, and achievements are now synced to your account.',
    })
  }

  const handleSkip = () => {
    clearGuestBackup()
    setPending(null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-migration-title"
    >
      <div className="card relative w-full max-w-lg p-6 sm:p-7">
        <button
          type="button"
          onClick={handleSkip}
          className="icon-btn absolute right-4 top-4"
          aria-label="Dismiss migration"
          disabled={migrating}
        >
          <X size={18} />
        </button>

        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
          <CloudUpload size={22} />
        </div>

        <h2 id="guest-migration-title" className="text-xl font-bold text-ink">
          {cloudHasData ? 'Merge Guest Progress With Your Account?' : 'Transfer Your Guest Progress!'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {cloudHasData
            ? 'We found typing progress saved as a guest on this device. Would you like to safely merge it into your account without overwriting your existing cloud records?'
            : 'We found your guest typing progress on this device. Transfer it to your new TYPEFLOW account so it stays backed up across devices.'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-line bg-surface p-3 text-center">
            <div className="text-lg font-bold text-gold">{sessionCount}</div>
            <div className="text-[11px] text-muted">Tests</div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-3 text-center">
            <div className="text-lg font-bold text-ink">{lessonCount}</div>
            <div className="text-[11px] text-muted">Lessons</div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-3 text-center">
            <div className="text-lg font-bold text-ink">{achievementCount}</div>
            <div className="text-[11px] text-muted">Badges</div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-3 text-center">
            <div className="text-lg font-bold text-ink">{textCount}</div>
            <div className="text-[11px] text-muted">Custom texts</div>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={handleSkip} disabled={migrating} className="btn btn-ghost">
            {cloudHasData ? 'Keep Cloud Data Only' : 'Start Fresh'}
          </button>
          <button type="button" onClick={handleMerge} disabled={migrating} className="btn btn-primary">
            {migrating ? <><Loader2 size={15} className="animate-spin" /> Transferring…</> : (cloudHasData ? 'Merge Progress' : 'Transfer Progress')}
          </button>
        </div>
      </div>
    </div>
  )
}
