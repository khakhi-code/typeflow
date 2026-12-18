import { Award, Printer, Star, X } from 'lucide-react'

export default function LessonCertificate({
  open,
  onClose,
  recipientName = 'TYPEFLOW Learner',
  lesson,
  result,
  stars = 3,
}) {
  if (!open || !lesson || !result) return null

  const issuedDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-title"
    >
      <div className="card relative w-full max-w-2xl overflow-hidden border-2 border-gold/40 p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="icon-btn absolute right-4 top-4 print:hidden"
          aria-label="Close certificate"
        >
          <X size={18} />
        </button>

        <div className="rounded-xl border border-gold/30 bg-surface/60 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold">
            <Award size={30} />
          </div>

          <div className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            Certificate of Completion
          </div>
          <h2 id="certificate-title" className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Congratulations, {recipientName}!
          </h2>
          <p className="mt-2 text-sm text-muted">
            For successfully completing <strong className="text-ink">{lesson.tier} · Lesson {lesson.id}: {lesson.title}</strong> on TYPEFLOW.
          </p>

          <div className="mt-4 flex items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={20} className={i <= stars ? 'fill-gold text-gold' : 'text-muted/30'} />
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-line bg-card p-4">
            <div>
              <div className="text-xl font-extrabold text-gold tabular-nums">{result.wpm}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Net WPM</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-success tabular-nums">{result.accuracy}%</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Accuracy</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-ink tabular-nums">{result.rawWpm}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Raw WPM</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
            <span>Issued on {issuedDate}</span>
            <span className="font-semibold text-ink">TypeFlow Typing Academy</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={15} /> Print / Save PDF
          </button>
          <button type="button" onClick={onClose} className="btn btn-primary">
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
