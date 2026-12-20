import { useEffect, useId, useRef, useState } from 'react'

// Dropdown drawn by the page, so it looks the same on every phone.
// options: [[value, label], ...]
export default function Select({ label, value, onChange, options }) {
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const root = useRef(null)
  const button = useRef(null)
  const id = useId()
  const current = options.find(([v]) => v === value)?.[1]

  useEffect(() => {
    if (!open) return
    root.current.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true })
    const outside = (e) => !root.current.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const toggle = () => {
    // Open upwards when the list would end up behind the bottom tab bar.
    const below = window.innerHeight - button.current.getBoundingClientRect().bottom
    setUp(below < options.length * 44 + 100)
    setOpen((v) => !v)
  }
  const close = () => { setOpen(false); button.current.focus({ preventScroll: true }) }

  const onKeyDown = (e) => {
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); close() }
    if (e.key === 'Tab') setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const all = [...root.current.querySelectorAll('[role="option"]')]
      const next = all.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
      all[(next + all.length) % all.length].focus()
    }
  }

  return (
    <div ref={root} onKeyDown={onKeyDown} className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-ink/80">
      <span id={id + 'label'}>{label}</span>
      <div className="relative">
        <button
          ref={button} id={id + 'button'} type="button" onClick={toggle}
          aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}label ${id}button`}
          className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[#fffdf8] px-3 py-2 text-left text-base font-normal text-ink focus-visible:outline-2 focus-visible:outline-brand ${open ? 'border-brand ring-2 ring-brand/20' : 'border-line'}`}
        >
          <span className="min-w-0 truncate">{current}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 text-mut transition-transform duration-200 ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {open && (
          <div role="listbox" aria-labelledby={id + 'label'} className={`absolute inset-x-0 z-20 rounded-xl border border-line bg-white p-1 shadow-xl ${up ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}>
            {options.map(([v, text]) => (
              <button
                key={v} type="button" role="option" aria-selected={v === value}
                onClick={() => { onChange(v); close() }}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-base outline-none hover:bg-brand/10 focus-visible:bg-brand/10 ${v === value ? 'font-semibold text-brand-dark' : 'font-normal text-ink'}`}
              >
                {text}
                {v === value && <span aria-hidden>✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
