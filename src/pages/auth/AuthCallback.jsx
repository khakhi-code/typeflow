import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from './AuthLayout'

export default function AuthCallback() {
  const { loading, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!ready || loading) return
    if (isAuthenticated) navigate(params.get('next') || '/', { replace: true })
  }, [ready, loading, isAuthenticated, navigate, params])

  return (
    <AuthLayout title="Verifying your account" subtitle="Just a moment while we confirm your email and sign you in.">
      {ready && !loading && !isAuthenticated ? (
        <div className="space-y-4">
          <p className="text-sm text-danger">We couldn't verify this link. It may have expired or already been used.</p>
          <Link to="/signin" className="btn btn-primary w-full">Go to sign in</Link>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-muted"><Loader2 size={18} className="animate-spin text-gold" /> Verifying…</div>
      )}
    </AuthLayout>
  )
}
