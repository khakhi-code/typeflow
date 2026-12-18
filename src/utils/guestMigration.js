import { supabase } from '../lib/supabase'
import { averageAccuracy, averageWpm, bestWpm, longestStreak, totalWords } from './stats'

const GUEST_BACKUP_KEY = 'typeflow-guest-backup'
const INVITE_KEY = 'typeflow:invite-state'

export function safeGetItem(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function safeRemoveItem(key) {
  try {
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function hasProgressData(state) {
  if (!state) return false
  return Boolean(
    (state.sessions && state.sessions.length > 0) ||
    (state.lessonProgress && Object.keys(state.lessonProgress).length > 0) ||
    (state.achievements && state.achievements.length > 0) ||
    (state.customTexts && state.customTexts.length > 0)
  )
}

export function saveGuestBackup(state) {
  if (!hasProgressData(state)) return false
  const payload = {
    sessions: state.sessions || [],
    lessonProgress: state.lessonProgress || {},
    achievements: state.achievements || [],
    customTexts: state.customTexts || [],
    settings: state.settings || null,
    savedAt: new Date().toISOString(),
  }
  return safeSetItem(GUEST_BACKUP_KEY, JSON.stringify(payload))
}

export function loadGuestBackup() {
  const raw = safeGetItem(GUEST_BACKUP_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return hasProgressData(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function clearGuestBackup() {
  return safeRemoveItem(GUEST_BACKUP_KEY)
}

export function mergeGuestIntoCloudState(cloudState = {}, guestState = {}) {
  // Sessions: deduplicate by id, newest first
  const sessionMap = new Map()
  for (const s of cloudState.sessions || []) {
    if (s?.id) sessionMap.set(s.id, s)
  }
  for (const s of guestState.sessions || []) {
    if (s?.id && !sessionMap.has(s.id)) sessionMap.set(s.id, s)
  }
  const sessions = Array.from(sessionMap.values())
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 2000)

  // Lesson progress: keep best stars, wpm, accuracy; sum attempts
  const lessonProgress = { ...(cloudState.lessonProgress || {}) }
  for (const [id, g] of Object.entries(guestState.lessonProgress || {})) {
    const c = lessonProgress[id]
    if (!c) {
      lessonProgress[id] = g
    } else {
      lessonProgress[id] = {
        completed: Boolean(c.completed || g.completed),
        stars: Math.max(c.stars || 0, g.stars || 0),
        wpm: Math.max(c.wpm || 0, g.wpm || 0),
        accuracy: Math.max(c.accuracy || 0, g.accuracy || 0),
        attempts: (c.attempts || 0) + (g.attempts || 0),
        lastAt: new Date(c.lastAt || 0) >= new Date(g.lastAt || 0) ? c.lastAt : g.lastAt,
      }
    }
  }

  // Achievements: union
  const achievements = [...new Set([...(cloudState.achievements || []), ...(guestState.achievements || [])])]

  // Custom texts: deduplicate by text content or id
  const textSeen = new Set()
  const customTexts = []
  for (const t of [...(cloudState.customTexts || []), ...(guestState.customTexts || [])]) {
    const key = t?.text?.trim()
    if (!key || textSeen.has(key)) continue
    textSeen.add(key)
    customTexts.push(t)
  }

  return {
    sessions,
    lessonProgress,
    achievements,
    customTexts: customTexts.slice(0, 50),
    settings: cloudState.settings || guestState.settings,
  }
}

export async function pushStateToSupabase(userId, state) {
  if (!supabase || !userId) return { ok: false, error: 'Supabase is not available.' }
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
    supabase.from('user_settings').upsert({ user_id: userId, settings: state.settings, updated_at: now }, { onConflict: 'user_id' }),
    supabase.from('user_statistics').upsert({ user_id: userId, data: stats, updated_at: now }, { onConflict: 'user_id' }),
  ]

  const rows = state.sessions.slice(0, 500).map((s) => ({
    user_id: userId,
    id: s.id,
    data: s,
    created_at: s.date || now,
  }))
  if (rows.length) {
    jobs.push(supabase.from('typing_sessions').upsert(rows, { onConflict: 'id' }))
  }

  const lessonRows = Object.entries(state.lessonProgress || {}).map(([lessonId, data]) => ({
    user_id: userId,
    lesson_id: Number(lessonId),
    data,
    updated_at: now,
  }))
  if (lessonRows.length) {
    jobs.push(supabase.from('lesson_progress').upsert(lessonRows, { onConflict: 'user_id,lesson_id' }))
  }

  if (state.achievements?.length) {
    const achRows = state.achievements.map((id) => ({
      user_id: userId,
      achievement_id: id,
      unlocked_at: now,
    }))
    jobs.push(supabase.from('achievements').upsert(achRows, { onConflict: 'user_id,achievement_id' }))
  }

  if (state.customTexts?.length) {
    const textRows = state.customTexts.map((t) => ({
      user_id: userId,
      id: Number(t.id),
      text: t.text,
      created_at: t.createdAt || now,
    }))
    jobs.push(supabase.from('custom_texts').upsert(textRows, { onConflict: 'id' }))
  }

  try {
    const results = await Promise.all(jobs)
    const failed = results.find((r) => r?.error)
    if (failed?.error) return { ok: false, error: failed.error.message }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err?.message || 'Cloud sync failed.' }
  }
}

export function getInviteState() {
  const raw = safeGetItem(INVITE_KEY)
  if (!raw) return { dismissedCount: 0, lastPromptAtSessions: 0 }
  try {
    return JSON.parse(raw)
  } catch {
    return { dismissedCount: 0, lastPromptAtSessions: 0 }
  }
}

export function saveInviteState(next) {
  safeSetItem(INVITE_KEY, JSON.stringify(next))
}
