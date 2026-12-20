import { useState } from 'react'
import Select from '../components/Select.jsx'
import { Section, Names, Field, Form, Row, Input, Btn } from '../components/ui.jsx'

const MAX_TEXT = 60 // a toast is meant to be one short line

export default function ToastSection({ post }) {
  const [toast, setToast] = useState({ text: 'Hello from the webpage!', duration: 'short', position: 'bottom' })

  return (
    <Section id="toast" icon="toast" title="Show a small pop-up message"
      intro="A short one-line note that appears for a moment on top of the app, then fades away by itself."
      tech={<><Names items={['toast']} /><p>Params: <code>text</code>; <code>duration</code> 'short' (2000ms) | 'long' (3500ms); <code>position</code> 'top' | 'center' | 'bottom'.</p></>}>
      <Form>
        <Field label="Your message">
          <Input value={toast.text} maxLength={MAX_TEXT} onChange={(e) => setToast({ ...toast, text: e.target.value })} />
          <span className="text-right text-xs font-normal text-mut">{toast.text.length} / {MAX_TEXT}</span>
        </Field>
        <Select label="How long should it stay?" value={toast.duration}
          onChange={(v) => setToast({ ...toast, duration: v })}
          options={[['short', 'A moment (2 seconds)'], ['long', 'A bit longer (3.5 seconds)']]} />
        <Select label="Where on the screen?" value={toast.position}
          onChange={(v) => setToast({ ...toast, position: v })}
          options={[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']]} />
      </Form>
      <Row><Btn onClick={() => post('toast', toast)}>Show the pop-up</Btn></Row>
    </Section>
  )
}
