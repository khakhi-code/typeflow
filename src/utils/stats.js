import { countWords, dayKey, isSameDay } from './typingCalculations'

export function bestWpm(sessions = []) {
  return sessions.length ? Math.max(...sessions.map((s) => s.wpm || 0)) : 0
}

export function averageWpm(sessions = []) {
  if (!sessions.length) return 0
  return Math.round(sessions.reduce((a, s) => a + (s.wpm || 0), 0) / sessions.length)
}

export function recentAverageWpm(sessions = [], n = 10) {
  return averageWpm(sessions.slice(0, n))
}

export function averageAccuracy(sessions = []) {
  if (!sessions.length) return 0
  return Math.round(sessions.reduce((a, s) => a + (s.accuracy || 0), 0) / sessions.length)
}

export function totalWords(sessions = []) {
  return sessions.reduce((a, s) => a + (s.words || Math.floor((s.totalChars || 0) / 5)), 0)
}

export function totalMinutes(sessions = []) {
  return sessions.reduce((a, s) => a + (s.durationSec || 0), 0) / 60
}

export function todayMinutes(sessions = []) {
  const now = new Date()
  return sessions
    .filter((s) => isSameDay(s.date, now))
    .reduce((a, s) => a + (s.durationSec || 0), 0) / 60
}

export function calculateStreak(sessions = []) {
  if (!sessions.length) return 0
  const days = new Set(sessions.map((s) => dayKey(s.date)))
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let streak = 0
  const cursor = new Date(today)

  // Allow the streak to survive until today is over: start from today if
  // practiced today, otherwise from yesterday.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)

  while (days.has(dayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function longestStreak(sessions = []) {
  if (!sessions.length) return 0
  const days = [...new Set(sessions.map((s) => dayKey(s.date)))].sort()
  let best = 0
  let current = 0
  let prev = null
  for (const key of days) {
    const d = new Date(key + 'T00:00:00')
    if (prev && (d - prev) / 86400000 === 1) current += 1
    else current = 1
    best = Math.max(best, current)
    prev = d
  }
  return best
}

export function filterSessions(sessions = [], days = 7) {
  if (days === 'all') return sessions
  const cutoff = Date.now() - days * 86400000
  return sessions.filter((s) => new Date(s.date).getTime() >= cutoff)
}

export function buildChartData(sessions = [], days = 7) {
  const n = days === 'all' ? Math.min(30, Math.max(7, sessions.length)) : days
  const list = sessions
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
  const result = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const key = dayKey(d)
    const daySessions = list.filter((s) => dayKey(s.date) === key)
    result.push({
      date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      fullDate: key,
      wpm: daySessions.length ? Math.round(daySessions.reduce((a, s) => a + s.wpm, 0) / daySessions.length) : 0,
      accuracy: daySessions.length ? Math.round(daySessions.reduce((a, s) => a + s.accuracy, 0) / daySessions.length) : 0,
      tests: daySessions.length,
      minutes: Math.round((daySessions.reduce((a, s) => a + (s.durationSec || 0), 0) / 60) * 10) / 10,
    })
  }
  return result
}

export function buildWpmTrend(sessions = [], days = 7) {
  const filtered = filterSessions(sessions, days).slice().sort((a, b) => new Date(a.date) - new Date(b.date))
  return filtered.map((s, i) => ({
    index: i + 1,
    date: new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    wpm: s.wpm,
    accuracy: s.accuracy,
    raw: s.rawWpm,
  }))
}

export function sessionWords(session) {
  return session.words || countWords(session.text || '') || Math.floor((session.totalChars || 0) / 5)
}
