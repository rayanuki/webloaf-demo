import { useState } from 'react'
import { simulatePush } from '../mock.js'
import { Section, Names, Outcome, Field, Form, Row, Input, Btn, H4, Box } from '../components/ui.jsx'

export default function NotificationSection({ w }) {
  const { post } = w
  const [nt, setNt] = useState({ title: 'webloaf', body: 'This notification was sent from the web page' })

  return (
    <Section id="notify" icon="notify" title="Notifications"
      intro="Send an alert to the phone\'s notification area (the list you swipe down from the top). The app can also tell the page when a notification arrives from the server."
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
  )
}
