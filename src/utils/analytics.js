/**
 * Google Analytics 4 integration point.
 * Configure VITE_GA4_MEASUREMENT_ID in .env when ready for production analytics.
 * Never sends personally identifiable information or typed keystroke text.
 */

const GA_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID || ''
let initialized = false

export function isAnalyticsConfigured() {
  return Boolean(GA_ID && !GA_ID.includes('XXXX'))
}

export function initAnalytics() {
  if (initialized || !isAnalyticsConfigured()) return
  initialized = true

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', GA_ID, { anonymize_ip: true, send_page_view: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
  document.head.appendChild(script)
}

export function trackEvent(eventName, params = {}) {
  if (!isAnalyticsConfigured() || typeof window.gtag !== 'function') return
  window.gtag('event', eventName, params)
}

export function trackPageView(path) {
  trackEvent('page_view', { page_path: path })
}
