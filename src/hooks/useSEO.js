import { useEffect } from 'react'
import { siteConfig } from '../config/site'

const SITE_ORIGIN = siteConfig.url.replace(/\/+$/, '')

function upsertMeta(attrName, attrValue, content) {
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrName, attrValue)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

export function useSEO({ title, description, canonical, noindex = false }) {
  useEffect(() => {
    if (title) {
      document.title = title
      upsertMeta('property', 'og:title', title)
      upsertMeta('name', 'twitter:title', title)
    }
    if (description) {
      upsertMeta('name', 'description', description)
      upsertMeta('property', 'og:description', description)
      upsertMeta('name', 'twitter:description', description)
    }

    const url = canonical || `${SITE_ORIGIN}${window.location.pathname}`
    upsertMeta('property', 'og:url', url)

    let link = document.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', url)

    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
  }, [title, description, canonical, noindex])
}
