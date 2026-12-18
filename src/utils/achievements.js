import { LESSONS } from '../data/lessons'

export const ACHIEVEMENTS = [
  { id: 'first-test', name: 'First Steps', description: 'Complete your first typing test.', icon: 'Sparkles', tier: 'Getting Started', test: (c) => c.sessions.length >= 1 },
  { id: 'tests-10', name: 'Getting Serious', description: 'Complete 10 typing tests.', icon: 'Repeat', tier: 'Getting Started', test: (c) => c.sessions.length >= 10 },
  { id: 'tests-100', name: 'Century Club', description: 'Complete 100 typing tests.', icon: 'Trophy', tier: 'Dedication', test: (c) => c.sessions.length >= 100 },
  { id: 'wpm-20', name: '20 WPM Club', description: 'Reach 20 words per minute.', icon: 'Gauge', tier: 'Speed', test: (c) => c.best >= 20 },
  { id: 'wpm-40', name: '40 WPM Club', description: 'Reach 40 words per minute.', icon: 'Zap', tier: 'Speed', test: (c) => c.best >= 40 },
  { id: 'wpm-60', name: '60 WPM Club', description: 'Reach 60 words per minute.', icon: 'Rocket', tier: 'Speed', test: (c) => c.best >= 60 },
  { id: 'wpm-80', name: '80 WPM Club', description: 'Reach 80 words per minute.', icon: 'Plane', tier: 'Speed', test: (c) => c.best >= 80 },
  { id: 'wpm-100', name: '100 WPM Club', description: 'Reach 100 words per minute.', icon: 'Crown', tier: 'Speed', test: (c) => c.best >= 100 },
  { id: 'accuracy-master', name: 'Accuracy Master', description: 'Finish a test with 99% accuracy or higher.', icon: 'Target', tier: 'Precision', test: (c) => c.sessions.some((s) => s.accuracy >= 99 && s.totalChars >= 50) },
  { id: 'streak-7', name: 'Seven Day Streak', description: 'Practice 7 days in a row.', icon: 'Flame', tier: 'Consistency', test: (c) => c.streak >= 7 },
  { id: 'streak-30', name: 'Thirty Day Streak', description: 'Practice 30 days in a row.', icon: 'CalendarDays', tier: 'Consistency', test: (c) => c.streak >= 30 },
  { id: 'number-ninja', name: 'Number Ninja', description: 'Reach 40 WPM in a numbers test.', icon: 'Hash', tier: 'Specialist', test: (c) => c.sessions.some((s) => (s.source === 'numbers' || s.mode === 'numbers') && s.wpm >= 40) },
  { id: 'punctuation-master', name: 'Punctuation Master', description: 'Reach 40 WPM with punctuation enabled.', icon: 'Quote', tier: 'Specialist', test: (c) => c.sessions.some((s) => s.punctuation && s.wpm >= 40) },
  { id: 'lesson-starter', name: 'Student', description: 'Complete your first lesson.', icon: 'BookOpen', tier: 'Learning', test: (c) => Object.keys(c.lessonProgress).length >= 1 },
  { id: 'lesson-master', name: 'Scholar', description: 'Complete every lesson in the course.', icon: 'GraduationCap', tier: 'Learning', test: (c) => Object.keys(c.lessonProgress).length >= LESSONS.length },
  { id: 'five-stars', name: 'Perfect Score', description: 'Earn five stars on any lesson.', icon: 'Star', tier: 'Learning', test: (c) => Object.values(c.lessonProgress).some((p) => p.stars >= 5) },
]

export function evaluateAchievements(ctx, unlocked = []) {
  const already = new Set(unlocked)
  const earned = []
  for (const a of ACHIEVEMENTS) {
    if (!already.has(a.id) && a.test(ctx)) earned.push(a.id)
  }
  return earned
}

export function achievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id)
}
