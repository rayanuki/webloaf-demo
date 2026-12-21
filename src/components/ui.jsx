import { useState } from 'react'

import { brandify } from './Brand.jsx'

const cx = (...a) => a.filter(Boolean).join(' ')

export function Section({ id, icon, title, intro, children, tech }) {
  return (
    <section id={id} className="rounded-2xl border border-line/70 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 sm:items-start sm:gap-x-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/15 text-2xl" aria-hidden><img src={`icons/${icon}.svg`} alt="" width="28" height="28" className="size-7" /></span>
        <h2 className="text-xl font-bold sm:text-2xl">{brandify(title)}</h2>
        <p className="col-span-full mt-3 max-w-prose text-base leading-relaxed text-mut sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:mt-2">{brandify(intro)}</p>
        <a href="#top" className="col-start-3 row-start-1 hidden shrink-0 rounded-full px-2 py-1 lg:block text-xs font-semibold text-brand-dark hover:bg-brand/10" aria-label="Back to the menu">↑ Menu</a>
      </header>
      <div className="mt-5 space-y-5 sm:mt-7 sm:space-y-6">{children}</div>
      {tech && <Tech>{tech}</Tech>}
    </section>
  )
}

// Everything code-related is tucked away here so it never gets in a visitor's way.
export function Tech({ children }) {
  return (
    <details className="group mt-8 rounded-xl border border-dashed border-line bg-cream/50">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-sm font-semibold text-mut">
        <span className="transition-transform group-open:rotate-90">▸</span> For developers (technical details)
      </summary>
      <div className="space-y-4 px-4 pb-4 text-sm leading-relaxed">{children}</div>
    </details>
  )
}

export const Names = ({ items }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map((m) => <code key={m} className="rounded-md border border-line bg-[#fbf1d9] px-2 py-0.5 text-xs">{m}</code>)}
  </div>
)

// Plain-language outcome with the raw data folded away.
export function Outcome({ tone, children, raw }) {
  const icon = { ok: '✅', bad: '⚠️', warn: '⏳', none: '💬' }[tone]
  return (
    <Box tone={tone} className="text-base">
      <div className="flex gap-2"><span aria-hidden>{icon}</span><div className="min-w-0">{children}</div></div>
      {raw !== undefined && (
        <details className="mt-1 text-xs text-mut">
          <summary className="cursor-pointer">Technical data</summary>
          <Pre>{JSON.stringify(raw, null, 2)}</Pre>
        </details>
      )}
    </Box>
  )
}

export const Form = ({ children }) => (
  <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{children}</div>
)

export const Grid = ({ children }) => (
  <div className="grid gap-4 md:grid-cols-2 md:gap-5">{children}</div>
)

export const Row = ({ children }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>
)

export function Field({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-ink/80">
      <span>{label}</span>{children}
    </label>
  )
}

// text-base (16px) stops iOS from zooming the page on focus.
const inputCls = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-[#fffdf8] px-3 py-2 text-base text-ink focus:outline-2 focus:-outline-offset-1 focus:outline-brand'
export const Input = (p) => <input {...p} className={cx(inputCls, p.className)} />

export function Btn({ variant = 'solid', className, ...p }) {
  const v = {
    solid: 'bg-brand text-white hover:bg-brand-dark active:bg-brand-dark',
    danger: 'bg-bad text-white hover:opacity-90',
    ghost: 'border border-brand text-brand-dark hover:bg-brand/10',
  }[variant]
  return <button {...p} className={cx('min-h-11 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:min-h-10', v, className)} />
}

export const H4 = ({ children }) => <h4 className="mb-2 mt-1 text-sm font-semibold text-ink/80">{children}</h4>
export const Hint = ({ children }) => <p className="text-xs text-mut sm:text-sm">{children}</p>

const tones = {
  none: 'border-line bg-[#fffdf8]',
  ok: 'border-[#a9d9bb] bg-[#f1faf4]',
  bad: 'border-[#e6aaa4] bg-[#fdf1ef]',
  warn: 'border-[#e6cd8c] bg-[#fdf6e3]',
}
export function Box({ tone = 'none', children, className }) {
  return <div className={cx('min-w-0 rounded-xl border px-4 py-3 text-sm leading-relaxed', tones[tone], className)}>{children}</div>
}
export const Pre = ({ children }) => (
  <pre className="mt-1 whitespace-pre-wrap wrap-break-word text-xs">{children}</pre>
)

export function Snippet({ code }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative">
      <button
        className="absolute right-2 top-2 rounded bg-brand px-2.5 py-1 text-xs font-semibold text-white"
        onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200) }}
      >{copied ? 'Copied' : 'Copy'}</button>
      <pre className="overflow-x-auto rounded-lg bg-ink p-3 pr-16 text-xs text-[#f6e9c9]">{code}</pre>
    </div>
  )
}

// Scrolls sideways on narrow screens instead of breaking the layout.
export function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse text-left text-sm">
        <thead><tr>{head.map((h) => <th key={h} className="border-b border-line px-2 py-1.5 font-semibold text-mut">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-line px-2 py-1.5 align-top">{c}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export function Pill({ tone = 'idle', children }) {
  const t = { good: 'bg-[#dff3e6] text-ok', warn: 'bg-[#fbeccb] text-warn', idle: 'bg-black/5 text-neutral-600' }[tone]
  return <span className={cx('rounded-full px-3 py-1 text-xs font-semibold sm:text-sm', t)}>{children}</span>
}
