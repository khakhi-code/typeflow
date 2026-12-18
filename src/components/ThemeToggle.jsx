import { Moon, Sun } from 'lucide-react'
import { useStore } from '../store/useStore'

export default function ThemeToggle() {
  const theme = useStore((s) => s.settings.theme)
  const setSetting = useStore((s) => s.setSetting)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setSetting('theme', isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
