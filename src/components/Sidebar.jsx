import { NavLink, Link } from 'react-router-dom'
import {
  BookOpen, Calculator, ChartNoAxesCombined, Compass, FileText, GraduationCap, Hash, Home, Keyboard,
  Dumbbell, LogIn, LogOut, Newspaper, PanelLeftClose, Settings2, Trophy, UserPlus, UserRound, X, Zap,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { useAuth } from '../context/AuthContext'
import { todayMinutes } from '../utils/stats'
import ProgressBar from './ProgressBar'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/typing-test', label: 'Typing Test', icon: Keyboard },
  { to: '/practice', label: 'Practice', icon: Dumbbell },
  { to: '/lessons', label: 'Lessons', icon: GraduationCap },
  { to: '/numbers', label: 'Numbers', icon: Hash },
  { to: '/custom-text', label: 'Custom Text', icon: FileText },
  { to: '/wpm-calculator', label: 'WPM Calculator', icon: Calculator },
  { to: '/statistics', label: 'Statistics', icon: ChartNoAxesCombined },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Settings2 },
]

export const GUIDE_ITEMS = [
  { to: '/how-to-improve-typing-speed', label: 'Improve Speed', icon: Compass },
  { to: '/touch-typing-guide', label: 'Touch Typing Guide', icon: BookOpen },
]

function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-3 rounded-lg px-2 py-1 transition-opacity hover:opacity-90" title="Go to Dashboard">
      <div className="brand-mark">T</div>
      <div className="leading-none">
        <div className="text-[17px] font-extrabold tracking-tight text-ink">TYPE<span className="text-gold">FLOW</span></div>
        <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Typing, refined.</div>
      </div>
    </Link>
  )
}

export default function Sidebar({ open, collapsed, onToggleCollapse, onClose }) {
  const sessions = useStore((s) => s.sessions)
  const goal = useStore((s) => s.settings.dailyGoalMinutes)
  const { user, profile, signOut } = useAuth()
  const minutes = todayMinutes(sessions)
  const pct = goal > 0 ? (minutes / goal) * 100 : 0
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Typist'

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'is-open' : ''} ${collapsed ? 'is-collapsed' : ''}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <Logo onClick={onClose} />
          <div className="flex items-center gap-1">
            {onToggleCollapse && (
              <button type="button" className="icon-btn hidden lg:flex" onClick={onToggleCollapse} aria-label="Hide sidebar" title="Hide sidebar">
                <PanelLeftClose size={18} />
              </button>
            )}
            <button type="button" className="icon-btn lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Guides</div>
          {GUIDE_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
          <a href="/blog" onClick={onClose} className="nav-item">
            <Newspaper size={18} strokeWidth={1.8} />
            <span>Blog</span>
          </a>
        </nav>

        <div className="border-t border-line p-4">
          {user ? (
            <NavLink to="/profile" onClick={onClose} className="mb-3 flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-gold/30">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold/12 text-xs font-bold text-gold">
                {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full rounded-lg object-cover" /> : name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-ink">{name}</div>
                <div className="truncate text-[10px] text-muted">{user.email}</div>
              </div>
              <UserRound size={14} className="text-muted" />
            </NavLink>
          ) : (
            <div className="mb-3 rounded-xl border border-line bg-surface p-3">
              <div className="text-xs font-semibold text-ink">Guest Mode</div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">Progress is saved locally on this device.</p>
              <div className="mt-2.5 flex gap-2">
                <Link to="/signup" onClick={onClose} className="btn btn-primary btn-sm flex-1 justify-center">
                  <UserPlus size={13} /> Sign Up
                </Link>
                <Link to="/signin" onClick={onClose} className="btn btn-ghost btn-sm flex-1 justify-center">
                  <LogIn size={13} /> Sign In
                </Link>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Zap size={15} className="text-gold" /> Daily goal
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              {Math.round(minutes)} of {goal} minutes typed today
            </p>
            <div className="mt-3"><ProgressBar value={pct} height={5} /></div>
          </div>
          <div className="mt-4 flex items-center justify-between px-2">
            <span className="text-[10px] text-muted/50">{user ? 'TYPEFLOW · Cloud synced' : 'TYPEFLOW · Local mode'}</span>
            {user && (
              <button type="button" onClick={signOut} className="text-[10px] font-medium text-muted hover:text-danger" title="Sign out"><LogOut size={13} className="inline" /> Sign out</button>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
