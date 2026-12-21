import { useEffect, useRef, useState } from 'react'

// Shows the safe-area insets the page actually received (CSS px). Handy to
// verify on a real device: all zeros while the app is edge-to-edge means the
// WebView is not reporting insets.
export default function SafeAreaReadout() {
  const ref = useRef(null)
  const [v, setV] = useState(null)

  useEffect(() => {
    const read = () => {
      if (!ref.current) return
      const c = getComputedStyle(ref.current)
      setV({ top: c.paddingTop, right: c.paddingRight, bottom: c.paddingBottom, left: c.paddingLeft })
    }
    read()
    const t = setTimeout(read, 600) // the app may inject its CSS variables a moment after load
    window.addEventListener('resize', read)
    window.addEventListener('orientationchange', read)
    return () => { clearTimeout(t); window.removeEventListener('resize', read); window.removeEventListener('orientationchange', read) }
  }, [])

  return (
    <div>
      <div ref={ref} aria-hidden className="pointer-events-none absolute size-0 overflow-hidden pt-safe pr-safe pb-safe pl-safe" />
      <p className="font-semibold">Safe-area insets received by this page</p>
      <div className="mt-1 grid grid-cols-4 gap-2 text-center text-xs">
        {v && Object.entries(v).map(([k, val]) => (
          <div key={k} className="rounded-md border border-line bg-white px-1 py-1.5"><div className="text-mut">{k}</div><b>{val}</b></div>
        ))}
      </div>
      <p className="mt-1 text-xs text-mut">Read from <code>env(safe-area-inset-*)</code> and the app\'s <code>--safe-area-inset-*</code> variables (the larger wins).</p>
    </div>
  )
}
