import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2, Keyboard } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { siteConfig } from '../config/site'

const FAQS = [
  {
    q: 'Should I focus on speed or accuracy first?',
    a: 'Always focus on accuracy first. Building clean muscle memory at a comfortable pace prevents ingrained typos. Speed follows naturally once your fingers reliably hit the right keys.',
  },
  {
    q: 'How long does it take to learn touch typing?',
    a: 'Most beginners learn the home row and basic key positions within one to two weeks of 15-minute daily practice. Reaching comfortable, automatic speed usually takes several weeks of consistent habit.',
  },
  {
    q: 'Is it okay to use Backspace during practice?',
    a: 'Yes. Correcting mistakes helps reinforce the right finger movement, though noticing why a mistake happened (rushing, wrong finger, or looking down) is even more helpful.',
  },
  {
    q: 'How often should I practice?',
    a: 'Short daily sessions of 10 to 20 minutes are much more effective than one long session once a week, because muscle memory consolidates between sessions.',
  },
]

export default function HowToImproveTypingSpeed() {
  useSEO({
    title: 'How to Improve Typing Speed — Practical Guide | TYPEFLOW',
    description: 'Learn how to type faster and more accurately with touch typing, proper finger placement, daily practice habits, and mistake-reduction strategies.',
    canonical: `${siteConfig.url}/how-to-improve-typing-speed`,
  })

  return (
    <article className="mx-auto w-full max-w-4xl space-y-6">
      <header className="card p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
          Educational Guide
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          How to Improve Your Typing Speed
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Typing faster is not about forcing your hands to move frantically. It is about reducing hesitation, using all ten fingers consistently, and building reliable muscle memory.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/typing-test" className="btn btn-primary btn-sm"><Keyboard size={15} /> Test Your Current Speed</Link>
          <Link to="/lessons" className="btn btn-secondary btn-sm"><BookOpen size={15} /> Start Structured Lessons</Link>
        </div>
      </header>

      <section className="card p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-muted">
        <div>
          <h3 className="text-base font-bold text-ink">1. Why Typing Speed Matters</h3>
          <p className="mt-2">
            Whether you write emails, study notes, essays, or code, typing is how your thoughts reach the screen. When typing becomes automatic, you spend less mental energy searching for keys and more focus on what you are actually trying to say.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">2. How Typing Speed Is Measured</h3>
          <p className="mt-2">
            Typing speed is measured in Words Per Minute (WPM), where one word equals five characters. Measuring both speed and accuracy together gives you a realistic picture of your progress. You can explore the math on our <Link to="/wpm-calculator" className="text-gold hover:underline">WPM Calculator</Link>.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">3. Learn Touch Typing</h3>
          <p className="mt-2">
            &ldquo;Hunt-and-peck&rdquo; typing with two or four fingers hits a natural ceiling because your eyes have to jump between the keyboard and the screen. Touch typing assigns each key to a specific finger from the home row (<strong>ASDF</strong> and <strong>JKL;</strong>), letting you type smoothly without looking down. Read our <Link to="/touch-typing-guide" className="text-gold hover:underline">Touch Typing Guide</Link> for the full key map.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">4. Prioritize Accuracy Before Speed</h3>
          <p className="mt-2">
            Every typo costs time twice: once when you make it, and again when you press Backspace to fix it. Aim for 95% or higher accuracy during practice. When your accuracy is steady, speed increases naturally without extra effort.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">5. Correct Finger Placement &amp; Avoiding Keyboard Watching</h3>
          <p className="mt-2">
            Use the raised bumps on the <strong>F</strong> and <strong>J</strong> keys to center your index fingers by feel. When you make a mistake, resist glancing down at your hands—use the on-screen keyboard guide in <Link to="/lessons" className="text-gold hover:underline">TYPEFLOW Lessons</Link> instead so your eyes stay forward.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">6. Common Beginner Mistakes</h3>
          <ul className="mt-2 space-y-1.5">
            <li className="flex items-start gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-gold" /> Rushing through passages and ignoring repeated errors on the same letter.</li>
            <li className="flex items-start gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-gold" /> Using the wrong finger for Shift, punctuation, or outer keys like P and Q.</li>
            <li className="flex items-start gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-gold" /> Practicing for an hour once a week instead of 15 focused minutes every day.</li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">7. Build a Simple Daily Practice Routine</h3>
          <p className="mt-2">
            A balanced 15-minute routine works well for most learners:
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            <li><strong>5 minutes:</strong> Warm up with a structured lesson or common-words drill in <Link to="/practice" className="text-gold hover:underline">Practice</Link>.</li>
            <li><strong>5 minutes:</strong> Target a weak area such as punctuation, capitalization, or <Link to="/numbers" className="text-gold hover:underline">Numbers Practice</Link>.</li>
            <li><strong>5 minutes:</strong> Take two or three timed <Link to="/typing-test" className="text-gold hover:underline">Typing Tests</Link> and review your mistake summary.</li>
          </ol>
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">8. Track Your Improvement</h3>
          <p className="mt-2">
            Watch your rolling average WPM and accuracy over weeks rather than stressing over a single test. Your <Link to="/statistics" className="text-gold hover:underline">Statistics</Link> page shows trends across all saved sessions.
          </p>
        </div>
      </section>

      <section className="card p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-ink">Frequently Asked Questions</h3>
        <div className="divide-y divide-line">
          {FAQS.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <h4 className="text-sm font-semibold text-ink">{item.q}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-ink">Ready to put these tips into practice?</h3>
          <p className="mt-1 text-sm text-muted">Start a 30-second test or follow Lesson 1 right now.</p>
        </div>
        <Link to="/typing-test" className="btn btn-primary shrink-0">
          Start Typing Test <ArrowRight size={15} />
        </Link>
      </section>
    </article>
  )
}
