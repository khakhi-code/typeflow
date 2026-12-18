import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSEO } from '../../hooks/useSEO'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from './AuthLayout'
import { Field, Message, PasswordInput, PasswordStrength, SubmitButton } from './AuthFields'

export default function ResetPassword() {
  useSEO({ title: 'Choose a New Password — TYPEFLOW', description: 'Set a new password for your TYPEFLOW account.' })
  const { updatePassword, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!loading && !isAuthenticated) {
    return (
      <AuthLayout title="This link has expired" subtitle="Password reset links are valid for a short time. Request a fresh one to continue." footer={<Link to="/forgot-password" className="font-semibold text-gold hover:underline">Request a new link</Link>}>
        <Link to="/forgot-password" className="btn btn-primary w-full">Send a new reset link</Link>
      </AuthLayout>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Use at least 8 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setSaving(true)
    const result = await updatePassword(password)
    setSaving(false)
    if (result.error) { setError(result.error); return }
    setSuccess(true)
    setTimeout(() => navigate('/', { replace: true }), 1400)
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Pick something strong you haven't used before." footer={<>Need help? <Link to="/signin" className="font-semibold text-gold hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Message type={success ? 'success' : 'error'}>{success ? 'Password updated. Taking you to your dashboard…' : error}</Message>
        <Field label="New password">
          <PasswordInput autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordStrength password={password} />
        </Field>
        <Field label="Confirm new password">
          <PasswordInput autoComplete="new-password" placeholder="Repeat your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <SubmitButton loading={saving}>Update password</SubmitButton>
      </form>
    </AuthLayout>
  )
}
