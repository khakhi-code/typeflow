import { Link } from 'react-router-dom'
import { siteConfig } from '../config/site'

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-line bg-surface/50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-sm font-extrabold tracking-tight text-ink">
            TYPE<span className="text-gold">FLOW</span>
          </div>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">
            Free online typing speed tests, touch typing lessons, and practice drills. Accessible without registration.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
          <div className="space-y-2">
            <div className="font-semibold text-ink">Typing Tools</div>
            <ul className="space-y-1.5 text-muted">
              <li><Link to="/typing-test" className="hover:text-gold">Typing Speed Test</Link></li>
              <li><Link to="/practice" className="hover:text-gold">Typing Practice</Link></li>
              <li><Link to="/lessons" className="hover:text-gold">Typing Lessons</Link></li>
              <li><Link to="/numbers" className="hover:text-gold">Numbers Practice</Link></li>
              <li><Link to="/custom-text" className="hover:text-gold">Custom Text</Link></li>
              <li><Link to="/wpm-calculator" className="hover:text-gold">WPM Calculator</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-ink">Learn</div>
            <ul className="space-y-1.5 text-muted">
              <li><a href="/blog" className="hover:text-gold">Blog</a></li>
              <li><Link to="/how-to-improve-typing-speed" className="hover:text-gold">How to Improve Speed</Link></li>
              <li><Link to="/touch-typing-guide" className="hover:text-gold">Touch Typing Guide</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-ink">Company &amp; Legal</div>
            <ul className="space-y-1.5 text-muted">
              <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-gold">Contact Us</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-gold">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-gold">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-[11px] text-muted">
        <span>&copy; {new Date().getFullYear()} TYPEFLOW. All rights reserved.</span>
        <a href={siteConfig.contactUrl} className="font-medium transition-colors hover:text-gold" rel="noopener noreferrer">
          Built by {siteConfig.author}, hire me for web development
        </a>
      </div>
    </footer>
  )
}
