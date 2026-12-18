import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured, supabaseError } from '../lib/supabase'

const AuthContext = createContext(null)

function appUrl(path = '/') {
  return `${window.location.origin}${path}`
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [configured] = useState(isSupabaseConfigured)

  const loadProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) { setProfile(null); return null }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, avatar_url, created_at, typing_preferences')
      .eq('id', authUser.id)
      .maybeSingle()
    if (error) {
      // Migration may not be applied yet — fall back to auth metadata.
      const fallback = {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0],
        email: authUser.email,
        avatar_url: authUser.user_metadata?.avatar_url || null,
        created_at: authUser.created_at,
        typing_preferences: {},
      }
      setProfile(fallback)
      return fallback
    }
    const result = data || {
      id: authUser.id,
      full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0],
      email: authUser.email,
      avatar_url: authUser.user_metadata?.avatar_url || null,
      created_at: authUser.created_at,
      typing_preferences: {},
    }
    setProfile(result)
    return result
  }, [])

  useEffect(() => {
    if (!supabase) { setLoading(false); return undefined }

    // "Remember me" is opt-in: when disabled, drop the session on a fresh load.
    const remember = localStorage.getItem('typeflow:remember')
    let mounted = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      let current = data.session
      if (remember === '0' && current) {
        await supabase.auth.signOut()
        current = null
      }
      setSession(current)
      setUser(current?.user || null)
      if (current?.user) await loadProfile(current.user)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!mounted) return
      // Ignore stale state until the initial getSession resolves.
      setSession(next)
      setUser(next?.user || null)
      if (next?.user) loadProfile(next.user)
      else setProfile(null)
    })

    return () => { mounted = false; sub.subscription.unsubscribe() }
  }, [loadProfile])

  const signUp = useCallback(async ({ fullName, email, password }) => {
    if (!supabase) return { error: 'Supabase is not configured. Add your credentials to .env first.' }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: appUrl('/auth/callback?next=/'),
      },
    })
    if (error) return { error: error.message }
    const needsVerification = !data.session || !data.user?.email_confirmed_at
    return { needsVerification, user: data.user, session: data.session }
  }, [])

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    if (!supabase) return { error: 'Supabase is not configured. Add your credentials to .env first.' }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    if (!data.user?.email_confirmed_at) {
      await supabase.auth.signOut()
      return { error: 'Please verify your email address before signing in.' }
    }
    localStorage.setItem('typeflow:remember', remember ? '1' : '0')
    setSession(data.session)
    setUser(data.user)
    await loadProfile(data.user)
    return { user: data.user }
  }, [loadProfile])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
    setProfile(null)
  }, [])

  const sendPasswordReset = useCallback(async (email) => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: appUrl('/reset-password'),
    })
    if (error) return { error: error.message }
    return { success: true }
  }, [])

  const updatePassword = useCallback(async (password) => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return { error: error.message }
    return { success: true }
  }, [])

  const resendVerification = useCallback(async (email) => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: appUrl('/auth/callback?next=/') } })
    if (error) return { error: error.message }
    return { success: true }
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!supabase || !user) return { error: 'Not authenticated.' }
    const payload = {
      id: user.id,
      full_name: updates.fullName,
      email: user.email,
      avatar_url: updates.avatarUrl || null,
      typing_preferences: updates.preferences || profile?.typing_preferences || {},
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' })
    if (error) return { error: error.message }
    await supabase.auth.updateUser({ data: { full_name: updates.fullName, avatar_url: updates.avatarUrl || null } })
    setProfile((p) => ({ ...p, ...payload }))
    return { success: true }
  }, [supabase, user, profile])

  const value = useMemo(() => ({
    session, user, profile, loading, configured, supabaseError,
    isAuthenticated: Boolean(session?.user),
    signUp, signIn, signOut, sendPasswordReset, updatePassword,
    resendVerification, updateProfile, refreshProfile: () => loadProfile(user),
  }), [session, user, profile, loading, configured, supabaseError, signUp, signIn, signOut, sendPasswordReset, updatePassword, resendVerification, updateProfile, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
