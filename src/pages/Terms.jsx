import { useSEO } from '../hooks/useSEO'
import { siteConfig } from '../config/site'

export default function Terms() {
  useSEO({
    title: 'Terms of Service — TYPEFLOW',
    description: 'Draft Terms of Service for using TYPEFLOW typing tests, lessons, and optional accounts.',
    canonical: `${siteConfig.url}/terms`,
  })

  return (
    <article className="mx-auto w-full max-w-4xl card p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-muted">
      <header className="border-b border-line pb-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-gold">Draft Requiring Legal Review Before Launch</div>
        <h2 className="mt-2 text-2xl font-bold text-ink">Terms of Service</h2>
        <p className="mt-1 text-xs text-muted">Effective Date: December 19, 2026 · Operator: Haseeb Saleem (TypeFlow Typing Academy, Pakistan)</p>
      </header>

      <section>
        <h3 className="font-semibold text-ink">1. Acceptance of Terms &amp; 2. Eligibility</h3>
        <p className="mt-1">By accessing or using TYPEFLOW, you agree to these Terms of Service. You must be legally eligible to use online services in your jurisdiction.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">3. Guest Access &amp; 4. Optional Accounts</h3>
        <p className="mt-1">TYPEFLOW is accessible without an account. Creating an account is optional and provides cloud synchronization across devices.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">5. Account Security</h3>
        <p className="mt-1">If you register an account, you are responsible for maintaining the confidentiality of your password and account credentials.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">6. Acceptable Use &amp; 7. User-Submitted Custom Text</h3>
        <p className="mt-1">You agree not to misuse the platform, attempt unauthorized access, or submit unlawful or harmful content through custom text or contact forms.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">8. Typing Results &amp; Accuracy Limitations</h3>
        <p className="mt-1">WPM, raw WPM, accuracy, and consistency scores are estimates calculated by the application&apos;s formula (one word = 5 characters) for educational and practice purposes only.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">9. Intellectual Property &amp; 10. Third-Party Services</h3>
        <p className="mt-1">TYPEFLOW&apos;s interface, code, and original educational content belong to Haseeb Saleem / TypeFlow Typing Academy. Third-party services such as Supabase and YouTube are governed by their respective terms.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">11. Website Availability &amp; 12. Suspension and Termination</h3>
        <p className="mt-1">We strive to keep TYPEFLOW available but do not guarantee uninterrupted uptime. We may suspend or terminate accounts that violate these terms.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">13. Disclaimers &amp; 14. Limitation of Liability</h3>
        <p className="mt-1">TYPEFLOW is provided &ldquo;as is&rdquo; without warranties of any kind. To the extent permitted by law, Haseeb Saleem / TypeFlow Typing Academy is not liable for indirect or consequential damages arising from use of the service.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">15. Changes to Terms &amp; 16. Contact</h3>
        <p className="mt-1">We may update these terms from time to time. Questions may be directed to <a href="mailto:haseeb6050589@gmail.com" className="text-gold hover:underline">haseeb6050589@gmail.com</a>.</p>
      </section>
    </article>
  )
}
