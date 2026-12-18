import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { useSEO } from '../../hooks/useSEO'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from './AuthLayout'
import { Field, Message, SubmitButton, TextInput } from './AuthFields'

export default function ForgotPassword() {
  useSEO({ title: 'Reset Password — TYPEFLOW', description: 'Recover your TYPEFLOW account with a secure password reset link.' })
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter a valid email address.'); return }
    setLoading(true)
    const result = await sendPasswordReset(email.trim())
    setLoading(false)
    if (result.error) setError(result.error)
    else setSent(true)
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="No worries. Enter your email and we'll send you a secure link to choose a new password."
      footer={<>Remembered it? <Link to="/signin" className="font-semibold text-gold hover:underline">Back to sign in</Link></>}
    >
      {sent ? (
        <div className="rounded-xl border border-success/25 bg-success/10 p-5">
          <MailCheck size={24} className="text-success" />
          <h2 className="mt-3 text-base font-semibold text-ink">Check your inbox</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">If an account exists for <span className="text-ink">{email}</span>, a password reset link is on its way. The link expires shortly — request another one if needed.</p>
          <Link to="/signin" className="btn btn-secondary mt-5">Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Message>{error}</Message>
          <Field label="Email address" error={error}>
            <TextInput type="email" autoComplete="email" placeholder="you@example.com" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <SubmitButton loading={loading}>Send reset link</SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}
