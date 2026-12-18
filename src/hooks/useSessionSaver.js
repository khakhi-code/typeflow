import { useCallback } from 'react'
import { useStore } from '../store/useStore'
import { useToast } from '../store/useToast'
import { evaluateAchievements, achievementById } from '../utils/achievements'
import { bestWpm, calculateStreak } from '../utils/stats'

/** Shared finish handler: persists a session and evaluates achievements. */
export function useSessionSaver() {
  const sessions = useStore((s) => s.sessions)
  const achievements = useStore((s) => s.achievements)
  const lessonProgress = useStore((s) => s.lessonProgress)
  const addSession = useStore((s) => s.addSession)
  const unlockAchievements = useStore((s) => s.unlockAchievements)
  const push = useToast((s) => s.push)

  return useCallback((result, meta = {}) => {
    const session = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      mode: meta.mode || result.mode || 'time',
      source: meta.source || 'words',
      label: meta.label || 'Typing Test',
      wpm: result.wpm,
      rawWpm: result.rawWpm,
      accuracy: result.accuracy,
      correctChars: result.correctChars,
      incorrectChars: result.incorrectChars,
      totalChars: result.totalChars,
      words: Math.floor(result.correctChars / 5),
      durationSec: result.durationSec,
      consistency: result.consistency,
      wpmHistory: result.wpmHistory,
      punctuation: Boolean(meta.punctuation),
      text: result.text,
    }
    addSession(session)

    const all = [session, ...sessions]
    const ctx = {
      sessions: all,
      best: Math.max(bestWpm(sessions), session.wpm),
      streak: calculateStreak(all),
      lessonProgress,
    }
    const earned = evaluateAchievements(ctx, achievements)
    if (earned.length) {
      unlockAchievements(earned)
      earned.forEach((id, i) => {
        const a = achievementById(id)
        setTimeout(() => push({
          title: `Achievement unlocked: ${a.name}`,
          description: a.description,
        }), i * 350)
      })
    }
    return session
  }, [sessions, achievements, lessonProgress, addSession, unlockAchievements, push])
}
