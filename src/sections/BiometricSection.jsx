import { useState } from 'react'
import { BIO_CODES } from '../bridge.js'
import { OK, bioTone, why } from './result.js'
import { Section, Names, Outcome, Field, Grid, Input, Btn, H4, Hint, Pre, Table } from '../components/ui.jsx'

export default function BiometricSection({ w }) {
  const { post, last } = w
  const server = location.hostname // saved logins belong to this website
  const [user, setUser] = useState('demo_user')
  const [pass, setPass] = useState('demo-password')
  const bio = (m) => last[m]

  return (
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
  )
}
