import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { marked } from 'marked'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const projectRoot = path.resolve(__dirname, '..', '..')
export const contentDir = path.join(projectRoot, 'content', 'blog')

const REQUIRED_FIELDS = ['title', 'description', 'slug', 'date', 'keyword']
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function fail(file, message) {
  throw new Error(`[blog] ${file}: ${message}`)
}

function normalizeDate(value, file) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  const date = String(value || '').trim()
  if (!DATE_RE.test(date)) fail(file, 'date must use YYYY-MM-DD format')
  const parsed = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    fail(file, `date "${date}" is not a real calendar date`)
  }
  return date
}

function normalizeTags(value) {
  if (!value) return []
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean)
  return String(value).split(',').map((tag) => tag.trim()).filter(Boolean)
}

function normalizeHref(value, file) {
  const href = String(value || '/typing-test').trim()
  if (!href.startsWith('/') && !/^https?:\/\//i.test(href) && !href.startsWith('mailto:')) {
    fail(file, 'ctaHref must be an internal path (starting with /) or a full URL')
  }
  return href
}

export function formatDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

export function readingMinutes(markdown) {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~|\-()[\]{}]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function renderMarkdown(markdown, file) {
  if (/^#\s+/m.test(markdown)) {
    fail(file, 'do not use an H1 (#) inside the Markdown body; the post title is rendered as the only H1')
  }
  if (/<h1[\s>]/i.test(markdown)) {
    fail(file, 'do not add an <h1> inside the Markdown body')
  }
  if (/<script[\s>]/i.test(markdown)) {
    fail(file, 'raw <script> tags are not allowed in Markdown')
  }

  const html = marked.parse(markdown, { gfm: true, breaks: false, async: false })
  return String(html)
    .replace(/<table>/g, '<div class="blog-table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
}

function parsePost(filePath) {
  const fileName = path.basename(filePath)
  const raw = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(raw)

  for (const field of REQUIRED_FIELDS) {
    if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') {
      fail(fileName, `missing required frontmatter field "${field}"`)
    }
  }

  const title = String(data.title).trim()
  const description = String(data.description).trim()
  const slug = String(data.slug).trim()
  const keyword = String(data.keyword).trim()
  const date = normalizeDate(data.date, fileName)

  if (!SLUG_RE.test(slug)) {
    fail(fileName, 'slug must be lowercase words separated by hyphens (for example: my-post-slug)')
  }
  if (title.length > 70) {
    fail(fileName, 'title is longer than 70 characters; keep the SEO title concise')
  }
  if (description.length > 170) {
    fail(fileName, 'description is longer than 170 characters; keep the meta description concise')
  }

  const body = content.trim()
  if (!body) fail(fileName, 'post body is empty')

  const keywordSlug = keyword.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!keywordSlug) fail(fileName, 'keyword must contain letters or numbers')
  if (!title.toLowerCase().includes(keyword.toLowerCase())) {
    fail(fileName, `title must contain the target keyword "${keyword}"`)
  }
  if (!description.toLowerCase().includes(keyword.toLowerCase())) {
    fail(fileName, `description must contain the target keyword "${keyword}"`)
  }
  if (!slug.includes(keywordSlug)) {
    fail(fileName, `slug must contain the keyword slug "${keywordSlug}"`)
  }

  const intro = body.split(/\n\s*\n/)[0] || ''
  if (!intro.toLowerCase().includes(keyword.toLowerCase())) {
    fail(fileName, `intro paragraph must contain the target keyword "${keyword}"`)
  }

  const ctaHref = normalizeHref(data.ctaHref, fileName)
  const bodyLinks = [
    ...body.matchAll(/\]\((\/[^)\s]+)\)/g),
    ...body.matchAll(/<a\s[^>]*href="(\/[^"]+)"/gi),
  ].map((match) => match[1])
  const internalLinks = new Set([...bodyLinks, ...(ctaHref.startsWith('/') ? [ctaHref] : [])])
  if (internalLinks.size < 2 || internalLinks.size > 3) {
    fail(fileName, `include 2-3 internal links in total (body links plus the CTA); found ${internalLinks.size}`)
  }

  const isLesson = ctaHref.startsWith('/lessons')
  const ctaLabel = String(data.ctaLabel || (isLesson ? 'Start this lesson' : 'Take a typing test')).trim()
  const ctaTitle = String(data.ctaTitle || (isLesson ? 'Practice this in a lesson' : 'Ready to practise?')).trim()
  const ctaText = String(
    data.ctaText ||
      (isLesson
        ? 'Follow the guided touch typing lessons on TypeFlow and build the right habits step by step.'
        : 'Take a timed typing test on TypeFlow and check your WPM, accuracy, and consistency.')
  ).trim()

  return {
    title,
    description,
    slug,
    date,
    dateLabel: formatDate(date),
    updated: data.updated ? normalizeDate(data.updated, fileName) : date,
    keyword,
    tags: normalizeTags(data.tags),
    ctaHref,
    ctaLabel,
    ctaTitle,
    ctaText,
    readingMinutes: readingMinutes(body),
    html: renderMarkdown(body, fileName),
    sourceFile: fileName,
  }
}

export function loadPosts(dir = contentDir) {
  if (!fs.existsSync(dir)) return []

  const files = fs
    .readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith('.md'))
    .sort()

  const posts = files.map((name) => parsePost(path.join(dir, name)))

  for (const [field, getValue] of [
    ['slug', (post) => post.slug],
    ['title', (post) => post.title.toLowerCase()],
    ['description', (post) => post.description.toLowerCase()],
    ['keyword', (post) => post.keyword.toLowerCase()],
  ]) {
    const values = new Map()
    for (const post of posts) {
      const value = getValue(post)
      if (values.has(value)) {
        throw new Error(
          `[blog] duplicate ${field} "${getValue(post)}" in ${values.get(value)} and ${post.sourceFile}. Each post must have a unique ${field}.`
        )
      }
      values.set(value, post.sourceFile)
    }
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

export function relatedPosts(post, posts, limit = 2) {
  const tags = new Set(post.tags.map((tag) => tag.toLowerCase()))
  return posts
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      const sharedTags = candidate.tags.filter((tag) => tags.has(tag.toLowerCase())).length
      const sameCta = candidate.ctaHref === post.ctaHref ? 1 : 0
      return { candidate, score: sharedTags * 2 + sameCta }
    })
    .sort((a, b) => b.score - a.score || b.candidate.date.localeCompare(a.candidate.date))
    .slice(0, limit)
    .map(({ candidate }) => candidate)
}
