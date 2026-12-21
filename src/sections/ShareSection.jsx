import { useState } from 'react'
import { Section, Names, Field, Form, Row, Input, Btn } from '../components/ui.jsx'

export default function ShareSection({ post }) {
  const [sh, setSh] = useState({ title: 'webloaf demo', text: 'Check out this demo site', url: location.href.split('#')[0] })

  return (
    <Section id="share" icon="share" title="Share with friends"
      intro="Opens your phone\'s normal share menu (WhatsApp, Messages, email…) with a ready-made message."
      tech={<><Names items={['share']} /><p>Params: <code>title</code>, <code>text</code>, <code>url</code>.</p></>}>
      <Form>
        <Field label="Title"><Input value={sh.title} onChange={(e) => setSh({ ...sh, title: e.target.value })} /></Field>
        <Field label="Message"><Input value={sh.text} onChange={(e) => setSh({ ...sh, text: e.target.value })} /></Field>
        <Field label="Link"><Input value={sh.url} inputMode="url" onChange={(e) => setSh({ ...sh, url: e.target.value })} /></Field>
      </Form>
      <Row><Btn onClick={() => post('share', sh)}>Open the share menu</Btn></Row>
    </Section>
  )
}
