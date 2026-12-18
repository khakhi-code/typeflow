/**
 * Optional Google AdSense placement component.
 * Renders nothing until VITE_ADSENSE_CLIENT_ID is configured after AdSense approval.
 * Never renders fake ads or obstructs the typing interface.
 */

const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT_ID || ''

export function isAdSenseConfigured() {
  return Boolean(ADSENSE_CLIENT && ADSENSE_CLIENT.startsWith('ca-pub-'))
}

export default function AdSlot({ slotId, format = 'auto', className = '' }) {
  if (!isAdSenseConfigured() || !slotId) return null

  return (
    <div className={`my-4 overflow-hidden text-center ${className}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle block"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}
