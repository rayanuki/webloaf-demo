import { OK, bioTone, why } from './result.js'
import { Section, Names, Outcome, Row, Btn } from '../components/ui.jsx'

export default function ReviewSection({ w }) {
  const { post, last } = w

  return (
    <Section id="review" icon="review" title="Ask for an app review"
      intro="Pops up the store\'s own “rate this app” box (Google Play or the App Store) without leaving the app."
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
  )
}
