import { Link } from 'react-router-dom'
import { BookOpen, Keyboard, ShieldCheck, Sparkles } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { siteConfig } from '../config/site'

export default function About() {
  useSEO({
    title: 'About Us — TYPEFLOW',
    description: 'Learn what TYPEFLOW is, why it was built, and how our free typing platform helps learners practice speed, accuracy, and touch typing.',
    canonical: `${siteConfig.url}/about`,
  })

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <section className="card p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-ink">About TYPEFLOW</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          TYPEFLOW is a free, distraction-free online typing platform built to help students, professionals, and everyday computer users improve their typing speed, accuracy, and comfort.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Anyone can visit TYPEFLOW and start typing immediately without creating an account. For learners who want to save history across devices, optional cloud accounts are available.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <Keyboard size={20} className="text-gold" />
          <h3 className="mt-3 text-sm font-semibold text-ink">Accurate Measurement</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Standardized WPM, raw WPM, accuracy, and consistency metrics calculated transparently in your browser.
          </p>
        </div>
        <div className="card p-5">
          <BookOpen size={20} className="text-indigo" />
          <h3 className="mt-3 text-sm font-semibold text-ink">Structured Learning</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Step-by-step touch typing lessons, targeted drills, numbers training, and custom text practice.
          </p>
        </div>
        <div className="card p-5">
          <ShieldCheck size={20} className="text-success" />
          <h3 className="mt-3 text-sm font-semibold text-ink">Local-First Privacy</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Guest sessions stay in your browser. Cloud sync is strictly opt-in via account registration.
          </p>
        </div>
      </section>

      <section className="card p-6 sm:p-8 space-y-3 text-sm text-muted">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <Sparkles size={17} className="text-gold" /> Publisher &amp; Ownership Details
        </div>
        <p>
          TYPEFLOW is operated by <strong>TypeFlow Typing Academy</strong>.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-xs">
          <li><strong>Founder / Operator:</strong> Haseeb Saleem</li>
          <li><strong>Organization:</strong> TypeFlow Typing Academy</li>
          <li><strong>Location:</strong> Pakistan</li>
          <li><strong>Contact Email:</strong> <a href="mailto:haseeb6050589@gmail.com" className="text-gold hover:underline">haseeb6050589@gmail.com</a></li>
        </ul>
        <div className="pt-2">
          <Link to="/contact" className="btn btn-secondary btn-sm">Contact Us</Link>
        </div>
      </section>
    </div>
  )
}
