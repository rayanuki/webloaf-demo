import { APP_UA } from '../bridge.js'
import SafeAreaReadout from '../components/SafeAreaReadout.jsx'
import { Section, Names, Outcome, Snippet, Pre } from '../components/ui.jsx'

export default function DetectSection({ w }) {
  return (
    <Section id="detect" icon="detect" title="Does the page know it's inside the app?"
      intro="When this page is opened inside the webloaf app, it can tell — and the app says hello back with a few details about the phone."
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
  )
}
