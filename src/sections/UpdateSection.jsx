import { useEffect, useState } from 'react'
import { Section, Names, Outcome, Pre, Table } from '../components/ui.jsx'

export default function UpdateSection({ device }) {
  const [remote, setRemote] = useState(null)
  const [updErr, setUpdErr] = useState('')

  const fetchUpdate = async () => {
    setUpdErr('')
    try {
      const r = await fetch('app.json?' + Date.now(), { cache: 'no-store' })
      setRemote(await r.json())
    } catch (e) { setRemote(null); setUpdErr('Could not load the update information.') }
  }
  useEffect(() => { fetchUpdate() }, [])

  return (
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
        Current version: <b>{device?.appVersion ? `${device.appVersion} (build ${device.appBuild})` : 'not available'}</b>
        <br />
        Version on this site: <b>{remote ? `${remote.version} (build ${remote.build})` : '—'}</b>
      </Outcome>
    </Section>
  )
}
