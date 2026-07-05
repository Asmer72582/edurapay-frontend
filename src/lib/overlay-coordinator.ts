import { useEffect } from 'react'

export const OVERLAY_CLOSE_OTHERS = 'edura:overlay-close-others'

export function requestOverlayOpen(sourceKey: string) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(OVERLAY_CLOSE_OTHERS, { detail: { sourceKey } }))
}

export function useCloseOnOtherOverlay(sourceKey: string, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return
    requestOverlayOpen(sourceKey)
  }, [open, sourceKey])

  useEffect(() => {
    const handler = (e: Event) => {
      const key = (e as CustomEvent<{ sourceKey?: string }>).detail?.sourceKey
      if (key && key !== sourceKey) close()
    }
    window.addEventListener(OVERLAY_CLOSE_OTHERS, handler)
    return () => window.removeEventListener(OVERLAY_CLOSE_OTHERS, handler)
  }, [sourceKey, close])
}
