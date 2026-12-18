import { useState } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-ink">{label}</span>
      {children}
      {error && <span className="mt-1.5 flex items-center gap-1 text-xs text-danger"><AlertCircle size={12} /> {error}</span>}
      {!error && hint && <span className="mt-1.5 block text-[11px] text-muted">{hint}</span>}
    </label>
  )
}

export function TextInput({ error, ...props }) {
  return <input {...props} className={`input h-11 ${error ? 'border-danger/60' : ''}`} />
}

export function PasswordInput({ error, ...props }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className={`input h-11 pr-11 ${error ? 'border-danger/60' : ''}`} />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  )
}

export function PasswordStrength({ password = '' }) {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent']
  const colors = ['bg-danger', 'bg-danger', 'bg-gold', 'bg-gold', 'bg-success', 'bg-success']
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => <div key={i} className={`h-1 flex-1 rounded-full ${i <= score ? colors[score] : 'bg-[var(--track)]'}`} />)}
      </div>
      <div className="mt-1.5 text-[11px] text-muted">Strength: <span className="font-medium text-ink">{labels[score]}</span></div>
    </div>
  )
}

export function Message({ type = 'error', children }) {
  if (!children) return null
  const ok = type === 'success'
  return (
    <div className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${ok ? 'border-success/30 bg-success/10 text-success' : 'border-danger/30 bg-danger/10 text-danger'}`}>
      {ok ? <CheckCircle2 size={15} className="mt-px shrink-0" /> : <AlertCircle size={15} className="mt-px shrink-0" />}
      <span>{children}</span>
    </div>
  )
}

export function SubmitButton({ loading, children, className = 'btn btn-primary mt-2 w-full' }) {
  return (
    <button type="submit" disabled={loading} className={className}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {loading ? 'Please wait…' : children}
    </button>
  )
}
