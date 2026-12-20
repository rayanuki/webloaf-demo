import { useEffect, useMemo, useState } from 'react'
import { useWebloaf } from './useWebloaf.js'
import { BIO_CODES, FRIENDLY, APP_UA } from './bridge.js'
import { simulatePush, simulateAppState } from './mock.js'
import { Section, Tech, Names, Outcome, Field, Snippet, Form, Grid, Row, Input, Btn, H4, Hint, Box, Pre, Table } from './components/ui.jsx'
import SimOverlay from './components/SimOverlay.jsx'
import Select from './components/Select.jsx'
import ContactUs from './components/ContactUs.jsx'
import LogPanel from './components/LogPanel.jsx'
import MobileNav from './components/MobileNav.jsx'
import SafeAreaReadout from './components/SafeAreaReadout.jsx'

const SAMPLE_B64 = btoa('Hello from the Webloaf demo!\nThis file was saved by the native app.\n')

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

const OK = (r) => r && Number(r.data?.msgCode) === 0
const bioTone = (r) => (OK(r) ? 'ok' : 'bad')
const why = (r) => FRIENDLY[Number(r.data?.msgCode)] || `Something went wrong (code ${r.data?.msgCode}).`

export default function App() {
  const w = useWebloaf()
  const { post, last } = w

  // Screen rotation can only be controlled by the app, so it is hidden in a browser.
  const nav = useMemo(() => NAV.filter(([id]) => w.native || id !== 'orientation'), [w.native])
  const navIds = useMemo(() => [...nav.map(([id]) => id), 'contact'], [nav])

  const server = location.hostname // saved logins belong to this website
  const [user, setUser] = useState('demo_user')
  const [pass, setPass] = useState('demo-password')
  const [dlMode, setDlMode] = useState('url')
  const [dlName, setDlName] = useState('webloaf.png') //webloaf-demo.txt
  const [dlUrl, setDlUrl] = useState(new URL('download/webloaf.png', location.href).href)
  const [sh, setSh] = useState({ title: 'Webloaf Demo', text: 'Check out this demo site', url: location.href.split('#')[0] })
  const [toast, setToast] = useState({ text: 'Hello from the webpage 👋', duration: 'short', position: 'bottom' })
  const [nt, setNt] = useState({ title: 'Webloaf', body: 'This notification was sent from the web page' })
  const [remote, setRemote] = useState(null)
  const [updErr, setUpdErr] = useState('')
  const [logOpen, setLogOpen] = useState(false)
  const [orientation, setOrientation] = useState() // last request; null = unlocked

  const dlValue = dlMode === 'url' ? dlUrl : SAMPLE_B64

  const fetchUpdate = async () => {
    setUpdErr('')
    try {
      const r = await fetch('app.json?' + Date.now(), { cache: 'no-store' })
      setRemote(await r.json())
    } catch (e) { setRemote(null); setUpdErr('Could not load the update information.') }
  }
  useEffect(() => { fetchUpdate() }, [])

  const bio = (m) => last[m]

  const rotate = (value) => {
    const sent = value ? post('setOrientation', { orientation: value }) : post('unlockOrientation')
    if (sent) setOrientation(value)
  }

  return (
    <div id="top" className="mx-auto grid max-w-7xl gap-4 pl-safe-3 sm:gap-8 pr-safe-3 pb-safe-24 pt-safe-4 sm:pl-safe-8 sm:pr-safe-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10 lg:pb-safe-16">
      <main className="flex min-w-0 flex-col gap-8 sm:gap-10">
        {/* ---------- Welcome ---------- */}
        <header className="flex flex-col items-center gap-3 pb-2 pt-4 sm:pt-8 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
          {/* multiply blends the logo's white backdrop into the cream page */}
          <div className="h-auto">
            <img src="logo.png" alt="Webloaf logo: a slice of bread with a code symbol" width="240" height="202"
            className="h-32 w-auto shrink-0 mix-blend-multiply drop-shadow-sm sm:h-full sm:w-auto" />
          </div>
          <div className="min-w-0">
            <h1 className="flex items-center justify-center gap-2 text-4xl font-extrabold tracking-tight sm:justify-start sm:text-5xl">
              Webloaf <span className="rounded-full bg-brand px-3 py-0.5 text-sm font-semibold text-white sm:text-base">demo</span>
            </h1>
            <h2 className="mt-1 text-xl font-semibold text-brand-dark sm:text-2xl">A loaf for your website</h2>
            <hr className="mx-auto mt-4 h-1 rounded-full border-0 bg-brand sm:mx-0 w-full" />
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-ink/75">
              Webloaf turns a website into a phone app. This page shows the <b>extra things a website can do on a phone</b> when it's running inside the app, like fingerprint login, notifications and file downloads.
            </p>
          </div>
        </header>

        <Box tone={w.native ? 'ok' : w.simulate ? 'warn' : 'none'} className="p-5 text-base">
          {w.native && <>✅ <b>You're using the Webloaf app.</b> Everything below talks to your real phone.</>}
          {!w.native && w.simulate && <>🧪 <b>You're in a web browser, so a pretend phone is answering.</b> Every button still works — pop-ups and menus are acted out on screen. Open this page inside the Webloaf app to try it for real.</>}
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

        {/* ---------- 1 ---------- */}
        <Section id="detect" icon="detect" title="Does the page know it's inside the app?"
          intro="When this page is opened inside the Webloaf app, it can tell — and the app says hello back with a few details about the phone."
          tech={<>
            <Names items={['onPageLoaded', 'appLoaded']} />
            <p>The page identifies the container through <code>navigator.userAgent</code> (token from <code>WEBLOAF_ENV_UA</code>{APP_UA ? '' : ', not configured in this build'}) or the injected <code>window.mobileApp</code> object, waits until it is 100% loaded, then sends <code>onPageLoaded</code>. The app answers with <code>appLoaded</code> + device info.</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
              <dt className="text-mut">User agent</dt><dd className="break-all">{navigator.userAgent}</dd>
              <dt className="text-mut">window.mobileApp</dt><dd>{w.bridge ? (window.mobileApp?.__mock ? 'simulated' : 'present') : 'undefined'}</dd>
            </dl>
            <Pre>{w.device ? JSON.stringify(w.device, null, 2) : 'appLoaded.data = null'}</Pre>
            <SafeAreaReadout />
            <Snippet code={`try {
  window.mobileApp.postMessage({ detail: { message: 'onPageLoaded' } });
} catch (e) { /* not an app */ }`} />
          </>}>
          <Outcome tone={w.loaded ? 'ok' : 'warn'}>
            {w.loaded
              ? <>Connected. The app says this is a <b>{w.device?.model || w.device?.platform || 'phone'}</b>{w.device?.operatingSystem ? ` (${w.device.operatingSystem}${w.device.osVersion ? ' ' + w.device.osVersion : ''})` : ''}.</>
              : 'Not connected — the app has not answered yet.'}
          </Outcome>
        </Section>

        {/* ---------- 2 ---------- */}
        <Section id="bio" icon="bio" title="Log in with fingerprint or face"
          intro="Save a username and password on the phone, protected by your fingerprint or face. Next time, you log in with a touch instead of typing. Follow the steps in order."
          tech={<>
            <Names items={['activateBiometric', 'checkBiometric', 'runBiometric', 'deactivateBiometric', 'biometricStatus']} />
            <p>Required param on all four: <code>server</code>. <code>activateBiometric</code> also needs <code>username</code> and <code>password</code>. Run <code>checkBiometric</code> before <code>runBiometric</code>, and never call <code>runBiometric</code> immediately on load.</p>
            <Table head={['msgCode', 'Meaning']} rows={Object.entries(BIO_CODES).filter(([k]) => k < 9)} />
            <H4>biometricStatus (received after runBiometric)</H4>
            <Pre>{last.biometricStatus ? JSON.stringify(last.biometricStatus.data, null, 2) : '—'}</Pre>
          </>}>
          <form aria-labelledby="sample-login" onSubmit={(e) => e.preventDefault()} className="mx-auto w-full max-w-sm rounded-2xl border border-line bg-white p-5 shadow-md sm:p-6">
            <div className="mb-5 text-center">
              <span className="mx-auto mb-2 grid size-14 place-items-center rounded-full bg-brand/15" aria-hidden>
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-brand-dark"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>
              </span>
              <h3 id="sample-login" className="text-lg font-bold">Sample login details</h3>
              <p className="text-sm text-mut">(optional — any values work)</p>
            </div>
            <div className="flex flex-col gap-4">
              <Field label="Website name"><Input value={server} readOnly className="cursor-default bg-black/5! text-mut! focus:outline-none!" /></Field>
              <Field label="Username"><Input value={user} onChange={(e) => setUser(e.target.value)} autoCapitalize="none" autoCorrect="off" /></Field>
              <Field label="Password"><Input type="password" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
            </div>
          </form>

          <Grid>
            {[
              ['1', 'Save my login', 'Stores the sample username and password behind your fingerprint / face.', 'activateBiometric', () => post('activateBiometric', { username: user, password: pass, server }), 'solid', 'Saved! Your login is now protected by your fingerprint / face.'],
              ['2', 'Is fingerprint login available?', 'Checks that this phone supports it and has a saved login.', 'checkBiometric', () => post('checkBiometric', { server }), 'solid', 'Yes — fingerprint / face login is ready to use.'],
              ['3', 'Log in with fingerprint / face', 'Asks the phone to confirm it\'s you, then fills in the saved login.', 'runBiometric', () => post('runBiometric', { server }), 'solid', null],
              ['4', 'Forget my saved login', 'Deletes what was saved on this phone.', 'deactivateBiometric', () => post('deactivateBiometric', { server }), 'danger', 'Done. The saved login was removed from this phone.'],
            ].map(([n, label, help, msg, fn, variant, okText]) => (
              <div key={msg} className="space-y-3 rounded-2xl border border-line/70 bg-cream/30 p-5">
                <div className="font-semibold"><span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-brand text-sm text-white">{n}</span>{label}</div>
                <Hint>{help}</Hint>
                <Btn variant={variant} className="w-full" onClick={fn}>{label}</Btn>
                {bio(msg) && (
                  <Outcome tone={bioTone(bio(msg))} raw={bio(msg).data}>
                    {OK(bio(msg))
                      ? (okText || <>Welcome back, <b>{bio(msg).data.username}</b>! (password: {'•'.repeat(String(bio(msg).data.password || '').length)})</>)
                      : why(bio(msg))}
                  </Outcome>
                )}
              </div>
            ))}
          </Grid>
        </Section>

        {/* ---------- 3 ---------- */}
        <Section id="review" icon="review" title="Ask for an app review"
          intro="Pops up the store’s own “rate this app” box (Google Play or the App Store) without leaving the app."
          tech={<>
            <Names items={['requestReview']} />
            <p>Requires a valid Google / Apple account, may not appear if the user already reviewed, and relies on device permissions.</p>
            <p>The app limits requests: 3 per 365 days on iOS, 1 per 30 days on Android. Response <code>data.msgCode</code>: 0 requested, 10 too soon (with <code>daysLeft</code> and <code>msgValue</code>), 11 failed.</p>
          </>}>
          <Row><Btn onClick={() => post('requestReview')}>Ask me to rate the app</Btn></Row>
          {last.requestReview && (
            <Outcome tone={bioTone(last.requestReview)} raw={last.requestReview.data}>
              {OK(last.requestReview)
                ? 'The app asked the store for its review box. The store decides whether it appears.'
                : last.requestReview.data?.msgValue || why(last.requestReview)}
            </Outcome>
          )}
        </Section>

        {/* ---------- 4 ---------- */}
        <Section id="download" icon="download" title="Save a file to the phone"
          intro="Lets a website save a file straight to your phone — on Android into the Downloads folder, on iPhone into the app’s own folder."
          tech={<>
            <Names items={['download']} />
            <p>Params: <code>name</code> (file name) and <code>url</code> (https url — suggested — or base64 data). Response <code>data.msgCode</code>: 0 success, 9 unable to save file.</p>
          </>}>
          <Form>
            <Field label="File name"><Input value={dlName} onChange={(e) => setDlName(e.target.value)} autoCapitalize="none" /></Field>
            <Select label="Where does the file come from?" value={dlMode}
              onChange={(v) => { setDlMode(v); setDlName(v === 'url' ? 'webloaf.png' : 'webloaf-demo.txt') }}
              options={[['url', 'A web address (recommended)'], ['base64', 'Built-in sample text']]} />
            {dlMode === 'url' && <Field label="Web address of the file"><Input value={dlUrl} onChange={(e) => setDlUrl(e.target.value)} inputMode="url" autoCapitalize="none" /></Field>}
          </Form>
          <Row><Btn onClick={() => post('download', { name: dlName, url: dlValue })}>Download the file</Btn></Row>
          {last.download && (
            <Outcome tone={bioTone(last.download)} raw={last.download.data}>
              {OK(last.download) ? <>Saved <b>{dlName}</b> to your phone.</> : why(last.download)}
            </Outcome>
          )}
        </Section>

        {/* ---------- 5 ---------- */}
        <Section id="share" icon="share" title="Share with friends"
          intro="Opens your phone’s normal share menu (WhatsApp, Messages, email…) with a ready-made message."
          tech={<><Names items={['share']} /><p>Params: <code>title</code>, <code>text</code>, <code>url</code>.</p></>}>
          <Form>
            <Field label="Title"><Input value={sh.title} onChange={(e) => setSh({ ...sh, title: e.target.value })} /></Field>
            <Field label="Message"><Input value={sh.text} onChange={(e) => setSh({ ...sh, text: e.target.value })} /></Field>
            <Field label="Link"><Input value={sh.url} inputMode="url" onChange={(e) => setSh({ ...sh, url: e.target.value })} /></Field>
          </Form>
          <Row><Btn onClick={() => post('share', sh)}>Open the share menu</Btn></Row>
        </Section>

        {/* ---------- 6 ---------- */}
        <Section id="toast" icon="toast" title="Show a small pop-up message"
          intro="A short one-line note that appears for a moment on top of the app, then fades away by itself."
          tech={<><Names items={['toast']} /><p>Params: <code>text</code>; <code>duration</code> 'short' (2000ms) | 'long' (3500ms); <code>position</code> 'top' | 'center' | 'bottom'.</p></>}>
          <Form>
            <Field label="Your message"><Input value={toast.text} onChange={(e) => setToast({ ...toast, text: e.target.value })} /></Field>
            <Select label="How long should it stay?" value={toast.duration}
              onChange={(v) => setToast({ ...toast, duration: v })}
              options={[['short', 'A moment (2 seconds)'], ['long', 'A bit longer (3.5 seconds)']]} />
            <Select label="Where on the screen?" value={toast.position}
              onChange={(v) => setToast({ ...toast, position: v })}
              options={[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']]} />
          </Form>
          <Row><Btn onClick={() => post('toast', toast)}>Show the pop-up</Btn></Row>
        </Section>

        {/* ---------- 7 ---------- */}
        <Section id="notify" icon="notify" title="Notifications"
          intro="Send an alert to the phone’s notification area (the list you swipe down from the top). The app can also tell the page when a notification arrives from the server."
          tech={<>
            <Names items={['pushLocalNotification', 'pushNotification']} />
            <p><code>pushLocalNotification</code> params: <code>title</code>, <code>body</code>. <code>pushNotification</code> events carry <code>data.value</code>: registration · registrationError · pushNotificationReceived · pushNotificationActionPerformed, plus Firebase <code>title</code>, <code>badge</code>, <code>body</code>, <code>subtitle</code>, <code>data</code>.</p>
          </>}>
          <Form>
            <Field label="Notification title"><Input value={nt.title} onChange={(e) => setNt({ ...nt, title: e.target.value })} /></Field>
            <Field label="Notification text"><Input value={nt.body} onChange={(e) => setNt({ ...nt, body: e.target.value })} /></Field>
          </Form>
          <Row>
            <Btn onClick={() => post('pushLocalNotification', nt)}>Send me a notification</Btn>
            {!w.native && w.simulate && <Btn variant="ghost" onClick={simulatePush}>Pretend the server sent one</Btn>}
          </Row>
          <div>
            <H4>Notifications the page has heard about</H4>
            {w.pushes.length === 0 ? <Box className="text-mut">None yet.</Box> : (
              <div className="space-y-2">
                {w.pushes.map((p, i) => {
                  const v = p.data?.value
                  const d = p.data?.data ?? p.data
                  return (
                    <Outcome key={i} tone={v === 'registrationError' ? 'bad' : 'ok'} raw={p.data}>
                      {v === 'registration' && 'This phone is signed up to receive notifications.'}
                      {v === 'registrationError' && 'Signing up for notifications failed.'}
                      {v === 'pushNotificationActionPerformed' && <>You tapped a notification{d?.title ? <>: <b>{d.title}</b></> : ''}.</>}
                      {(!v || v === 'pushNotificationReceived') && <>Received: <b>{d?.title}</b>{d?.body ? ` — ${d.body}` : ''}</>}
                    </Outcome>
                  )
                })}
              </div>
            )}
          </div>
        </Section>

        {/* ---------- 8 ---------- */}
        <Section id="state" icon="state" title="Is the app open or in the background?"
          intro="The page can tell when you switch to another app and when you come back."
          tech={<><Names items={['appStateChange']} /><p><code>data.state</code>: 0 background, 1 foreground. <code>data.msg</code>: description.</p></>}>
          <Outcome tone={w.appState ? (w.appState.state ? 'ok' : 'warn') : 'none'}>
            {w.appState
              ? <>The app is now in the <b>{w.appState.state ? 'foreground (on screen)' : 'background (hidden)'}</b>.</>
              : 'Nothing yet. Switch to another app, then come back, and this will update.'}
          </Outcome>
          {!w.native && w.simulate && (
            <Row>
              <Btn variant="ghost" onClick={() => simulateAppState(0)}>Pretend I left the app</Btn>
              <Btn variant="ghost" onClick={() => simulateAppState(1)}>Pretend I came back</Btn>
            </Row>
          )}
        </Section>

        {/* ---------- App only ---------- */}
        {w.native && (
          <Section id="orientation" icon="orientation" title="Lock the screen rotation"
            intro="Keep the screen upright or sideways, whichever way the phone is held. Handy for games and videos."
            tech={<>
              <Names items={['setOrientation', 'unlockOrientation']} />
              <p><code>setOrientation</code> param: <code>orientation</code> 'portrait' | 'landscape' (any other value unlocks). <code>unlockOrientation</code> takes none. The app sends no reply to either.</p>
            </>}>
            <Row>
              <Btn onClick={() => rotate('portrait')}>Lock upright</Btn>
              <Btn onClick={() => rotate('landscape')}>Lock sideways</Btn>
              <Btn variant="ghost" onClick={() => rotate(null)}>Unlock rotation</Btn>
            </Row>
            {orientation !== undefined && (
              <Outcome tone="none">
                {orientation ? <>Asked the app to lock the screen <b>{orientation === 'portrait' ? 'upright' : 'sideways'}</b>.</> : 'Asked the app to let the screen rotate again.'}
              </Outcome>
            )}
          </Section>
        )}

        {/* ---------- 9 ---------- */}
        <Section id="update" icon="update" title="Automatic app updates"
          intro="The app regularly looks at a small information file on this website to see if a newer version exists. If it does, it can ask players to update — or even require it."
          tech={<>
            <Names items={['app.json', 'WEBLOAF_ENV_UPDATE_URL']} />
            <p>Upload an <code>app.json</code> and point <code>WEBLOAF_ENV_UPDATE_URL</code> to it. If the installed build is lower, <code>priority</code> decides the behaviour.</p>
            <Pre>{remote ? JSON.stringify(remote, null, 4) : '—'}</Pre>
            <Table head={['priority', 'Android behaviour']} rows={[
              ['true', 'Force update: the landing page is blocked until the immediate download and install completes.'],
              ['false (default)', 'Flexible update: downloads in the background, takes effect on next restart.'],
            ]} />
            <p>If no JSON is found or its build is lower, Android still checks Google Play.</p>
            <p>On iOS, Apple has no force update. Update check only works on Prod. Testflight is used for test builds. On prod, app will attempt to open the App Store url only when priority is true, else app will autoupdate based on user's setting.</p>
          </>}>
          {updErr && <Outcome tone="bad">{updErr}</Outcome>}
          <Outcome tone="none">
            Current version: <b>{w.device?.appVersion ? `${w.device.appVersion} (build ${w.device.appBuild})` : 'not available'}</b>
            <br />
            Version on this site: <b>{remote ? `${remote.version} (build ${remote.build})` : '—'}</b>
          </Outcome>
        </Section>

        {/* The bridge check covers an app that injects window.mobileApp after the page starts. */}
        <ContactUs native={w.native || (w.bridge && !window.mobileApp?.__mock)} post={post} />

        <footer className="py-10 text-center text-sm text-mut">
          <img src="logo.png" alt="" aria-hidden className="mx-auto mb-1 h-10 w-auto mix-blend-multiply opacity-80" />
          Webloaf demo · <a className="font-semibold text-brand-dark underline" href="#top">Back to the top ↑</a>
        </footer>
      </main>

      {/* Keeps scrolling content from showing under the status bar / notch (edge-to-edge) */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-60 h-(--sa-t) bg-cream" />
      <LogPanel log={w.log} clear={w.clearLog} open={logOpen} setOpen={setLogOpen} />
      <MobileNav items={nav} ids={navIds} activityCount={w.log.length} activityOpen={logOpen} onActivity={() => setLogOpen(true)} />
      <SimOverlay />
    </div>
  )
}
