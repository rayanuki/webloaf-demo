// Floating button shown when a newer version of this page has been published.
export default function RefreshButton() {
  return (
    <button
      type="button"
      onClick={() => location.reload()}
      className="fixed bottom-safe-32 left-1/2 z-40 flex min-h-12 -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-ink px-5 text-sm font-semibold text-[#f6e9c9] shadow-lg lg:right-safe-8 lg:bottom-safe-8 lg:left-auto lg:translate-x-0"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 11a8 8 0 00-14.5-4.5M4 4v4h4M4 13a8 8 0 0014.5 4.5M20 20v-4h-4" /></svg>
      New version available. Refresh
    </button>
  )
}
