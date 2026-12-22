import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import YouTubeEmbed from '../components/YouTubeEmbed'
import { TUTORIAL_VIDEOS } from '../data/videos'
import { siteConfig } from '../config/site'

const FINGER_MAP = [
  { finger: 'Left Pinky', keys: 'Q, A, Z, 1, Tab, Caps, Left Shift' },
  { finger: 'Left Ring', keys: 'W, S, X, 2' },
  { finger: 'Left Middle', keys: 'E, D, C, 3' },
  { finger: 'Left Index', keys: 'R, T, F, G, V, B, 4, 5' },
  { finger: 'Right Index', keys: 'Y, U, H, J, N, M, 6, 7' },
  { finger: 'Right Middle', keys: 'I, K, ,, 8' },
  { finger: 'Right Ring', keys: 'O, L, ., 9' },
  { finger: 'Right Pinky', keys: 'P, ;, /, \', [, ], 0, -, =, Enter, Backspace, Right Shift' },
  { finger: 'Thumbs', keys: 'Spacebar' },
]

export default function TouchTypingGuide() {
  useSEO({
    title: 'Complete Touch Typing Guide for Beginners | TYPEFLOW',
    description: 'Master touch typing from scratch: home row positioning, finger-to-key mapping, posture, spacebar usage, and a beginner practice schedule.',
    canonical: `${siteConfig.url}/touch-typing-guide`,
  })

  return (
    <article className="mx-auto w-full max-w-4xl space-y-6">
      <header className="card p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo/25 bg-indigo/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo">
          Beginner Tutorial
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          The Complete Touch Typing Guide
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Touch typing means typing without looking at the keyboard by using muscle memory. Every finger has a home position and a dedicated set of keys.
        </p>
      </header>

      <section className="card p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-muted">
        <div>
          <h3 className="text-base font-bold text-ink">1. Home Row Positioning</h3>
          <p className="mt-2">
            Place your left hand fingers on <strong>A, S, D, F</strong> and your right hand fingers on <strong>J, K, L, ;</strong>. Feel for the small raised bumps on <strong>F</strong> and <strong>J</strong>—those tactile markers let you find the home row without looking down. Rest your thumbs lightly above the spacebar.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">2. Finger-to-Key Mapping</h3>
          <p className="mt-2 mb-4">
            Each finger reaches up to the top row or down to the bottom row in a slight diagonal column, then returns to the home row:
          </p>
          <div className="overflow-hidden rounded-xl border border-line">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Finger</th>
                  <th className="px-4 py-2.5 font-semibold">Assigned Keys</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {FINGER_MAP.map((row) => (
                  <tr key={row.finger}>
                    <td className="px-4 py-2.5 font-semibold text-ink">{row.finger}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-muted">{row.keys}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">3. Upper Row, Lower Row &amp; Shift Key</h3>
          <p className="mt-2">
            When reaching up (e.g., <strong>E</strong> with left middle) or down (e.g., <strong>C</strong> with left middle), move only the reaching finger while keeping the rest of your hand relaxed near the home row. For capital letters, hold <strong>Shift</strong> with the pinky of the <em>opposite</em> hand from the letter you are typing.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">4. Correct Sitting Posture</h3>
          <p className="mt-2">
            Sit upright with your feet flat on the floor, elbows bent near 90 degrees, and wrists neutral rather than bent sharply upward or pressed hard against the desk edge. Position your screen at or slightly below eye level.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">5. Beginner 2-Week Learning Schedule</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Days 1–3:</strong> Home row keys (Lessons 1–5) — focus purely on finger accuracy.</li>
            <li><strong>Days 4–7:</strong> Top and bottom rows (Lessons 6–9) — keep eyes on the screen.</li>
            <li><strong>Days 8–10:</strong> Capital letters, Shift, and punctuation (Lessons 10–14).</li>
            <li><strong>Days 11–14:</strong> Full sentences, paragraphs, and timed tests to build rhythm.</li>
          </ul>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <YouTubeEmbed {...TUTORIAL_VIDEOS.homeRow} />
        <YouTubeEmbed {...TUTORIAL_VIDEOS.posture} />
      </div>

      <section className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-ink">Start Lesson 1 Now</h3>
          <p className="mt-1 text-sm text-muted">Practice with an interactive on-screen finger-guide keyboard.</p>
        </div>
        <Link to="/lessons/1" className="btn btn-primary shrink-0">
          <GraduationCap size={16} /> Go to Lesson 1 <ArrowRight size={15} />
        </Link>
      </section>
    </article>
  )
}
