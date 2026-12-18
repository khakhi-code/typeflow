export const NUMBER_DIFFICULTIES = {
  easy: { label: 'Easy', min: 1, max: 3, digits: 'Short numbers' },
  medium: { label: 'Medium', min: 6, max: 10, digits: '6–10 digits' },
  hard: { label: 'Hard', min: 12, max: 20, digits: 'Long sequences' },
  expert: { label: 'Expert', min: 25, max: 40, digits: 'Mixed sequences' },
}

export const NUMBER_KINDS = [
  { id: 'individual', label: 'Individual numbers', hint: 'Short numbers typed one at a time' },
  { id: 'sequences', label: 'Long sequences', hint: 'Unbroken runs of digits' },
  { id: 'multiple', label: 'Multiple numbers', hint: 'Numbers separated by spaces' },
  { id: 'decimals', label: 'Decimal numbers', hint: 'Numbers with decimal points' },
  { id: 'phone', label: 'Phone numbers', hint: 'Phone-number style formatting' },
  { id: 'paragraph', label: 'Numeric paragraph', hint: 'Realistic mixed numeric text' },
]

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function digits(n) {
  let out = ''
  for (let i = 0; i < n; i++) out += randInt(0, 9)
  return out
}

export function generateNumberToken(difficulty = 'medium', kind = 'individual', customLength) {
  const d = NUMBER_DIFFICULTIES[difficulty] || NUMBER_DIFFICULTIES.medium
  let len = customLength ? Number(customLength) : randInt(d.min, d.max)
  len = Math.max(1, Math.min(len, 80))

  switch (kind) {
    case 'individual':
      return digits(len)
    case 'sequences':
      return digits(Math.max(len, d.max * 2))
    case 'decimals':
      return `${digits(Math.max(2, Math.floor(len / 2)))}.${digits(Math.max(2, Math.floor(len / 2)))}`
    case 'phone':
      return `${digits(3)}-${digits(3)}-${digits(4)}`
    case 'paragraph':
      return `${digits(randInt(2, 4))},${digits(3)} ${digits(randInt(3, 5))}.${digits(2)} ${digits(4)}% ${digits(3)}-${digits(4)}`
    case 'multiple':
    default:
      return digits(len)
  }
}

export function generateNumbers({ difficulty = 'medium', kind = 'individual', count = 20, customLength } = {}) {
  const out = []
  for (let i = 0; i < count; i++) {
    out.push(generateNumberToken(difficulty, kind, customLength))
  }
  return out.join(' ')
}

export function generateNumberText(options) {
  return generateNumbers(options)
}
