import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { useSEO } from '../../hooks/useSEO'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from './AuthLayout'
import { Field, Message, PasswordInput, PasswordStrength, SubmitButton, TextInput } from './AuthFields'

export default function SignUp() {
  useSEO({ title: 'Create Account — TYPEFLOW', description: 'Create a free TYPEFLOW account to save your typing history, lessons and achievements across devices.' })
  const { signUp, resendVerification } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const validate = () => {
    const next = {}
    if (form.fullName.trim().length < 2) next.fullName = 'Enter your full name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (form.password.length < 8) next.password = 'Use at least 8 characters.'
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess('')
    if (!validate()) return
    setLoading(true)
    const result = await signUp({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password })
    setLoading(false)
    if (result.error) { setMessage(result.error); return }
    if (result.needsVerification) {
      setSuccess(`We sent a verification link to ${form.email}. Open it to activate your account, then sign in.`)
    } else {
      navigate('/', { replace: true })
    }
  }

  const handleResend = async () => {
    setLoading(true)
    const result = await resendVerification(form.email.trim())
    setLoading(false)
    if (result.error) setMessage(result.error)
    else setResent(true)
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start typing in seconds. Your progress, achievements and settings will follow you everywhere."
      footer={<>Already have an account? <Link to="/signin" className="font-semibold text-gold hover:underline">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Message type="success">{success}</Message>
        <Message>{message}</Message>
        {success && (
          <div className="rounded-lg border border-gold/25 bg-gold/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gold"><MailCheck size={17} /> Check your inbox</div>
            <p className="mt-2 text-xs leading-relaxed text-muted">Didn't get the email? Check your spam folder or send it again.</p>
            <button type="button" onClick={handleResend} disabled={loading || resent} className="btn btn-secondary btn-sm mt-3">
              {resent ? 'Verification email sent' : 'Resend verification email'}
            </button>
          </div>
        )}
        <Field label="Full name" error={errors.fullName}>
          <TextInput autoComplete="name" placeholder="Ada Lovelace" value={form.fullName} error={errors.fullName} onChange={set('fullName')} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <TextInput type="email" autoComplete="email" placeholder="you@example.com" value={form.email} error={errors.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput autoComplete="new-password" placeholder="At least 8 characters" value={form.password} error={errors.password} onChange={set('password')} />
          <PasswordStrength password={form.password} />
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          <PasswordInput autoComplete="new-password" placeholder="Repeat your password" value={form.confirm} error={errors.confirm} onChange={set('confirm')} />
        </Field>
        <SubmitButton loading={loading}>Create account</SubmitButton>
        <p className="text-center text-[11px] leading-relaxed text-muted/70">By creating an account you agree to use TYPEFLOW responsibly. No card, no spam, ever.</p>
      </form>
    </AuthLayout>
  )
}
