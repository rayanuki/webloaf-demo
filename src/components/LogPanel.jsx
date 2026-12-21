import { LABELS, FRIENDLY } from '../bridge.js'
import { brandify } from './Brand.jsx'

const who = {
  in: { tag: 'App replied', cls: 'text-[#7fd3a0]' },
  out: { tag: 'You sent', cls: 'text-[#e9b36a]' },
  err: { tag: 'Not sent', cls: 'text-[#ff8f84]' },
}

function summary(e) {
  if (e.dir === 'err') return 'This only works inside the webloaf app (or demo mode).'
  const c = e.payload?.msgCode
  if (e.dir === 'in' && c !== undefined) return FRIENDLY[c] || `Result code ${c}`
  return null
}

// Sticky "Activity" panel on desktop, slide-up drawer on phones.
export default function LogPanel({ log, clear, open, setOpen }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={[
          'z-50 flex flex-col overflow-hidden bg-ink text-[#f6e9c9]',
          'fixed inset-x-0 bottom-0 h-[70dvh] pl-safe pr-safe lg:pl-0 lg:pr-0 rounded-t-2xl transition-[translate,visibility] duration-200',
          open ? 'translate-y-0' : 'translate-y-full max-lg:invisible',
          'lg:sticky lg:top-safe-4 lg:z-auto lg:h-auto lg:max-h-[calc(100dvh-var(--sa-t)-var(--sa-b)-2rem)] lg:translate-y-0 lg:self-start lg:rounded-2xl',
        ].join(' ')}
      >
        <div className="border-b border-[#4a3f2b] px-4 py-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">📋 What\'s happening</h3>
            <div className="flex gap-2">
              <button className="min-h-9 rounded-lg border border-[#8a7a58] px-3 text-sm" onClick={clear}>Clear</button>
              <button className="min-h-9 rounded-lg bg-brand px-3 text-sm text-white lg:hidden" onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
          <p className="mt-1 text-xs text-[#b9aa88]">Every time you press a button, the page and the app “talk”. Their conversation shows up here, newest first.</p>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto pb-safe">
          {log.length === 0 && <li className="px-4 py-4 text-sm text-[#9d8e6e]">Nothing yet. Try one of the buttons!</li>}
          {log.map((e) => {
            const sum = summary(e)
            return (
              <li key={e.id} className="border-b border-[#3a3121] px-5 py-3.5 text-sm">
                <div className="flex items-baseline gap-2">
                  <span className={`text-xs font-semibold ${who[e.dir].cls}`}>{who[e.dir].tag}</span>
                  <time className="ml-auto shrink-0 text-xs text-[#9d8e6e]">{e.t}</time>
                </div>
                <div className="font-semibold">{LABELS[e.message] || e.message}</div>
                {sum && <div className="text-[#cdbf9d]">{brandify(sum)}</div>}
                {e.payload !== undefined && (
                  <details className="mt-0.5 text-xs text-[#9d8e6e]">
                    <summary className="cursor-pointer">Technical data</summary>
                    <pre className="mt-1 max-h-36 overflow-auto whitespace-pre-wrap wrap-break-word">{e.message} {JSON.stringify(e.payload, null, 1)}</pre>
                  </details>
                )}
              </li>
            )
          })}
        </ul>
      </aside>
    </>
  )
}
