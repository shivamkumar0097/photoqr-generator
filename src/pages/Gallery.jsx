import { useEffect, useState } from 'react'
import { getBlob, listMedia } from '../lib/storage.js'
import Footer from '../components/Footer.jsx'

export default function Gallery({ eventId, title }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState(null)

  useEffect(() => {
    listMedia(eventId)
      .then(setItems)
      .catch(() => setError('Could not load the gallery.'))
      .finally(() => setLoading(false))
  }, [eventId])

  useEffect(() => {
    if (active === null) return
    const onKey = (event) => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowRight') setActive((i) => Math.min(i + 1, items.length - 1))
      if (event.key === 'ArrowLeft') setActive((i) => Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, items.length])

  async function download(item) {
    const blob = await getBlob(item)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = item.name
    link.click()
    URL.revokeObjectURL(url)
  }

  const current = active === null ? null : items[active]

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-slate-100">
      <div className="glow-orb pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />
      <div className="glow-orb pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-fuchsia-600/15 blur-3xl" />

      {items[0] && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 overflow-hidden">
          <img src={items[0].url} alt="" className="h-full w-full scale-110 object-cover opacity-25 blur-2xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070f]/30 via-[#05070f]/70 to-[#05070f]" />
        </div>
      )}

      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <header className="animate-in text-center">
          <a href="#/" className="btn-ghost inline-block rounded-lg px-2 py-1 text-sm text-violet-300">
            ← Back to home
          </a>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-200">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Shared with you
          </div>
          <p className="mt-5 text-xs font-semibold tracking-[0.3em] text-violet-300/80">PHOTOQR</p>
          <h1 className="gradient-text mt-2 break-words text-4xl font-extrabold sm:text-6xl">{title}</h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-300">
              {items.length} {items.length === 1 ? 'file' : 'files'}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-300">
              Original quality
            </span>
          </div>
          <p className="mt-4 text-sm text-slate-400">Tap any photo to view or download it.</p>
        </header>

        {loading && (
          <div className="mt-16 text-center text-slate-400">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-violet-500/30 border-t-violet-400" />
            <p className="mt-4 text-sm">Loading your memories...</p>
          </div>
        )}
        {error && (
          <div className="mt-16 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
            {error}
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="animate-in mt-16 rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-violet-400/40 text-4xl text-violet-300">
              +
            </div>
            <h2 className="mt-5 text-xl font-semibold">No photos yet</h2>
            <p className="mt-2 text-sm text-slate-400">The host has not uploaded anything to this event.</p>
          </div>
        )}

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <button
              key={item.name}
              onClick={() => setActive(index)}
              style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
              className="card-hover animate-in group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg shadow-black/30"
            >
              {item.type.startsWith('video') ? (
                <video
                  src={`${item.url}#t=0.1`}
                  muted
                  playsInline
                  className="thumb h-full w-full object-cover"
                />
              ) : (
                <img
                  src={item.url}
                  alt=""
                  loading="lazy"
                  className="thumb h-full w-full object-cover"
                />
              )}
              <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur">
                {item.type.startsWith('video') ? 'VIDEO' : item.name.split('.').pop()?.toUpperCase()}
              </span>
              {item.type.startsWith('video') && (
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-violet-600/90 text-white shadow-lg">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              )}
            </button>
          ))}
        </div>

        <Footer />
      </div>

      {current && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm" onClick={() => setActive(null)}>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/5 px-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="truncate text-slate-200">{current.name}</p>
              <p className="text-xs text-violet-300">
                {active + 1} of {items.length}
              </p>
            </div>
            <div className="flex flex-shrink-0 gap-2" onClick={(event) => event.stopPropagation()}>
              <button
                onClick={() => download(current)}
                className="btn-primary rounded-xl bg-violet-600 px-4 py-2 font-semibold text-white"
              >
                Download
              </button>
              <button onClick={() => setActive(null)} className="btn-ghost rounded-xl bg-white/10 px-4 py-2">
                Close
              </button>
            </div>
          </div>
          <div
            className="flex flex-1 items-center justify-center px-3 py-4"
            onClick={(event) => event.stopPropagation()}
            onTouchEnd={(event) => {
              const x = event.changedTouches[0].clientX
              if (x > window.innerWidth * 0.7 && active < items.length - 1) setActive(active + 1)
              if (x < window.innerWidth * 0.3 && active > 0) setActive(active - 1)
            }}
          >
            {current.type.startsWith('video') ? (
              <video src={current.url} controls autoPlay className="max-h-full max-w-full rounded-2xl shadow-2xl" />
            ) : (
              <img src={current.url} alt="" className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl" />
            )}
          </div>
          <div className="flex justify-center gap-3 pb-6" onClick={(event) => event.stopPropagation()}>
            <button
              onClick={() => setActive(Math.max(0, active - 1))}
              className="btn-ghost rounded-xl bg-white/10 px-6 py-2 disabled:opacity-40"
              disabled={active === 0}
            >
              Prev
            </button>
            <button
              onClick={() => setActive(Math.min(items.length - 1, active + 1))}
              className="btn-ghost rounded-xl bg-white/10 px-6 py-2 disabled:opacity-40"
              disabled={active === items.length - 1}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
