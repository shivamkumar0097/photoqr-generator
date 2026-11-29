import { useEffect, useState } from 'react'
import JSZip from 'jszip'
import { getBlob, listMedia } from '../lib/storage.js'
import Footer from '../components/Footer.jsx'

export default function Gallery({ eventId, title }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState(null)
  const [zipping, setZipping] = useState(false)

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

  async function downloadAll() {
    setZipping(true)
    const zip = new JSZip()
    for (const item of items) {
      zip.file(item.name, await getBlob(item))
    }
    const blob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${eventId}-photos.zip`
    link.click()
    URL.revokeObjectURL(url)
    setZipping(false)
  }

  const current = active === null ? null : items[active]

  return (
    <main className="min-h-screen bg-[#05070f] px-3 py-8 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <header className="animate-in px-2 text-center">
          <a href="#/" className="btn-ghost inline-block rounded-lg px-2 py-1 text-sm text-violet-300">
            ← Back to home
          </a>
          <p className="mt-2 text-xs font-semibold tracking-[0.3em] text-violet-300">PHOTOQR</p>
          <h1 className="gradient-text mt-2 text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-slate-400">{items.length} photos &amp; videos</p>
          {items.length > 0 && (
            <button
              onClick={downloadAll}
              disabled={zipping}
              className="btn-primary mt-4 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {zipping ? 'Preparing...' : 'Download all (ZIP)'}
            </button>
          )}
        </header>

        {loading && <p className="mt-12 text-center text-slate-400">Loading...</p>}
        {error && <p className="mt-12 text-center text-rose-400">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <p className="mt-12 text-center text-slate-400">No photos have been uploaded yet.</p>
        )}

        <div className="mt-6 grid grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-6">
          {items.map((item, index) => (
            <button
              key={item.name}
              onClick={() => setActive(index)}
              className="thumb aspect-square overflow-hidden rounded-lg bg-white/5"
            >
              {item.type.startsWith('video') ? (
                <video src={`${item.url}#t=0.1`} muted className="h-full w-full object-cover" />
              ) : (
                <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      </div>

      <Footer />

      {current && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95" onClick={() => setActive(null)}>
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="truncate text-slate-300">{current.name}</span>
            <div className="flex gap-2" onClick={(event) => event.stopPropagation()}>
              <button
                onClick={() => download(current)}
                className="btn-primary rounded-lg bg-violet-600 px-4 py-2 font-semibold"
              >
                Download
              </button>
              <button onClick={() => setActive(null)} className="btn-ghost rounded-lg bg-white/10 px-4 py-2">
                Close
              </button>
            </div>
          </div>
          <div
            className="flex flex-1 items-center justify-center px-3 pb-4"
            onClick={(event) => event.stopPropagation()}
            onTouchEnd={(event) => {
              const x = event.changedTouches[0].clientX
              if (x > window.innerWidth * 0.7 && active < items.length - 1) setActive(active + 1)
              if (x < window.innerWidth * 0.3 && active > 0) setActive(active - 1)
            }}
          >
            {current.type.startsWith('video') ? (
              <video src={current.url} controls autoPlay className="max-h-full max-w-full rounded-lg" />
            ) : (
              <img src={current.url} alt="" className="max-h-full max-w-full rounded-lg object-contain" />
            )}
          </div>
          <div className="flex justify-center gap-3 pb-5" onClick={(event) => event.stopPropagation()}>
            <button
              onClick={() => setActive(Math.max(0, active - 1))}
              className="btn-ghost rounded-lg bg-white/10 px-5 py-2"
            >
              Prev
            </button>
            <button
              onClick={() => setActive(Math.min(items.length - 1, active + 1))}
              className="btn-ghost rounded-lg bg-white/10 px-5 py-2"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
