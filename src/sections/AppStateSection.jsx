import { simulateAppState } from '../mock.js'
import { Section, Names, Outcome, Row, Btn } from '../components/ui.jsx'

export default function AppStateSection({ w }) {
  return (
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
  )
}
