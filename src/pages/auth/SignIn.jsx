import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSEO } from '../../hooks/useSEO'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from './AuthLayout'
import { Field, Message, PasswordInput, SubmitButton, TextInput } from './AuthFields'

export default function SignIn() {
  useSEO({ title: 'Sign In — TYPEFLOW', description: 'Sign in to your TYPEFLOW account to sync your typing progress across devices.' })
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    if (!validate()) return
    setLoading(true)
    const { error } = await signIn({ email: form.email.trim(), password: form.password, remember: form.remember })
    setLoading(false)
    if (error) { setMessage(error); return }
    navigate(location.state?.from?.pathname || '/', { replace: true })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue where you left off. Your progress is synced and waiting."
      footer={<>New to TYPEFLOW? <Link to="/signup" className="font-semibold text-gold hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Message>{message}</Message>
        <Field label="Email address" error={errors.email}>
          <TextInput type="email" autoComplete="email" placeholder="you@example.com" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput autoComplete="current-password" placeholder="Your password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} className="h-4 w-4 rounded border-line bg-surface accent-[rgb(var(--gold-rgb))]" />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-xs font-medium text-gold hover:underline">Forgot password?</Link>
        </div>
        <SubmitButton loading={loading}>Sign In</SubmitButton>
      </form>
    </AuthLayout>
  )
}
