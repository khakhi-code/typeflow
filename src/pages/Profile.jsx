import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AtSign, CalendarDays, Camera, Check, KeyRound, Save, ShieldCheck, Trophy, UserRound } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../store/useToast'
import { useStore } from '../store/useStore'
import { Field, Message, PasswordInput, TextInput } from './auth/AuthFields'
import StatsCard from '../components/StatsCard'
import { averageAccuracy, averageWpm, bestWpm, calculateStreak, totalWords } from '../utils/stats'
import { formatDate } from '../utils/typingCalculations'

export default function Profile() {
  useSEO({ title: 'Your Profile — TYPEFLOW', description: 'Manage your TYPEFLOW profile, account security and personal typing statistics.', noindex: true })
  const { user, profile, updateProfile, updatePassword } = useAuth()
  const sessions = useStore((s) => s.sessions)
  const settings = useStore((s) => s.settings)
  const push = useToast((s) => s.push)

  const [form, setForm] = useState({
    fullName: profile?.full_name || '',
    avatarUrl: profile?.avatar_url || '',
  })
  const [pw, setPw] = useState({ password: '', confirm: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwDone, setPwDone] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  const initials = (form.fullName || user?.email || 'T').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  const save = async (e) => {
    e.preventDefault()
    setError(''); setMessage('')
    if (form.fullName.trim().length < 2) { setError('Enter your full name.'); return }
    setSaving(true)
    const result = await updateProfile({ fullName: form.fullName.trim(), avatarUrl: form.avatarUrl.trim(), preferences: settings })
    setSaving(false)
    if (result.error) { setError(result.error); return }
    setMessage('Profile saved.')
    push({ title: 'Profile updated', description: 'Your changes have been saved.' })
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setPwError(''); setPwDone('')
    if (pw.password.length < 8) { setPwError('Use at least 8 characters.'); return }
    if (pw.password !== pw.confirm) { setPwError('Passwords do not match.'); return }
    setPwSaving(true)
    const result = await updatePassword(pw.password)
    setPwSaving(false)
    if (result.error) { setPwError(result.error); return }
    setPwDone('Password changed successfully.')
    setPw({ password: '', confirm: '' })
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <section className="card p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
                Guest Mode
              </div>
              <h2 className="mt-2 text-2xl font-bold text-ink">Local Typing Profile</h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                You are currently using TYPEFLOW as a guest. Your typing history, lesson progress, and achievements are saved locally in this browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/signup" className="btn btn-primary">Create Free Account</Link>
              <Link to="/signin" className="btn btn-secondary">Sign In</Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatsCard icon={Trophy} label="Best WPM" value={bestWpm(sessions)} tone="gold" />
          <StatsCard icon={Check} label="Average accuracy" value={averageAccuracy(sessions)} suffix="%" />
          <StatsCard icon={UserRound} label="Average WPM" value={averageWpm(sessions)} />
          <StatsCard icon={Trophy} label="Words typed" value={totalWords(sessions).toLocaleString()} />
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section className="card relative overflow-hidden p-6">
        <div className="hero-glow" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="avatar-lg">{form.avatarUrl ? <img src={form.avatarUrl} alt="Profile avatar" className="h-full w-full rounded-2xl object-cover" /> : initials}</div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-success"><ShieldCheck size={12} /> Verified account</div>
            <h2 className="mt-2 text-2xl font-bold text-ink">{profile?.full_name || user?.email?.split('@')[0]}</h2>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span className="flex items-center gap-1.5"><AtSign size={13} /> {user?.email}</span>
              <span className="flex items-center gap-1.5"><CalendarDays size={13} /> Joined {profile?.created_at ? formatDate(profile.created_at) : 'recently'}</span>
            </div>
          </div>
          <div className="text-right text-xs text-muted">User ID<br /><span className="font-mono text-[10px] text-ink/70">{user?.id?.slice(0, 18)}…</span></div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatsCard icon={Trophy} label="Best WPM" value={bestWpm(sessions)} tone="gold" />
        <StatsCard icon={Check} label="Average accuracy" value={averageAccuracy(sessions)} suffix="%" />
        <StatsCard icon={UserRound} label="Average WPM" value={averageWpm(sessions)} />
        <StatsCard icon={Trophy} label="Words typed" value={totalWords(sessions).toLocaleString()} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2"><Camera size={17} className="text-gold" /><h3 className="text-sm font-semibold text-ink">Edit profile</h3></div>
          <form onSubmit={save} noValidate className="space-y-4">
            <Message type="success">{message}</Message>
            <Message>{error}</Message>
            <Field label="Full name"><TextInput value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your name" /></Field>
            <Field label="Email address" hint="Your sign-in email is managed by Supabase Auth."><TextInput value={user?.email || ''} disabled className="opacity-60" /></Field>
            <Field label="Avatar URL" hint="Paste a link to a square image."><TextInput value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} placeholder="https://…" /></Field>
            <button type="submit" disabled={saving} className="btn btn-primary"><Save size={15} /> {saving ? 'Saving…' : 'Save changes'}</button>
          </form>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2"><KeyRound size={17} className="text-gold" /><h3 className="text-sm font-semibold text-ink">Change password</h3></div>
          <form onSubmit={changePassword} noValidate className="space-y-4">
            <Message type="success">{pwDone}</Message>
            <Message>{pwError}</Message>
            <Field label="New password"><PasswordInput autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} placeholder="At least 8 characters" /></Field>
            <Field label="Confirm new password"><PasswordInput autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} placeholder="Repeat password" /></Field>
            <button type="submit" disabled={pwSaving} className="btn btn-secondary">{pwSaving ? 'Updating…' : 'Update password'}</button>
          </form>
          <div className="mt-6 rounded-lg border border-line bg-surface p-4 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Typing preferences:</strong> {settings.fontFamily === 'mono' ? 'Monospace' : 'Sans serif'} · {settings.fontSize}px · {settings.theme} theme · {settings.defaultDuration}s default test.
            <br />Manage them in <Link to="/settings" className="text-gold hover:underline">Settings</Link>.
          </div>
        </section>
      </div>
    </div>
  )
}
