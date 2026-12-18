import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const safeStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      // Ignore storage quota / private mode errors so typing never breaks.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      // Ignore
    }
  },
}

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  fontSize: 24,
  fontFamily: 'mono',
  areaWidth: 'medium',
  caretStyle: 'block',
  correctColor: 'green',
  soundEnabled: false,
  keySounds: true,
  countdownSounds: true,
  showLiveWpm: true,
  showLiveAccuracy: true,
  defaultDuration: 30,
  defaultMode: 'time',
  restartShortcut: 'tabEnter',
  smoothScrolling: true,
  dailyGoalMinutes: 20,
}

export const useStore = create(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      sessions: [],
      achievements: [],
      lessonProgress: {},
      customTexts: [],
      dailyGoal: { minutes: 20, history: {} },
      pendingGuestMigration: null,
      cloudSyncError: null,
      liveWpm: null,
      sidebarCollapsed: false,

      setPendingGuestMigration: (pendingGuestMigration) => set({ pendingGuestMigration }),
      setCloudSyncError: (cloudSyncError) => set({ cloudSyncError }),
      setLiveWpm: (liveWpm) => set({ liveWpm }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      setSetting: (key, value) =>
        set((s) => ({ settings: { ...s.settings, [key]: value } })),

      addSession: (session) => set((s) => ({ sessions: [session, ...s.sessions].slice(0, 2000) })),

      unlockAchievements: (ids) =>
        set((s) => ({ achievements: [...new Set([...s.achievements, ...ids])] })),

      completeLesson: (id, result) =>
        set((s) => {
          const prev = s.lessonProgress[id]
          const best = {
            completed: true,
            stars: Math.max(prev?.stars || 0, result.stars),
            wpm: Math.max(prev?.wpm || 0, result.wpm),
            accuracy: Math.max(prev?.accuracy || 0, result.accuracy),
            attempts: (prev?.attempts || 0) + 1,
            lastAt: new Date().toISOString(),
          }
          return { lessonProgress: { ...s.lessonProgress, [id]: best } }
        }),

      saveCustomText: (text) =>
        set((s) => ({
          customTexts: [
            { id: Date.now(), text, createdAt: new Date().toISOString() },
            ...s.customTexts,
          ].slice(0, 50),
        })),

      removeCustomText: (id) =>
        set((s) => ({ customTexts: s.customTexts.filter((t) => t.id !== id) })),

      setDailyGoal: (minutes) =>
        set((s) => ({ dailyGoal: { ...s.dailyGoal, minutes } })),

      hydrate: (data = {}) => set((s) => ({ ...s, ...data })),

      resetAll: () =>
        set({
          settings: DEFAULT_SETTINGS,
          sessions: [],
          achievements: [],
          lessonProgress: {},
          customTexts: [],
          dailyGoal: { minutes: 20, history: {} },
        }),
    }),
    {
      name: 'typeflow-store',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({
        settings: s.settings,
        sessions: s.sessions,
        achievements: s.achievements,
        lessonProgress: s.lessonProgress,
        customTexts: s.customTexts,
        dailyGoal: s.dailyGoal,
        sidebarCollapsed: s.sidebarCollapsed,
      }),
    }
  )
)
