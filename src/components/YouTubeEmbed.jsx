import { Youtube } from 'lucide-react'

/**
 * Responsive, privacy-enhanced YouTube embed (lazy-loaded, no autoplay).
 * When `videoId` is not yet configured, renders a clearly marked placeholder
 * so no unverified or invented video URLs are ever shown.
 */
export default function YouTubeEmbed({ videoId, title, description, recommendedSearch }) {
  return (
    <div className="card overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-start gap-2.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-danger/15 text-danger">
          <Youtube size={17} />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
        </div>
      </div>

      {videoId ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-bg">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
            title={title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface px-4 py-8 text-center">
          <Youtube size={28} className="text-muted/60" />
          <p className="mt-2 text-xs font-semibold text-ink">Video Tutorial Placeholder (Pending Verified Video ID)</p>
          <p className="mt-1 max-w-md text-[11px] leading-relaxed text-muted">
            To embed a verified tutorial here, add a real YouTube video ID in <code className="text-gold">src/data/videos.js</code>.
            {recommendedSearch && (
              <> Suggested search: <span className="italic text-ink">&ldquo;{recommendedSearch}&rdquo;</span>.</>
            )}
          </p>
        </div>
      )}
    </div>
  )
}
