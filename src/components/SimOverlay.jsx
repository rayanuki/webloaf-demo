import { useEffect, useState } from 'react'

// Renders what the native OS would show (toast, notification, share sheet,
// biometric prompt) when running in the browser simulator.
export default function SimOverlay() {
  const [toast, setToast] = useState(null)
  const [notice, setNotice] = useState(null)
  const [sheet, setSheet] = useState(null)
  const [bio, setBio] = useState(false)

  useEffect(() => {
    const h = (e) => {
      const d = e.detail
      if (d.kind === 'toast') { setToast(d); setTimeout(() => setToast(null), d.duration === 'long' ? 3500 : 2000) }
      if (d.kind === 'notice') { setNotice(d); setTimeout(() => setNotice(null), 4000) }
      if (d.kind === 'sheet') setSheet(d)
      if (d.kind === 'biometric') { setBio(true); setTimeout(() => setBio(false), 800) }
    }
    window.addEventListener('sim-ui', h)
    return () => window.removeEventListener('sim-ui', h)
  }, [])

  const pos = { top: 'top-safe-6', center: 'top-1/2', bottom: 'bottom-safe-20 lg:bottom-safe-8' }

  return (
    <>
      {toast && <div className={`fixed left-1/2 z-70 min-w-2/3 max-w-[100vw] -translate-x-1/2 rounded-3xl bg-neutral-800/95 px-5 py-2.5 text-sm text-center text-white ${pos[toast.position] || pos.bottom}`}>{toast.text}</div>}
      {notice && (
        <div className="fixed left-safe-3 right-safe-3 top-safe-3 z-70 flex flex-col rounded-xl bg-white px-4 py-3 shadow-2xl sm:left-auto sm:w-80">
          <b>{notice.title}</b><span className="text-sm">{notice.body}</span>
        </div>
      )}
      {bio && (
        <div className="fixed inset-0 z-80 grid place-content-center gap-2 bg-black/55 text-center text-white">
          <img src="icons/bio.svg" alt="" className="mx-auto size-16 brightness-0 invert" />Simulated biometric prompt
        </div>
      )}
      {sheet && (
        <div className="fixed inset-0 z-80 flex items-end justify-center bg-black/45" onClick={() => setSheet(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-1 rounded-t-2xl bg-white p-5 pb-safe-5">
            <h3 className="text-lg font-bold">Share (simulated)</h3>
            <p className="font-semibold">{sheet.title}</p><p>{sheet.text}</p>
            <p className="break-all text-brand-dark">{sheet.url}</p>
            <button className="mt-2 min-h-11 w-full rounded-lg bg-brand font-semibold text-white" onClick={() => setSheet(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  )
}
