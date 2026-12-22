import { Link, useLocation } from 'react-router-dom'
import { Flame, LogIn, LogOut, Menu, Newspaper, PanelLeftClose, PanelLeftOpen, Play, UserPlus } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useAuth } from '../context/AuthContext'
import { calculateStreak } from '../utils/stats'
import ThemeToggle from './ThemeToggle'

const TITLES = {
  // The home page already has a dashboard icon in the sidebar, so keep the
  // topbar clean there.
  '/': ['', ''],
  '/typing-test': ['Typing Test', 'Measure your speed and accuracy'],
  '/practice': ['Practice', 'Targeted drills for every skill'],
  '/lessons': ['Lessons', 'A structured path from first key to mastery'],
  '/numbers': ['Numbers Practice', 'Build confidence with digits'],
  '/numbers-practice': ['Numbers Practice', 'Build confidence with digits'],
  '/custom-text': ['Custom Text', 'Practice on your own writing'],
  '/wpm-calculator': ['WPM Calculator', 'Calculate gross WPM, net WPM and accuracy'],
  '/how-to-improve-typing-speed': ['How to Improve Typing Speed', 'Practical habits and daily drills'],
  '/touch-typing-guide': ['Touch Typing Guide', 'Finger placement, posture and keyboard mastery'],
  '/about': ['About TYPEFLOW', 'Free, accessible typing education'],
  '/contact': ['Contact Us', 'Get in touch with TYPEFLOW'],
  '/privacy-policy': ['Privacy Policy', 'How TYPEFLOW handles your data'],
  '/terms': ['Terms of Service', 'Terms for using TYPEFLOW'],
  '/statistics': ['Statistics', 'Every session, measured'],
  '/achievements': ['Achievements', 'Milestones worth celebrating'],
  '/settings': ['Settings', 'Make TYPEFLOW yours'],
  '/profile': ['Profile', 'Your account and typing stats'],
}

export default function Topbar({ onMenu, sidebarCollapsed, onToggleSidebar }) {
  const { pathname } = useLocation()
  const sessions = useStore((s) => s.sessions)
  const { user, profile, signOut } = useAuth()
  const streak = calculateStreak(sessions)
  const name = profile?.full_name || user?.email?.split('@')[0] || 'T'
  const [title, subtitle] = TITLES[pathname] || (pathname.startsWith('/lessons/')
    ? [`Lesson ${pathname.split('/')[2]}`, 'Touch typing course']
    : [pathname.replace('/', '').replace(/-/g, ' '), 'TYPEFLOW'])

  return (
    <header className="topbar">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" className="icon-btn lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
        {sidebarCollapsed && (
          <button
            type="button"
            className="icon-btn hidden lg:flex"
            onClick={onToggleSidebar}
            aria-label="Show sidebar"
            title="Show sidebar"
          >
            <PanelLeftOpen size={18} />
          </button>
        )}
        {title && (
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold capitalize text-ink">{title}</h1>
            {subtitle && <p className="hidden truncate text-xs text-muted sm:block">{subtitle}</p>}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted sm:flex">
          <Flame size={15} className="text-gold" /> <span className="text-ink">{streak}</span> day streak
        </div>
        <a href="/blog" className="btn btn-ghost btn-sm gap-1.5 px-2 sm:w-9 sm:px-0 lg:w-auto lg:px-3" aria-label="Blog" title="Read the TypeFlow blog">
          <Newspaper size={15} />
          <span className="sm:hidden lg:inline">Blog</span>
        </a>
        <ThemeToggle />
        {user ? (
          <>
            <Link to="/profile" className="hidden h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-[11px] font-bold text-gold sm:flex" title={name}>
              {profile?.avatar_url ? <img src={profile.avatar_url} alt="Your profile" className="h-full w-full object-cover" /> : name.slice(0, 2).toUpperCase()}
            </Link>
            <button type="button" onClick={signOut} className="icon-btn hidden sm:flex" title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
          </>
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link to="/signin" className="btn btn-ghost btn-sm"><LogIn size={14} /> Sign in</Link>
            <Link to="/signup" className="btn btn-secondary btn-sm"><UserPlus size={14} /> Sign up</Link>
          </div>
        )}
        <Link to="/typing-test" className="btn btn-primary btn-sm">
          <Play size={14} fill="currentColor" /> <span className="hidden sm:inline">Start typing</span>
        </Link>
      </div>
    </header>
  )
}
