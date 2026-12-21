import { useState } from 'react'
import Select from '../components/Select.jsx'
import { OK, bioTone, why } from './result.js'
import { Section, Names, Outcome, Field, Form, Row, Input, Btn } from '../components/ui.jsx'

const SAMPLE_B64 = btoa('Hello from the webloaf demo!\nThis file was saved by the native app.\n')

export default function DownloadSection({ w }) {
  const { post, last } = w
  const [dlMode, setDlMode] = useState('url')
  const [dlName, setDlName] = useState('webloaf.png') //webloaf-demo.txt
  const [dlUrl, setDlUrl] = useState(new URL('download/webloaf.png', location.href).href)
  const dlValue = dlMode === 'url' ? dlUrl : SAMPLE_B64

  return (
    <Section id="download" icon="download" title="Save a file to the phone"
      intro="Lets a website save a file straight to your phone — on Android into the Downloads folder, on iPhone into the app\'s own folder."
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
  )
}
