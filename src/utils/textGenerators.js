import {
  COMMON_WORDS, DIFFICULT_WORDS, LONG_WORDS, MISSPELLED_WORDS,
  CAPITALIZATION_WORDS, PROGRAMMING_WORDS, SPECIAL_CHARS,
  PUNCTUATION_SENTENCES, PARAGRAPHS, SENTENCES, pick, shuffle,
} from '../data/words'
import { QUOTES } from '../data/quotes'
import { generateNumbers } from '../data/numbers'

export const PRACTICE_CATEGORIES = [
  { id: 'common', label: 'Common English words', hint: 'Everyday vocabulary', icon: 'BookOpen' },
  { id: 'difficult', label: 'Difficult words', hint: 'Challenge your fingers', icon: 'Flame' },
  { id: 'long', label: 'Long words', hint: 'Build endurance', icon: 'MoveRight' },
  { id: 'misspelled', label: 'Frequently misspelled', hint: 'Fix bad habits', icon: 'SpellCheck' },
  { id: 'capitalization', label: 'Capitalization', hint: 'Shift key practice', icon: 'ArrowUp' },
  { id: 'punctuation', label: 'Punctuation', hint: 'Commas, quotes, marks', icon: 'Quote' },
  { id: 'sentences', label: 'Sentence practice', hint: 'Natural phrasing', icon: 'AlignLeft' },
  { id: 'paragraph', label: 'Paragraph practice', hint: 'Sustained focus', icon: 'Rows3' },
  { id: 'programming', label: 'Programming vocabulary', hint: 'Developer terms', icon: 'Code2' },
  { id: 'special', label: 'Special characters', hint: 'Symbols and signs', icon: 'Asterisk' },
  { id: 'numbers-symbols', label: 'Numbers & symbols', hint: 'Mixed data entry', icon: 'Hash' },
]

function wordsFromSentences(list, count) {
  const out = []
  while (out.length < count) {
    out.push(...pick(list).split(' '))
  }
  return out.slice(0, count).join(' ')
}

export function generateWords(category = 'common', count = 50) {
  const n = Math.max(5, count)
  switch (category) {
    case 'difficult':
      return shuffle(DIFFICULT_WORDS).slice(0, n % DIFFICULT_WORDS.length || n).join(' ')
    case 'long':
      return shuffle(LONG_WORDS).concat(shuffle(LONG_WORDS)).slice(0, n).join(' ')
    case 'misspelled':
      return shuffle(MISSPELLED_WORDS).concat(shuffle(MISSPELLED_WORDS)).slice(0, n).join(' ')
    case 'capitalization':
      return shuffle(CAPITALIZATION_WORDS).concat(shuffle(CAPITALIZATION_WORDS)).slice(0, n).join(' ')
    case 'programming':
      return shuffle(PROGRAMMING_WORDS).concat(shuffle(PROGRAMMING_WORDS)).slice(0, n).join(' ')
    case 'special':
      return shuffle(SPECIAL_CHARS).concat(shuffle(SPECIAL_CHARS)).slice(0, n).join(' ')
    case 'punctuation': {
      const out = []
      while (out.join(' ').split(' ').length < n) out.push(pick(PUNCTUATION_SENTENCES))
      return out.join(' ')
    }
    case 'sentences':
      return wordsFromSentences(SENTENCES, n)
    case 'paragraph':
      return wordsFromSentences(PARAGRAPHS, n)
    case 'numbers-symbols': {
      const out = []
      while (out.length < n) {
        out.push(String(Math.floor(Math.random() * 1000)), pick(SPECIAL_CHARS))
      }
      return out.slice(0, n).join(' ')
    }
    case 'common':
    default:
      return shuffle(COMMON_WORDS).concat(shuffle(COMMON_WORDS)).slice(0, n).join(' ')
  }
}

export function generateQuoteText(excludeText = '') {
  const pool = excludeText ? QUOTES.filter((quote) => quote.text !== excludeText) : QUOTES
  return pick(pool.length ? pool : QUOTES)
}

function countWords(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).length
}

function buildQuoteSequence({ minWords = 0, minQuotes = 1 } = {}) {
  const quotes = []
  let words = 0
  let previous = ''

  while (quotes.length < minQuotes || words < minWords) {
    const quote = generateQuoteText(previous)
    quotes.push(quote)
    words += countWords(quote.text)
    previous = quote.text
  }

  let cursor = 0
  const segments = quotes.map((quote, index) => {
    if (index > 0) cursor += 1
    const segment = { start: cursor, source: quote.author }
    cursor += quote.text.length
    return segment
  })

  return {
    text: quotes.map((quote) => quote.text).join(' '),
    source: quotes[0]?.author || '',
    segments,
    quotes,
  }
}

export function generateParagraphText() {
  return { text: pick(PARAGRAPHS), source: 'TYPEFLOW Practice Library' }
}

export function buildTestText(config = {}) {
  const {
    mode = 'time',
    source = 'words',
    category = 'common',
    wordCount = 25,
    duration = 30,
    customText = '',
    numbersDifficulty = 'medium',
    numberKind = 'individual',
    punctuation = false,
    numbers = false,
  } = config

  if (source === 'custom') return customText || 'Start typing your custom text here.'
  if (source === 'numbers') {
    return generateNumbers({ difficulty: numbersDifficulty, kind: numberKind, count: Math.max(wordCount, 20) })
  }
  if (source === 'quote') {
    // Quote tests chain quotes in one session. Words mode builds enough quotes
    // up front to reach the selected word count (at least two quotes); timed
    // and unlimited modes start with one quote and append the next on the fly.
    if (mode === 'words') {
      return buildQuoteSequence({ minWords: Math.max(1, Number(wordCount) || 25), minQuotes: 2 })
    }
    return buildQuoteSequence({ minQuotes: 1 })
  }
  if (source === 'paragraph') {
    const p = generateParagraphText()
    return { text: p.text, source: p.source }
  }

  let count = wordCount
  if (mode === 'time' || mode === 'unlimited') count = Math.max(120, (Number(duration) || 0) * 3)
  let text = generateWords(category, count)

  if (numbers || punctuation) {
    const extras = []
    if (numbers) extras.push(String(Math.floor(Math.random() * 10000)))
    if (punctuation) extras.push(pick(PUNCTUATION_SENTENCES))
    text = `${text} ${extras.join(' ')}`
  }
  return text
}

export function buildMoreText(config = {}) {
  const { source = 'words', category = 'common', punctuation = false, numbers = false, excludeQuote = '' } = config
  if (source === 'numbers') {
    return generateNumbers({ difficulty: config.numbersDifficulty || 'medium', kind: config.numberKind || 'individual', count: 30 })
  }
  if (source === 'quote') {
    const quote = generateQuoteText(excludeQuote)
    return { text: quote.text, source: quote.author }
  }
  let text = generateWords(category, 60)
  if (numbers || punctuation) {
    text += ` ${Math.floor(Math.random() * 10000)} ${pick(PUNCTUATION_SENTENCES)}`
  }
  return text
}
