import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Loader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="brand-mark animate-pulse">T</div>
        <div className="text-xs uppercase tracking-[0.18em] text-muted">Loading TYPEFLOW…</div>
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth()
  const location = useLocation()
  if (loading) return <Loader />
  if (!isAuthenticated) return <Navigate to="/signin" state={{ from: location }} replace />
  return children
}

export function PublicOnlyRoute({ children }) {
  const { loading, isAuthenticated } = useAuth()
  if (loading) return <Loader />
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}
