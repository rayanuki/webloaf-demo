import { useState } from 'react'
import { Section, Names, Outcome, Row, Btn } from '../components/ui.jsx'

export default function OrientationSection({ post }) {
  const [orientation, setOrientation] = useState() // last request; null = unlocked

  const rotate = (value) => {
    const sent = value ? post('setOrientation', { orientation: value }) : post('unlockOrientation')
    if (sent) setOrientation(value)
  }

  return (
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
  )
}
