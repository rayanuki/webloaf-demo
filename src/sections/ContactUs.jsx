import { brandify } from '../components/Brand.jsx'

const icon = (children) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
)

const LINKS = [
  { name: 'Email', text: 'webloaf.app@gmail.com', url: 'mailto:webloaf.app@gmail.com?subject=webloaf%20enquiry',
    icon: icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 7 9-7" /></>) },
  { name: 'GitHub', text: 'github.com/rayanuki/webloaf-demo', url: 'https://github.com/rayanuki/webloaf-demo',
    icon: icon(<path d="M9 19c-4 1.3-4-2-6-2.5M15 22v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 00-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V22" />) },
  // Hidden for now. Uncomment to bring it back.
  // { name: 'X (Twitter)', text: '@rayanuki', url: 'https://x.com/rayanuki',
  //   icon: icon(<path d="M4 4l11.5 16H20L8.5 4zM4 20l6.8-7M20 4l-6.8 7" />) },
]

// Full class names, so Tailwind can find them. Keeps the cards filling the row.
const COLUMNS = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' }

const KOFI = 'https://ko-fi.com/rayanuki'

// Inside the app, web links open in the app's own browser window so this page stays put.
export default function ContactUs({ native, post }) {
  const open = (url) => (e) => {
    if (!native || !url.startsWith('https://')) return
    if (post('openWindow', { id: 'contact', url })) e.preventDefault()
  }
  const external = (url) => ({ href: url, onClick: open(url), ...(url.startsWith('https://') && { target: '_blank', rel: 'noopener noreferrer' }) })

  return (
    <section id="contact" aria-labelledby="contact-title" className="rounded-2xl border border-line/70 bg-white p-5 text-center shadow-sm sm:rounded-3xl sm:p-8">
      <h2 id="contact-title" className="text-xl font-bold sm:text-2xl">Contact us</h2>
      <p className="mx-auto mt-3 max-w-prose text-base leading-relaxed text-mut">
        {brandify('Need more functionality or customization? We can tailor webloaf to your website, from new phone features to your own branding. Tell us what you have in mind.')}
      </p>

      <ul className={`mt-6 grid gap-3 text-left ${COLUMNS[LINKS.length]}`}>
        {LINKS.map((l) => (
          <li key={l.name}>
            <a {...external(l.url)} className="flex h-full min-h-16 items-center gap-3 rounded-xl border border-line bg-cream/60 p-3 hover:border-brand hover:bg-brand/10 sm:flex-col sm:text-center">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-dark">{l.icon}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{l.name}</span>
                <span className="block break-all text-xs text-mut">{l.text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      {/* Not in the app: store rules restrict links to outside tips and payments. */}
      {!native && (
        <div className="mt-6 border-t border-line pt-6">
          <p className="text-sm text-mut">{brandify('Enjoying webloaf? Support its development.')}</p>
          <a {...external(KOFI)} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2 text-sm font-semibold text-white hover:bg-brand-dark sm:w-auto">
            {icon(<path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 9h1a3 3 0 010 6h-1M8 3v2M12 3v2" />)}
            Buy me a coffee on Ko-fi
          </a>
        </div>
      )}
    </section>
  )
}
