import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useStore, DEFAULT_SETTINGS } from '../store/useStore'
import { averageAccuracy, averageWpm, bestWpm, longestStreak, totalWords } from '../utils/stats'
import {
  hasProgressData,
  loadGuestBackup,
  saveGuestBackup,
} from '../utils/guestMigration'

/**
 * Two-way sync between the local Zustand store and Supabase.
 * Local-first: typing never blocks on the network, and guests never touch Supabase.
 * On sign-in, any existing guest progress is backed up safely and offered for
 * migration/merge rather than silently discarded or overwritten.
 */
export default function CloudSync() {
  const { user } = useAuth()
  const hydrate = useStore((s) => s.hydrate)
  const setPendingGuestMigration = useStore((s) => s.setPendingGuestMigration)
  const setCloudSyncError = useStore((s) => s.setCloudSyncError)
  const [ready, setReady] = useState(false)
  const hydrating = useRef(true)
  const previousUser = useRef(null)

  useEffect(() => {
    let cancelled = false
    const userId = user?.id || null
    const prevId = previousUser.current
    const switched = prevId !== userId
    previousUser.current = userId

    if (!user || !supabase) {
      hydrating.current = true
      setReady(false)
      setPendingGuestMigration(null)
      setCloudSyncError(null)
      if (switched && prevId !== null && userId === null) {
        hydrate({ sessions: [], achievements: [], lessonProgress: {}, customTexts: [] })
      }
      return undefined
    }

    hydrating.current = true
    setReady(false)
    setCloudSyncError(null)

    if (switched && prevId === null) {
      const localState = useStore.getState()
      if (hasProgressData(localState)) {
        saveGuestBackup(localState)
      }
    }

    if (switched) {
      hydrate({ sessions: [], achievements: [], lessonProgress: {}, customTexts: [], settings: DEFAULT_SETTINGS })
    }

    const load = async () => {
      const [settingsRes, sessionsRes, statsRes, lessonsRes, achievementsRes, textsRes] = await Promise.allSettled([
        supabase.from('user_settings').select('settings').eq('user_id', user.id).maybeSingle(),
        supabase.from('typing_sessions').select('data').eq('user_id', user.id).order('created_at', { ascending: false }).limit(2000),
        supabase.from('user_statistics').select('data').eq('user_id', user.id).maybeSingle(),
        supabase.from('lesson_progress').select('lesson_id, data').eq('user_id', user.id),
        supabase.from('achievements').select('achievement_id').eq('user_id', user.id),
        supabase.from('custom_texts').select('id, text, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
      ])
      if (cancelled) return

      const rows = (result) => (result?.status === 'fulfilled' && !result.value.error ? result.value.data : null)
      const firstErr = [settingsRes, sessionsRes, lessonsRes, achievementsRes, textsRes]
        .map((r) => (r?.status === 'rejected' ? r.reason?.message : r?.value?.error?.message))
        .find(Boolean)
      if (firstErr) {
        setCloudSyncError(
          firstErr.includes('permission denied')
            ? 'Cloud sync blocked by database permissions. Run migration 002_grant_authenticated_permissions.sql in Supabase SQL Editor. Your local progress is safe.'
            : 'Unable to reach cloud storage. Your local progress is safe.'
        )
      }

      const settingsData = rows(settingsRes)
      const sessionRows = rows(sessionsRes) || []
      const lessonRows = rows(lessonsRes) || []
      const achievementRows = rows(achievementsRes) || []
      const textRows = rows(textsRes) || []

      const patch = {}
      if (settingsData?.settings) patch.settings = { ...DEFAULT_SETTINGS, ...settingsData.settings }
      const sessions = sessionRows.map((r) => r.data).filter(Boolean)
      if (sessions.length) patch.sessions = sessions
      const lessons = {}
      lessonRows.forEach((r) => { lessons[r.lesson_id] = r.data })
      if (Object.keys(lessons).length) patch.lessonProgress = lessons
      const earned = achievementRows.map((r) => r.achievement_id)
      if (earned.length) patch.achievements = earned
      if (textRows.length) {
        patch.customTexts = textRows.map((r) => ({ id: Number(r.id), text: r.text, createdAt: r.created_at }))
      }
      void statsRes

      if (Object.keys(patch).length) hydrate(patch)

      const guestBackup = loadGuestBackup()
      if (guestBackup) {
        const cloudHasData = Boolean(
          sessions.length || Object.keys(lessons).length || earned.length || textRows.length
        )
        setPendingGuestMigration({
          guestData: guestBackup,
          cloudHasData,
        })
      }

      hydrating.current = false
      setReady(true)
    }

    load().catch(() => {
      if (!cancelled) {
        setCloudSyncError('Cloud sync is temporarily unavailable. Your local progress is safe.')
        hydrating.current = false
        setReady(true)
      }
    })

    return () => { cancelled = true }
  }, [user, hydrate, setPendingGuestMigration, setCloudSyncError])

  useEffect(() => {
    if (!user || !supabase || !ready) return undefined
    let timer = null

    const push = async (state) => {
      const now = new Date().toISOString()
      const stats = {
        bestWpm: bestWpm(state.sessions),
        averageWpm: averageWpm(state.sessions),
        averageAccuracy: averageAccuracy(state.sessions),
        totalTests: state.sessions.length,
        totalWords: totalWords(state.sessions),
        longestStreak: longestStreak(state.sessions),
        updatedAt: now,
      }
      const jobs = [
        supabase.from('user_settings').upsert({ user_id: user.id, settings: state.settings, updated_at: now }, { onConflict: 'user_id' }),
        supabase.from('user_statistics').upsert({ user_id: user.id, data: stats, updated_at: now }, { onConflict: 'user_id' }),
      ]

      const rows = state.sessions.slice(0, 500).map((s) => ({ user_id: user.id, id: s.id, data: s, created_at: s.date || now }))
      if (rows.length) jobs.push(supabase.from('typing_sessions').upsert(rows, { onConflict: 'id' }))

      const lessonRows = Object.entries(state.lessonProgress).map(([lessonId, data]) => ({
        user_id: user.id, lesson_id: Number(lessonId), data, updated_at: now,
      }))
      if (lessonRows.length) jobs.push(supabase.from('lesson_progress').upsert(lessonRows, { onConflict: 'user_id,lesson_id' }))

      jobs.push(supabase.from('achievements').delete().eq('user_id', user.id))
      if (state.achievements.length) {
        jobs.push(supabase.from('achievements').insert(state.achievements.map((id) => ({ user_id: user.id, achievement_id: id, unlocked_at: now }))))
      }

      jobs.push(supabase.from('custom_texts').delete().eq('user_id', user.id))
      if (state.customTexts.length) {
        jobs.push(supabase.from('custom_texts').insert(state.customTexts.map((t) => ({
          user_id: user.id, id: Number(t.id), text: t.text, created_at: t.createdAt || now,
        }))))
      }
      try {
        const results = await Promise.allSettled(jobs)
        const failed = results.some((r) => r.status === 'rejected' || r.value?.error)
        setCloudSyncError(failed ? 'Some changes could not be synced to the cloud. They remain saved locally.' : null)
      } catch {
        setCloudSyncError('Cloud sync failed. Your changes remain saved locally.')
      }
    }

    const unsubscribe = useStore.subscribe((state, prev) => {
      if (hydrating.current) return
      if (state.sessions === prev.sessions && state.settings === prev.settings &&
          state.achievements === prev.achievements && state.lessonProgress === prev.lessonProgress &&
          state.customTexts === prev.customTexts) return
      clearTimeout(timer)
      timer = setTimeout(() => push(useStore.getState()), 800)
    })

    if (!useStore.getState().pendingGuestMigration) {
      timer = setTimeout(() => push(useStore.getState()), 400)
    }
    return () => { unsubscribe(); clearTimeout(timer) }
  }, [user, ready, setCloudSyncError])

  return null
}
