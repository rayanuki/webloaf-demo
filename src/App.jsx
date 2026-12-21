import { useMemo, useState } from 'react'
import { useWebloaf } from './useWebloaf.js'
import { useUpdateCheck } from './useUpdateCheck.js'
import { Box } from './components/ui.jsx'
import { Brand } from './components/Brand.jsx'
import SimOverlay from './components/SimOverlay.jsx'
import RefreshButton from './components/RefreshButton.jsx'
import LogPanel from './components/LogPanel.jsx'
import MobileNav from './components/MobileNav.jsx'
import DetectSection from './sections/DetectSection.jsx'
import BiometricSection from './sections/BiometricSection.jsx'
import ReviewSection from './sections/ReviewSection.jsx'
import DownloadSection from './sections/DownloadSection.jsx'
import ShareSection from './sections/ShareSection.jsx'
import ToastSection from './sections/ToastSection.jsx'
import NotificationSection from './sections/NotificationSection.jsx'
import AppStateSection from './sections/AppStateSection.jsx'
import OrientationSection from './sections/OrientationSection.jsx'
import UpdateSection from './sections/UpdateSection.jsx'
import ContactUs from './sections/ContactUs.jsx'

const NAV = [
  ['detect', 'detect', 'Is it the app?'],
  ['bio', 'bio', 'Fingerprint login'],
  ['review', 'review', 'Rate the app'],
  ['download', 'download', 'Download'],
  ['share', 'share', 'Share'],
  ['toast', 'toast', 'Pop-up message'],
  ['notify', 'notify', 'Notifications'],
  ['state', 'state', 'Open / closed'],
  ['orientation', 'orientation', 'Screen rotation'],
  ['update', 'update', 'App updates'],
]

export default function App() {
  const w = useWebloaf()
  const { post } = w
  const outdated = useUpdateCheck()

  // Screen rotation can only be controlled by the app, so it is hidden in a browser.
  const nav = useMemo(() => NAV.filter(([id]) => w.native || id !== 'orientation'), [w.native])
  const navIds = useMemo(() => [...nav.map(([id]) => id), 'contact'], [nav])

  const [logOpen, setLogOpen] = useState(false)

  return (
    <div id="top" className="mx-auto grid max-w-7xl gap-4 pl-safe-3 sm:gap-8 pr-safe-3 pb-safe-24 pt-safe-4 sm:pl-safe-8 sm:pr-safe-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10 lg:pb-safe-16">
      <main className="flex min-w-0 flex-col gap-8 sm:gap-10">
        {/* ---------- Welcome ---------- */}
        <header className="flex flex-col items-center gap-3 pb-2 pt-4 sm:pt-8 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
          {/* multiply blends the logo's white backdrop into the cream page */}
          <div className="h-auto">
            <img src="logo.png" alt="webloaf logo: a slice of bread with a code symbol" width="240" height="202"
            className="h-32 w-auto shrink-0 mix-blend-multiply drop-shadow-sm sm:h-full sm:w-auto" />
          </div>
          <div className="min-w-0">
            <h1 className="flex items-center justify-center gap-2 text-4xl font-extrabold tracking-tight sm:justify-start sm:text-5xl">
              <Brand /> <span className="rounded-full bg-brand px-3 py-0.5 text-sm font-semibold text-white sm:text-base">demo</span>
            </h1>
            <h2 className="text-xl font-semibold text-brand-dark sm:text-2xl">A loaf for your website</h2>
            <hr className="mx-auto mt-2 h-1 rounded-full border-0 bg-brand sm:mx-0 w-full" />
            <p className="mt-2 max-w-xl text-base leading-relaxed text-ink/75">
              <Brand /> turns a website into a phone app. This page shows the <b>extra things a website can do on a phone</b> when it's running inside the app, like fingerprint login, notifications and file downloads.
            </p>
          </div>
        </header>

        <Box tone={w.native ? 'ok' : w.simulate ? 'warn' : 'none'} className="p-5 text-base">
          {w.native && <>✅ <b>You're using the <Brand /> app.</b> Everything below talks to your real phone.</>}
          {!w.native && w.simulate && <>🧪 <b>You're in a web browser, so a pretend phone is answering.</b> Every button still works — pop-ups and menus are acted out on screen. Open this page inside the <Brand /> app to try it for real.</>}
          {!w.native && !w.simulate && <>🌐 <b>Demo mode is off.</b> Buttons won't do anything because there's no app to answer. Turn demo mode back on to try them.</>}
          {!w.native && (
            <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" className="size-5 accent-brand" checked={w.simulate} onChange={(e) => w.toggleSimulate(e.target.checked)} />
              <span>Demo mode (pretend phone)</span>
            </label>
          )}
        </Box>

        {/* ---------- Menu: all buttons visible at once ---------- */}
        <nav aria-label="Jump to a feature" className="rounded-2xl border border-line/70 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-safe-2 lg:z-30">
          <p className="mb-4 text-sm font-semibold text-ink/80">Pick something to try:</p>
          <div className={`grid grid-cols-3 gap-3 sm:grid-cols-5 lg:gap-2.5 ${w.native ? 'lg:grid-cols-5' : 'lg:grid-cols-9'}`}>
            {nav.map(([id, icon, label]) => (
              <a key={id} href={'#' + id} className="flex min-h-17 flex-col items-center justify-center gap-0.5 rounded-xl border border-line bg-cream/60 px-1 py-2 text-center text-xs font-semibold leading-tight hover:border-brand hover:bg-brand/10 sm:text-sm lg:text-xs">
                <img src={`icons/${icon}.svg`} alt="" aria-hidden width="28" height="28" className="size-7" />{label}
              </a>
            ))}
          </div>
        </nav>

        <DetectSection w={w} />
        <BiometricSection w={w} />
        <ReviewSection w={w} />
        <DownloadSection w={w} />
        <ShareSection post={post} />
        <ToastSection post={post} />
        <NotificationSection w={w} />
        <AppStateSection w={w} />
        {w.native && <OrientationSection post={post} />}
        <UpdateSection device={w.device} />

        {/* The bridge check covers an app that injects window.mobileApp after the page starts. */}
        <ContactUs native={w.native || (w.bridge && !window.mobileApp?.__mock)} post={post} />

        <footer className="py-10 text-center text-sm text-mut">
          <img src="logo.png" alt="" aria-hidden className="mx-auto mb-1 h-10 w-auto mix-blend-multiply opacity-80" />
          <Brand /> demo · <a className="font-semibold text-brand-dark underline" href="#top">Back to the top ↑</a>
        </footer>
      </main>

      {/* Keeps scrolling content from showing under the status bar / notch (edge-to-edge) */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-60 h-(--sa-t) bg-cream" />
      <LogPanel log={w.log} clear={w.clearLog} open={logOpen} setOpen={setLogOpen} />
      <MobileNav items={nav} ids={navIds} activityCount={w.log.length} activityOpen={logOpen} onActivity={() => setLogOpen(true)} />
      <SimOverlay />
      {outdated && <RefreshButton />}
    </div>
  )
}
