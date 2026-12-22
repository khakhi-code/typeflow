import fs from 'node:fs'
import path from 'node:path'
import { siteConfig } from '../../src/config/site.js'
import { loadPosts, projectRoot, relatedPosts } from './content.mjs'
import { absoluteUrl, escapeHtml, renderBlogIndex, renderBlogPost, renderNotFound } from './templates.mjs'

const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/typing-test', changefreq: 'weekly', priority: '0.9' },
  { path: '/lessons', changefreq: 'weekly', priority: '0.9' },
  { path: '/practice', changefreq: 'weekly', priority: '0.8' },
  { path: '/wpm-calculator', changefreq: 'monthly', priority: '0.8' },
  { path: '/how-to-improve-typing-speed', changefreq: 'monthly', priority: '0.8' },
  { path: '/touch-typing-guide', changefreq: 'monthly', priority: '0.8' },
  { path: '/numbers', changefreq: 'monthly', priority: '0.7' },
  { path: '/custom-text', changefreq: 'monthly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
]

function buildDate() {
  return new Date().toISOString().slice(0, 10)
}

export function renderSitemap(posts) {
  const today = buildDate()
  const latestPost = posts[0]?.updated || today
  const entries = [
    ...STATIC_ROUTES.map((route) => ({ ...route, lastmod: today })),
    { path: '/blog', lastmod: latestPost, changefreq: 'weekly', priority: '0.8' },
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastmod: post.updated,
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ]

  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeHtml(absoluteUrl(entry.path))}</loc>
    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

export function renderRobots() {
  return `User-agent: *
Allow: /
Disallow: /profile
Disallow: /settings
Disallow: /statistics
Disallow: /achievements
Disallow: /signin
Disallow: /signup
Disallow: /forgot-password
Disallow: /reset-password
Disallow: /auth/callback

Sitemap: ${absoluteUrl('/sitemap.xml')}
`
}

export function generateBlogAssets({ cssHref = '/assets/index.css' } = {}) {
  const posts = loadPosts()
  const assets = [
    { fileName: 'blog.html', source: renderBlogIndex(posts, { cssHref }) },
    ...posts.map((post) => ({
      fileName: `blog/${post.slug}.html`,
      source: renderBlogPost(post, relatedPosts(post, posts), { cssHref }),
    })),
    { fileName: 'sitemap.xml', source: renderSitemap(posts) },
    { fileName: 'robots.txt', source: renderRobots() },
    { fileName: '404.html', source: renderNotFound({ cssHref }) },
  ]
  return assets
}

function normalizePathname(url = '/') {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return null
  }
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, '')
  return pathname
}

function contentTypeFor(pathname) {
  if (pathname === '/sitemap.xml') return 'application/xml; charset=utf-8'
  if (pathname === '/robots.txt') return 'text/plain; charset=utf-8'
  return 'text/html; charset=utf-8'
}

export function blogPlugin() {
  let command = 'build'

  return {
    name: 'typeflow-blog',

    configResolved(config) {
      command = config.command
    },

    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteConfig.url)
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const pathname = normalizePathname(req.url)
        if (!pathname) return next()

        const isBlog = pathname === '/blog' || pathname.startsWith('/blog/')
        const isGeneratedFile = pathname === '/sitemap.xml' || pathname === '/robots.txt'
        if (!isBlog && !isGeneratedFile) return next()

        try {
          const posts = loadPosts()
          let status = 200
          let html = ''

          if (pathname === '/blog') {
            html = renderBlogIndex(posts, { cssHref: '/src/index.css' })
          } else if (pathname.startsWith('/blog/')) {
            const slug = pathname.slice('/blog/'.length)
            const post = posts.find((item) => item.slug === slug)
            if (post) {
              html = renderBlogPost(post, relatedPosts(post, posts), { cssHref: '/src/index.css' })
            } else {
              status = 404
              html = renderNotFound({ cssHref: '/src/index.css' })
            }
          } else if (pathname === '/sitemap.xml') {
            html = renderSitemap(posts)
          } else if (pathname === '/robots.txt') {
            html = renderRobots()
          }

          res.statusCode = status
          res.setHeader('Content-Type', contentTypeFor(pathname))
          res.setHeader('Cache-Control', 'no-store')
          res.end(req.method === 'HEAD' ? undefined : html)
        } catch (error) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(error instanceof Error ? error.message : String(error))
        }
      })
    },

    configurePreviewServer(server) {
      const distDir = path.resolve(projectRoot, 'dist')
      const sendHtml = (req, res, status, filePath) => {
        if (!fs.existsSync(filePath)) return false
        res.statusCode = status
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(filePath, 'utf8'))
        return true
      }

      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const pathname = normalizePathname(req.url)
        if (!pathname) return next()
        if (pathname !== '/blog' && !pathname.startsWith('/blog/')) return next()
        if (pathname.endsWith('.html')) return next()

        if (pathname === '/blog') {
          if (sendHtml(req, res, 200, path.join(distDir, 'blog.html'))) return
          return next()
        }

        const slug = pathname.slice('/blog/'.length)
        if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          const postFile = path.join(distDir, 'blog', `${slug}.html`)
          if (sendHtml(req, res, 200, postFile)) return
        }
        if (sendHtml(req, res, 404, path.join(distDir, '404.html'))) return
        next()
      })
    },

    generateBundle(_options, bundle) {
      if (command !== 'build') return
      const cssFile = Object.keys(bundle)
        .filter((fileName) => fileName.endsWith('.css'))
        .sort()[0]
      const cssHref = cssFile ? `/${cssFile}` : '/assets/index.css'

      for (const asset of generateBlogAssets({ cssHref })) {
        this.emitFile({ type: 'asset', fileName: asset.fileName, source: asset.source })
      }
    },
  }
}
