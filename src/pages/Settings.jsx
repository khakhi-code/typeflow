import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Database, Monitor, SlidersHorizontal, Volume2, X } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useStore } from '../store/useStore'
import { clearAll } from '../utils/storage'

function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`toggle ${checked ? 'is-on' : ''}`}>
      <span className="toggle-knob" />
    </button>
  )
}

function Row({ title, description, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4 last:border-0">
      <div className="min-w-0 max-w-md">
        <div className="text-sm font-medium text-ink">{title}</div>
        {description && <div className="mt-1 text-xs leading-relaxed text-muted">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-2 flex items-center gap-2">
        <Icon size={17} className="text-gold" />
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
      </div>
      <p className="mb-3 text-xs text-muted">{description}</p>
      {children}
    </section>
  )
}

export default function Settings() {
  useSEO({ title: 'Settings — Customise Your Typing Experience | TYPEFLOW', description: 'Personalise TYPEFLOW: theme, typing font, caret style, sounds, live stats, test defaults and data management.' })
  const settings = useStore((s) => s.settings)
  const setSetting = useStore((s) => s.setSetting)
  const resetAll = useStore((s) => s.resetAll)
  const [confirm, setConfirm] = useState(false)

  const set = (key) => (value) => setSetting(key, value)
  const segments = (key, options) => (
    <div className="segmented">
      {options.map((o) => {
        const val = typeof o === 'object' ? o.id : o
        const label = typeof o === 'object' ? o.label : o
        return <button key={val} type="button" className={`chip ${settings[key] === val ? 'is-active' : ''}`} onClick={() => set(key)(val)}>{label}</button>
      })}
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <Section icon={Monitor} title="Appearance" description="A calm interface that stays comfortable during long sessions.">
        <Row title="Theme" description="Dark is the default. Light is easy on the eyes in bright rooms.">{segments('theme', [{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }])}</Row>
        <Row title="Typing font size" description={`${settings.fontSize}px — adjust until the text feels effortless to read.`}>
          <div className="flex items-center gap-3">
            <input type="range" min="16" max="40" value={settings.fontSize} onChange={(e) => set('fontSize')(Number(e.target.value))} className="range" aria-label="Typing font size" />
            <span className="w-10 text-right font-mono text-sm text-gold">{settings.fontSize}</span>
          </div>
        </Row>
        <Row title="Typing font" description="Monospace makes character alignment clearer. Sans feels more natural for prose.">{segments('fontFamily', [{ id: 'mono', label: 'Monospace' }, { id: 'sans', label: 'Sans serif' }])}</Row>
        <Row title="Typing area width" description="How wide the text column should be.">{segments('areaWidth', [{ id: 'narrow', label: 'Narrow' }, { id: 'medium', label: 'Medium' }, { id: 'wide', label: 'Wide' }, { id: 'full', label: 'Full' }])}</Row>
        <Row title="Caret style" description="The indicator for the next character.">{segments('caretStyle', [{ id: 'block', label: 'Block' }, { id: 'line', label: 'Line' }, { id: 'underline', label: 'Underline' }])}</Row>
        <Row title="Correct character colour" description="Subtle colour for every correctly typed character.">{segments('correctColor', [{ id: 'green', label: 'Green' }, { id: 'gold', label: 'Gold' }, { id: 'indigo', label: 'Indigo' }, { id: 'blue', label: 'Blue' }])}</Row>
      </Section>

      <Section icon={Volume2} title="Sound" description="All sounds are generated locally and stay subtle.">
        <Row title="Sound effects" description="Master switch for all typing sounds."><Toggle checked={settings.soundEnabled} onChange={set('soundEnabled')} label="Sound effects" /></Row>
        <Row title="Keypress sounds" description="A soft click for each key. Wrong keys sound deeper."><Toggle checked={settings.keySounds} onChange={set('keySounds')} label="Keypress sounds" /></Row>
        <Row title="Countdown sounds" description="A gentle cue in the final three seconds of a timed test."><Toggle checked={settings.countdownSounds} onChange={set('countdownSounds')} label="Countdown sounds" /></Row>
      </Section>

      <Section icon={SlidersHorizontal} title="Typing experience" description="Fine-tune what you see while you type.">
        <Row title="Live WPM" description="Show words per minute while the test is running."><Toggle checked={settings.showLiveWpm} onChange={set('showLiveWpm')} label="Live WPM" /></Row>
        <Row title="Live accuracy" description="Show accuracy percentage in real time."><Toggle checked={settings.showLiveAccuracy} onChange={set('showLiveAccuracy')} label="Live accuracy" /></Row>
        <Row title="Smooth scrolling" description="Animate the text as the active line moves. Turn off for maximum responsiveness."><Toggle checked={settings.smoothScrolling} onChange={set('smoothScrolling')} label="Smooth scrolling" /></Row>
        <Row title="Restart shortcut" description="Tab + Enter restarts a test. Escape always resets.">{segments('restartShortcut', [{ id: 'tabEnter', label: 'Tab + Enter' }, { id: 'escape', label: 'Escape only' }])}</Row>
      </Section>

      <Section icon={Database} title="Defaults & data" description="Preferences and all progress are stored in your browser.">
        <Row title="Default test mode" description="Used when you open the Typing Test page.">{segments('defaultMode', [{ id: 'time', label: 'Time' }, { id: 'words', label: 'Words' }])}</Row>
        <Row title="Default duration" description="Seconds for a timed test.">{segments('defaultDuration', [15, 30, 60, 120])}</Row>
        <Row title="Daily goal" description="Minutes of typing you want to complete each day.">
          <input className="input w-24" type="number" min="1" max="480" value={settings.dailyGoalMinutes} onChange={(e) => set('dailyGoalMinutes')(Number(e.target.value))} aria-label="Daily goal in minutes" />
        </Row>
        <Row title="Reset all data" description="Permanently deletes sessions, achievements, lesson progress, saved texts and settings from this browser.">
          <button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}><AlertTriangle size={15} /> Reset data</button>
        </Row>
      </Section>

      {confirm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setConfirm(false)}>
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink">Reset everything?</h3>
              <button type="button" className="icon-btn" onClick={() => setConfirm(false)} aria-label="Cancel"><X size={18} /></button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">This cannot be undone. Your typing history, personal bests, achievements, lessons and custom texts will be erased from this browser.</p>
            <div className="mt-6 flex gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={() => { clearAll(); resetAll(); setConfirm(false) }}>Yes, reset all data</button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
