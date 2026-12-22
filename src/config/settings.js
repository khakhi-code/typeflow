// Shared with the static blog theme script so both the app and blog read and
// write the same localStorage store without drifting apart.
export const STORE_KEY = 'typeflow-store'
export const STORE_VERSION = 1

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
