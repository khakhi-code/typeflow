import { useSEO } from '../hooks/useSEO'
import { siteConfig } from '../config/site'

export default function PrivacyPolicy() {
  useSEO({
    title: 'Privacy Policy — TYPEFLOW',
    description: 'Privacy Policy for TYPEFLOW detailing guest local storage, optional account data in Supabase, YouTube embeds, and user rights.',
    canonical: `${siteConfig.url}/privacy-policy`,
  })

  return (
    <article className="mx-auto w-full max-w-4xl card p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-muted">
      <header className="border-b border-line pb-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-gold">Draft for Pre-Launch Review</div>
        <h2 className="mt-2 text-2xl font-bold text-ink">Privacy Policy</h2>
        <p className="mt-1 text-xs text-muted">Effective Date: December 19, 2026 · Operator: Haseeb Saleem (TypeFlow Typing Academy, Pakistan)</p>
      </header>

      <section>
        <h3 className="font-semibold text-ink">1. Introduction</h3>
        <p className="mt-1">This Privacy Policy explains how TYPEFLOW collects, stores, and uses information when you visit or use our website.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">2. Information We Collect</h3>
        <p className="mt-1">We collect only the information needed to provide typing tests, progress tracking, and optional cloud synchronization.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">3. Account Information &amp; 4. Email Authentication</h3>
        <p className="mt-1">If you choose to create an optional account, we collect your email address, full name (if provided), and authentication credentials via Supabase Auth to verify your email and sign you in.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">5. Guest Users &amp; Local Browser Storage</h3>
        <p className="mt-1">You can use TYPEFLOW without registering. For guests, typing sessions, lesson progress, achievements, custom texts, and settings are stored locally in your browser&apos;s <code>localStorage</code> and are not sent to Supabase.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">6. Typing Sessions &amp; 7. Supabase Database Storage</h3>
        <p className="mt-1">When you are signed in, your typing sessions, statistics, lesson progress, achievements, custom texts, and settings are stored in Supabase under Row Level Security policies so only your authenticated account can access them.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">8. Cookies &amp; Similar Technologies</h3>
        <p className="mt-1">TYPEFLOW uses browser storage (<code>localStorage</code>) for guest progress, theme preferences, and authentication session persistence.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">9. Google Analytics</h3>
        <p className="mt-1">Analytics tracking is only active if a Google Analytics 4 Measurement ID is configured by the site owner and consented to where required. When enabled, TYPEFLOW does not intentionally send keystroke content or personally identifiable text to Analytics.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">10. Advertising &amp; Google AdSense</h3>
        <p className="mt-1">Advertising scripts are not loaded unless Google AdSense is configured and enabled by the site owner after approval. If enabled in the future, Google and its partners may use cookies to serve ads subject to your consent preferences.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">11. Third-Party Services &amp; 12. YouTube Embedded Videos</h3>
        <p className="mt-1">TYPEFLOW uses Supabase for optional authentication and cloud storage. When verified YouTube videos are embedded in lessons or guides, loading or playing a video may involve third-party data processing by YouTube/Google.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">13. Data Retention &amp; 14. Account and Data Deletion</h3>
        <p className="mt-1">Local guest data remains in your browser until you clear it in Settings or browser storage. Registered users may request deletion of their account and cloud records by contacting us.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">15. Data Security</h3>
        <p className="mt-1">We use HTTPS and Supabase Row Level Security to protect stored account data, though no online system can guarantee absolute security.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">16. Children&apos;s Privacy</h3>
        <p className="mt-1">Account registration is not directed to children under the age required by applicable law without parental consent.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">17. User Rights &amp; 18. Changes to This Policy</h3>
        <p className="mt-1">You may access, update, export, or request deletion of your data. We may update this policy as TYPEFLOW evolves and will update the effective date above.</p>
      </section>

      <section>
        <h3 className="font-semibold text-ink">19. Contact Information</h3>
        <p className="mt-1">Questions about this Privacy Policy can be sent to <a href="mailto:haseeb6050589@gmail.com" className="text-gold hover:underline">haseeb6050589@gmail.com</a> (TypeFlow Typing Academy, Pakistan).</p>
      </section>
    </article>
  )
}
