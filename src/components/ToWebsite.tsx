import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** The public pages are plain files in `website/`, not part of this app, so the browser has to load them. */
const MOVED: Record<string, string> = {
  '/features': '/pay#features',
  '/security': '/pay#safe',
  '/solutions': '/#choose',
  '/faq': '/#questions',
  '/contact': '/#demo',
}

export function ToWebsite() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.location.replace(MOVED[pathname] ?? '/')
  }, [pathname])
  return null
}
