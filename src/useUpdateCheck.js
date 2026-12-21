import { useEffect, useState } from 'react'

const EVERY_MS = 60_000

// True once the server has a newer build than the one this page was loaded from.
// version.json is written by every `vite build` (see vite.config.js).
export function useUpdateCheck() {
  const [stale, setStale] = useState(false)

  useEffect(() => {
    if (import.meta.env.DEV || stale) return // there is no version.json in development

    const check = async () => {
      try {
        const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' })
        const { build } = await r.json()
        if (build && build !== __BUILD_ID__) setStale(true)
      } catch { /* offline, or no version.json: try again later */ }
    }
    const onShow = () => { if (document.visibilityState === 'visible') check() }

    check()
    const timer = setInterval(check, EVERY_MS)
    document.addEventListener('visibilitychange', onShow) // coming back to the app or tab
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onShow) }
  }, [stale])

  return stale
}
