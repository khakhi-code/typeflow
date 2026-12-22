import { siteConfig } from '../../src/config/site.js'
import { DEFAULT_SETTINGS, STORE_KEY, STORE_VERSION } from '../../src/config/settings.js'

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function jsonForScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
}

export function absoluteUrl(pathname = '/') {
  const base = siteConfig.url.replace(/\/+$/, '')
  if (!pathname || pathname === '/') return `${base}/`
  return `${base}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

function externalAttrs(href) {
  return /^https?:\/\//i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
}

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23101113'/%3E%3Ctext x='32' y='44' font-size='40' font-family='Arial' font-weight='bold' text-anchor='middle' fill='%23E5B567'%3ET%3C/text%3E%3C/svg%3E"

const NAV_LINKS = [
  { href: '/typing-test', label: 'Typing Test', key: 'typing-test' },
  { href: '/lessons', label: 'Lessons', key: 'lessons' },
  { href: '/practice', label: 'Practice', key: 'practice' },
  { href: '/blog', label: 'Blog', key: 'blog' },
]

function themeToggle() {
  return `<button type="button" class="icon-btn theme-toggle !h-8 !w-8" data-theme-toggle aria-label="Switch to light theme" title="Light theme">
        <svg class="theme-icon theme-icon-sun" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <svg class="theme-icon theme-icon-moon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>`
}

function themeScript() {
  const key = jsonForScript(STORE_KEY)
  const defaults = jsonForScript(DEFAULT_SETTINGS)
  const version = jsonForScript(STORE_VERSION)
  return `<script>
    (function () {
      var KEY = ${key};
      var DEFAULTS = ${defaults};
      var VERSION = ${version};
      var root = document.documentElement;
      function readTheme() {
        try {
          var raw = window.localStorage.getItem(KEY);
          if (!raw) return 'dark';
          var parsed = JSON.parse(raw);
          var stored = parsed && parsed.state && parsed.state.settings && parsed.state.settings.theme;
          return stored === 'light' || stored === 'dark' ? stored : 'dark';
        } catch (error) {
          return 'dark';
        }
      }
      function applyTheme(theme) {
        var isDark = theme !== 'light';
        root.classList.toggle('dark', isDark);
        root.style.colorScheme = isDark ? 'dark' : 'light';
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', isDark ? '#101113' : '#F6F7F9');
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i += 1) {
          buttons[i].setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
          buttons[i].setAttribute('title', isDark ? 'Light theme' : 'Dark theme');
        }
      }
      function saveTheme(theme) {
        try {
          var raw = window.localStorage.getItem(KEY);
          var parsed = raw ? JSON.parse(raw) : null;
          if (!parsed || typeof parsed !== 'object') parsed = {};
          if (!parsed.state || typeof parsed.state !== 'object') parsed.state = {};
          var settings = parsed.state.settings && typeof parsed.state.settings === 'object' ? parsed.state.settings : {};
          parsed.state.settings = Object.assign({}, DEFAULTS, settings, { theme: theme });
          if (!parsed.version) parsed.version = VERSION;
          window.localStorage.setItem(KEY, JSON.stringify(parsed));
        } catch (error) {
          // Ignore storage errors (private mode / quota) and keep the visual theme.
        }
      }
      function sync() {
        applyTheme(readTheme());
      }
      applyTheme(readTheme());
      document.addEventListener('DOMContentLoaded', sync);
      window.addEventListener('pageshow', sync);
      window.addEventListener('storage', function (event) {
        if (event.key === KEY) sync();
      });
      document.addEventListener('click', function (event) {
        var target = event.target;
        var button = target && target.closest ? target.closest('[data-theme-toggle]') : null;
        if (!button) return;
        var next = root.classList.contains('dark') ? 'light' : 'dark';
        applyTheme(next);
        saveTheme(next);
      });
    })();
  </script>`
}

function siteHeader({ active = 'blog' } = {}) {
  const links = NAV_LINKS.map((link) => {
    const isActive = link.key === active
    return `<a href="${link.href}" class="rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
      isActive ? 'bg-gold/10 text-gold' : 'text-muted hover:bg-elevated hover:text-ink'
    }"${isActive ? ' aria-current="page"' : ''}>${link.label}</a>`
  }).join('')

  return `<header class="topbar">
  <div class="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3">
    <a href="/" class="flex items-center gap-2 rounded-lg px-1 py-1 transition-opacity hover:opacity-90 sm:gap-3" aria-label="TYPEFLOW home">
      <span class="brand-mark">T</span>
      <span class="leading-none">
        <span class="block text-[17px] font-extrabold tracking-tight text-ink">TYPE<span class="text-gold">FLOW</span></span>
        <span class="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:block">Typing, refined.</span>
      </span>
    </a>
    <nav class="hidden items-center gap-1 md:flex" aria-label="Main navigation">${links}</nav>
    <div class="flex items-center gap-1.5 sm:gap-2">
      <a href="/blog" class="btn btn-ghost btn-sm md:hidden"${active === 'blog' ? ' aria-current="page"' : ''}>Blog</a>
      ${themeToggle()}
      <a href="/typing-test" class="btn btn-primary btn-sm !px-2.5 sm:!px-3" aria-label="Start typing test" title="Start typing test">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
        <span class="hidden sm:inline">Start typing</span>
      </a>
    </div>
  </div>
</header>`
}

function siteFooter() {
  const year = new Date().getFullYear()
  const credit = `Built by ${siteConfig.author}, hire me for web development`
  return `<footer class="mt-16 border-t border-line bg-surface/50 px-4 py-8 sm:px-6 lg:px-10">
  <div class="mx-auto flex w-full max-w-[1120px] flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
    <div>
      <div class="text-sm font-extrabold tracking-tight text-ink">TYPE<span class="text-gold">FLOW</span></div>
      <p class="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">Free online typing speed tests, touch typing lessons, and practice drills. Accessible without registration.</p>
    </div>
    <div class="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
      <div class="space-y-2">
        <div class="font-semibold text-ink">Typing Tools</div>
        <ul class="space-y-1.5 text-muted">
          <li><a href="/typing-test" class="hover:text-gold">Typing Speed Test</a></li>
          <li><a href="/practice" class="hover:text-gold">Typing Practice</a></li>
          <li><a href="/lessons" class="hover:text-gold">Typing Lessons</a></li>
          <li><a href="/numbers" class="hover:text-gold">Numbers Practice</a></li>
          <li><a href="/custom-text" class="hover:text-gold">Custom Text</a></li>
          <li><a href="/wpm-calculator" class="hover:text-gold">WPM Calculator</a></li>
        </ul>
      </div>
      <div class="space-y-2">
        <div class="font-semibold text-ink">Learn</div>
        <ul class="space-y-1.5 text-muted">
          <li><a href="/blog" class="hover:text-gold">Blog</a></li>
          <li><a href="/how-to-improve-typing-speed" class="hover:text-gold">How to Improve Speed</a></li>
          <li><a href="/touch-typing-guide" class="hover:text-gold">Touch Typing Guide</a></li>
        </ul>
      </div>
      <div class="space-y-2">
        <div class="font-semibold text-ink">Company &amp; Legal</div>
        <ul class="space-y-1.5 text-muted">
          <li><a href="/about" class="hover:text-gold">About Us</a></li>
          <li><a href="/contact" class="hover:text-gold">Contact Us</a></li>
          <li><a href="/privacy-policy" class="hover:text-gold">Privacy Policy</a></li>
          <li><a href="/terms" class="hover:text-gold">Terms of Service</a></li>
        </ul>
      </div>
    </div>
  </div>
  <div class="mx-auto mt-8 flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-[11px] text-muted">
    <span>&copy; ${year} TYPEFLOW. All rights reserved.</span>
    <a href="${escapeHtml(siteConfig.contactUrl)}" class="font-medium transition-colors hover:text-gold" rel="noopener noreferrer">${escapeHtml(credit)}</a>
  </div>
</footer>`
}

function layout({
  title,
  description,
  canonical,
  ogType = 'website',
  publishedTime,
  modifiedTime,
  keywords,
  schemas = [],
  body,
  active = 'blog',
  cssHref,
  noindex = false,
}) {
  const fullTitle = title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`
  const schemaTags = schemas
    .filter(Boolean)
    .map((schema) => `<script type="application/ld+json">${jsonForScript(schema)}</script>`)
    .join('\n    ')

  const articleMeta = [
    ogType === 'article' && publishedTime ? `<meta property="article:published_time" content="${escapeHtml(publishedTime)}" />` : '',
    ogType === 'article' && modifiedTime ? `<meta property="article:modified_time" content="${escapeHtml(modifiedTime)}" />` : '',
    ogType === 'article' && keywords ? `<meta property="article:tag" content="${escapeHtml(keywords)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ')

  return `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#101113" />
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" />` : ''}
    <meta name="author" content="${escapeHtml(siteConfig.author)}" />
    <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:site_name" content="${escapeHtml(siteConfig.name)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:title" content="${escapeHtml(fullTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    ${articleMeta}
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <link rel="icon" href="${FAVICON}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
    ${themeScript()}
    <link rel="stylesheet" href="${escapeHtml(cssHref)}" />
    ${schemaTags}
  </head>
  <body>
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#17130c]">Skip to content</a>
    <div class="flex min-h-screen flex-col bg-bg text-ink">
      ${siteHeader({ active })}
      <main id="main" class="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
${body}
      </main>
      ${siteFooter()}
    </div>
  </body>
</html>
`
}

function postCard(post) {
  return `<article class="card card-hover flex h-full flex-col p-5 sm:p-6">
  <div class="flex flex-wrap items-center gap-2 text-[11px] text-muted">
    <span class="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold leading-relaxed text-gold">${escapeHtml(post.keyword)}</span>
    <span aria-hidden="true">&middot;</span>
    <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.dateLabel)}</time>
  </div>
  <h3 class="mt-3 text-lg font-bold leading-snug tracking-tight text-ink">
    <a href="/blog/${escapeHtml(post.slug)}" class="transition-colors hover:text-gold">${escapeHtml(post.title)}</a>
  </h3>
  <p class="mt-2 flex-1 text-sm leading-relaxed text-muted">${escapeHtml(post.description)}</p>
  <div class="mt-4 flex items-center justify-between gap-3">
    <span class="text-xs text-muted">${escapeHtml(post.readingMinutes)} min read</span>
    <a href="/blog/${escapeHtml(post.slug)}" class="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline" aria-label="Read guide: ${escapeHtml(post.title)}">Read guide <span aria-hidden="true">&rarr;</span></a>
  </div>
</article>`
}

export function renderBlogIndex(posts, { cssHref }) {
  const description =
    'Practical typing guides for Pakistani job seekers and anyone who wants faster, cleaner typing. Practice plans, WPM tips, and TypeFlow drills.'
  const canonical = absoluteUrl('/blog')

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${siteConfig.name} Blog`,
    description,
    url: canonical,
    inLanguage: 'en',
    publisher: { '@type': 'Organization', name: siteConfig.name, url: absoluteUrl('/') },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.date,
      dateModified: post.updated,
      keywords: post.keyword,
      author: { '@type': 'Person', name: siteConfig.author },
    })),
  }

  const list = posts.length
    ? `<div class="grid gap-4 md:grid-cols-2">${posts.map(postCard).join('\n')}</div>`
    : `<div class="card flex flex-col items-start gap-3 p-6 sm:p-8">
  <h2 class="text-lg font-bold text-ink">The first guide is on its way</h2>
  <p class="max-w-2xl text-sm leading-relaxed text-muted">New typing guides will appear here. In the meantime, take a typing test or start with Lesson 1.</p>
  <div class="flex flex-wrap gap-3">
    <a href="/typing-test" class="btn btn-primary btn-sm">Take a typing test</a>
    <a href="/lessons/1" class="btn btn-secondary btn-sm">Start Lesson 1</a>
  </div>
</div>`

  const body = `<section class="hero-panel">
  <div class="hero-glow"></div>
  <div class="relative">
    <div class="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-[11px] font-medium text-muted">
      <span class="h-1.5 w-1.5 rounded-full bg-gold"></span>
      TYPEFLOW Blog
    </div>
    <h1 class="mt-5 max-w-3xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">Typing guides for tests, jobs and faster typing</h1>
    <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Plain-English guides for Pakistani job seekers and anyone who wants faster, cleaner typing. Every guide gives you a practice plan you can start on TypeFlow.</p>
    <div class="mt-6 flex flex-wrap gap-3">
      <a href="/typing-test" class="btn btn-primary">Start a typing test</a>
      <a href="/lessons" class="btn btn-secondary">Browse lessons</a>
    </div>
  </div>
</section>

<section class="mt-8" aria-labelledby="latest-guides">
  <div class="mb-4 flex flex-wrap items-end justify-between gap-2">
    <div>
      <h2 id="latest-guides" class="text-lg font-semibold tracking-tight text-ink">Latest guides</h2>
      <p class="mt-1 text-xs text-muted">${posts.length} ${posts.length === 1 ? 'article' : 'articles'} on typing tests, practice and speed</p>
    </div>
  </div>
  ${list}
</section>`

  return layout({
    title: `Typing Guides & Practice Tips | ${siteConfig.name} Blog`,
    description,
    canonical,
    keywords: 'typing test tips, typing practice guides, WPM improvement, data entry typing test',
    schemas: [schema],
    body,
    active: 'blog',
    cssHref,
  })
}

export function renderBlogPost(post, related, { cssHref }) {
  const canonical = absoluteUrl(`/blog/${post.slug}`)
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: 'en',
    keywords: post.keyword,
    author: {
      '@type': 'Person',
      name: siteConfig.author,
      url: absoluteUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: absoluteUrl('/'),
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    url: canonical,
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
    ],
  }

  const relatedBlock = related.length
    ? `<div class="grid gap-4 sm:grid-cols-2">${related.map(postCard).join('\n')}</div>`
    : `<div class="card p-5 sm:p-6">
  <p class="text-sm leading-relaxed text-muted">More typing guides are on the way. Browse the blog for new articles or start a typing test in the meantime.</p>
  <div class="mt-4 flex flex-wrap gap-3">
    <a href="/blog" class="btn btn-secondary btn-sm">All guides</a>
    <a href="/typing-test" class="btn btn-primary btn-sm">Take a typing test</a>
  </div>
</div>`

  const body = `<nav aria-label="Breadcrumb" class="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted">
  <a href="/" class="transition-colors hover:text-gold">Home</a>
  <span aria-hidden="true">/</span>
  <a href="/blog" class="transition-colors hover:text-gold">Blog</a>
  <span aria-hidden="true">/</span>
  <span class="text-muted/80" aria-current="page">${escapeHtml(post.title)}</span>
</nav>

<article class="mx-auto max-w-3xl">
  <header class="card p-6 sm:p-8">
    <div class="flex flex-wrap items-center gap-2 text-[11px] text-muted">
      <span class="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold leading-relaxed text-gold">${escapeHtml(post.keyword)}</span>
      <span aria-hidden="true">&middot;</span>
      <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.dateLabel)}</time>
      <span aria-hidden="true">&middot;</span>
      <span>${escapeHtml(post.readingMinutes)} min read</span>
    </div>
    <h1 class="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">${escapeHtml(post.title)}</h1>
    <p class="mt-4 text-base leading-relaxed text-muted">${escapeHtml(post.description)}</p>
    <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-xs text-muted">
      <span>By <span class="font-medium text-ink">${escapeHtml(siteConfig.author)}</span></span>
      <span aria-hidden="true">&middot;</span>
      <span>${escapeHtml(siteConfig.name)}</span>
    </div>
  </header>

  <div class="card mt-5 p-6 sm:p-8">
    <div class="blog-prose">
${post.html}
    </div>
    <aside class="mt-9 rounded-2xl border border-gold/25 bg-gold/10 p-5 sm:p-6" aria-label="Practice on TypeFlow">
      <h2 class="text-base font-bold text-ink">${escapeHtml(post.ctaTitle)}</h2>
      <p class="mt-1.5 text-sm leading-relaxed text-muted">${escapeHtml(post.ctaText)}</p>
      <a href="${escapeHtml(post.ctaHref)}" class="btn btn-primary mt-4"${externalAttrs(post.ctaHref)}>${escapeHtml(post.ctaLabel)} <span aria-hidden="true">&rarr;</span></a>
    </aside>
  </div>

  <div class="mt-6">
    <a href="/blog" class="text-xs font-medium text-muted transition-colors hover:text-gold">&larr; All typing guides</a>
  </div>
</article>

<section class="mx-auto mt-10 max-w-3xl" aria-labelledby="related-posts">
  <div class="mb-4">
    <h2 id="related-posts" class="text-lg font-semibold tracking-tight text-ink">Related posts</h2>
    <p class="mt-1 text-xs text-muted">Keep practising with these guides.</p>
  </div>
  ${relatedBlock}
</section>`

  return layout({
    title: post.title,
    description: post.description,
    canonical,
    ogType: 'article',
    publishedTime: post.date,
    modifiedTime: post.updated,
    keywords: post.keyword,
    schemas: [articleSchema, breadcrumbSchema],
    body,
    active: 'blog',
    cssHref,
  })
}

export function renderNotFound({ cssHref }) {
  const body = `<section class="hero-panel mx-auto max-w-2xl text-center">
  <div class="hero-glow"></div>
  <div class="relative">
    <div class="text-xs font-semibold uppercase tracking-[0.18em] text-gold">404</div>
    <h1 class="mt-3 text-3xl font-bold tracking-tight text-ink">Guide not found</h1>
    <p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">That typing guide does not exist or may have moved. Browse all guides or take a typing test instead.</p>
    <div class="mt-6 flex flex-wrap justify-center gap-3">
      <a href="/blog" class="btn btn-primary">Browse the blog</a>
      <a href="/typing-test" class="btn btn-secondary">Take a typing test</a>
    </div>
  </div>
</section>`

  return layout({
    title: 'Guide Not Found',
    description: 'The typing guide you requested could not be found.',
    canonical: absoluteUrl('/blog'),
    schemas: [],
    body,
    active: 'blog',
    cssHref,
    noindex: true,
  })
}
