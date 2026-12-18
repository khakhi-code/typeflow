let ctx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq, duration = 0.03, type = 'sine', volume = 0.06) {
  const audio = getCtx()
  if (!audio) return
  try {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(volume, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + duration)
  } catch {
    /* audio is purely decorative */
  }
}

export function playKeySound(correct = true) {
  tone(correct ? 620 + Math.random() * 80 : 180, 0.025, 'triangle', correct ? 0.045 : 0.07)
}

export function playErrorSound() {
  tone(150, 0.06, 'sawtooth', 0.05)
}

export function playCountdownSound(last = false) {
  tone(last ? 880 : 520, last ? 0.12 : 0.06, 'sine', 0.05)
}

export function playFinishSound() {
  tone(660, 0.09, 'sine', 0.05)
  setTimeout(() => tone(990, 0.14, 'sine', 0.05), 90)
}
