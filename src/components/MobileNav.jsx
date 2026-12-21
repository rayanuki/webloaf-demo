import { useEffect, useState } from 'react'
import { brandify } from './Brand.jsx'

// App-style chrome for small screens: a top bar once the page is scrolled,
// a bottom tab bar, and a "More" sheet listing every feature.

const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  login: 'M12 11v3c0 3-1 5-2 7M8 19c.6-1.4 1-3 1-5v-3a3 3 0 016 0v3c0 2-.2 4-.8 6M5 16c.2-1 .2-2 .2-3v-2a6.8 6.8 0 0113.6 0v3c0 1 0 2-.2 3',
  rate: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z',
  more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
}

const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={PATHS[name]} /></svg>
)

// The section currently being read ('' while still at the top of the page).
function useCurrentSection(ids) {
  const [state, setState] = useState({ current: '', scrolled: false })
  useEffect(() => {
    const read = () => {
      // Capped so that on tall screens the section after a short one doesn't take over.
      const line = Math.min(window.innerHeight * 0.4, 240)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let current = ''
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && (el.getBoundingClientRect().top <= line || (atEnd && id === ids[ids.length - 1]))) current = id
      }
      const scrolled = window.scrollY > 160
      setState((s) => (s.current === current && s.scrolled === scrolled ? s : { current, scrolled }))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read) }
  }, [ids])
  return state
}

// How long scrolling must stay in a section before the tab highlight follows.
const SETTLE_MS = 250

export default function MobileNav({ items, ids, activityCount, activityOpen, onActivity }) {
  const [more, setMore] = useState(false)
  const { current, scrolled } = useCurrentSection(ids)
  // Lags behind `current` so the colours don't flicker while scrolling past sections.
  // Tapping a link sets it straight away.
  const [highlighted, setHighlighted] = useState(current)
  useEffect(() => {
    const t = setTimeout(() => setHighlighted(current), SETTLE_MS)
    return () => clearTimeout(t)
  }, [current])
  const go = (id) => { setHighlighted(id); setMore(false) }
  const title = items.find(([id]) => id === current)?.[2] || (current === 'contact' ? 'Contact us' : 'webloaf demo')

  useEffect(() => {
    if (!more) return
    const esc = (e) => e.key === 'Escape' && setMore(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [more])

  const active = more ? 'more' : activityOpen ? 'activity'
    : highlighted === '' ? 'home' : highlighted === 'bio' ? 'login' : highlighted === 'review' ? 'rate' : 'more'

  const tab = (name) => [
    'relative flex min-h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold transition-colors duration-300',
    active === name ? 'text-brand-dark' : 'text-mut',
  ].join(' ')
  const pill = (name) => (
    <span className={`rounded-full px-4 py-0.5 transition-colors duration-300 ${active === name ? 'bg-brand/15' : ''}`}><Icon name={name} /></span>
  )
  const link = (name, id, label) => (
    <a href={'#' + (id || 'top')} className={tab(name)} aria-current={active === name ? 'true' : undefined} onClick={() => go(id)}>
      {pill(name)}{label}
    </a>
  )

  return (
    <div className="lg:hidden">
      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 z-30 border-b border-line bg-cream/95 pl-safe pr-safe pt-safe shadow-sm backdrop-blur transition-[translate,visibility] duration-200 ${scrolled ? 'visible translate-y-0' : 'invisible -translate-y-full'}`}
      >
        <div className="flex h-12 items-center justify-center gap-2 px-4">
          <img src="favicon.png" alt="" width="24" height="24" className="size-6" />
          <span className="truncate font-heading font-bold">{brandify(title)}</span>
        </div>
      </div>

      <div
      className={`fixed inset-0 z-40 bg-black/40 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${more ? 'visible opacity-100' : 'invisible opacity-0'}`}
      onClick={() => setMore(false)}
    />
      <div role="dialog" aria-label="All features" className={`fixed inset-x-0 bottom-0 z-50 max-h-[80dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-white pb-safe-4 pl-safe-4 pr-safe-4 pt-3 shadow-2xl transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none ${more ? 'visible translate-y-0' : 'invisible translate-y-full'}`}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">All features</h2>
          <button className="min-h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold text-brand-dark" onClick={() => setMore(false)}>Close</button>
        </div>
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-3">
          {items.map(([id, icon, label]) => (
            <a key={id} href={'#' + id} onClick={() => go(id)} className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-center text-xs font-semibold leading-tight ${current === id ? 'border-brand bg-brand/10' : 'border-line bg-cream/60'}`}>
              <img src={`icons/${icon}.svg`} alt="" width="28" height="28" className="size-7" />{label}
            </a>
          ))}
        </div>
      </div>

      <nav data-tabbar aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[max(var(--sa-b),0.5rem)] pl-safe pr-safe shadow-[0_-4px_16px_rgb(43_36_24/0.08)] backdrop-blur">
        <div className="mx-auto flex max-w-lg">
          {link('home', '', 'Home')}
          {link('login', 'bio', 'Login')}
          {link('rate', 'review', 'Rate app')}
          <button className={tab('more')} aria-expanded={more} onClick={() => setMore((v) => !v)}>{pill('more')}More</button>
          <button className={tab('activity')} onClick={() => { setMore(false); onActivity() }}>
            {pill('activity')}Activity
            {activityCount > 0 && <span className="absolute left-1/2 top-1 ml-2 min-w-5 rounded-full bg-brand px-1.5 text-[0.625rem] leading-5 text-white">{activityCount > 99 ? '99+' : activityCount}</span>}
          </button>
        </div>
      </nav>
    </div>
  )
}
