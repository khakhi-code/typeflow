// Standard typing calculations. One "word" is 5 characters.

export function calculateWpm(correctChars, elapsedMs) {
  if (!elapsedMs || elapsedMs <= 0) return 0
  const minutes = elapsedMs / 60000
  return Math.round((correctChars / 5) / minutes)
}

export function calculateRawWpm(totalChars, elapsedMs) {
  if (!elapsedMs || elapsedMs <= 0) return 0
  const minutes = elapsedMs / 60000
  return Math.round((totalChars / 5) / minutes)
}

export function calculateAccuracy(correctChars, totalTyped) {
  if (!totalTyped || totalTyped <= 0) return 100
  return Math.max(0, Math.min(100, Math.round((correctChars / totalTyped) * 100)))
}

export function calculateConsistency(wpmHistory = []) {
  const values = wpmHistory.map((p) => p.wpm).filter((v) => Number.isFinite(v) && v > 0)
  if (values.length < 2) return 100
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  if (mean === 0) return 100
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length
  const std = Math.sqrt(variance)
  return Math.max(0, Math.min(100, Math.round(100 - (std / mean) * 100)))
}

export function countWords(text = '') {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function countCharacters(text = '') {
  return text.length
}

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  if (m === 0) return `${s}s`
  return `${m}m ${rem.toString().padStart(2, '0')}s`
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function isSameDay(a, b) {
  if (!a || !b) return false
  const da = new Date(a)
  const db = new Date(b)
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate()
}

export function dayKey(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
