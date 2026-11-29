import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { isCloud, listMedia, uploadMedia } from '../lib/storage.js'

function newEventId() {
  return Math.random().toString(36).slice(2, 8)
}

export default function Admin() {
  const [eventId, setEventId] = useState(() => localStorage.getItem('photosqr-event') || newEventId())
  const [title, setTitle] = useState('Wedding 2026')
  const [date, setDate] = useState('')
  const [files, setFiles] = useState([])
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [qr, setQr] = useState('')

  const visitorUrl = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`
    return `${base}#/e/${eventId}?t=${encodeURIComponent(title || 'Event Photos')}`
  }, [eventId, title])

  useEffect(() => {
    localStorage.setItem('photosqr-event', eventId)
    QRCode.toDataURL(visitorUrl, {
      width: 720,
      margin: 2,
      color: { dark: '#0b1020', light: '#ffffff' },
    }).then(setQr)
    listMedia(eventId).then(setItems).catch(() => setItems([]))
  }, [eventId, visitorUrl])

  async function onUpload() {
    if (!files.length) return
    setBusy(true)
    setMessage(`Uploading ${files.length} files...`)
    try {
      for (const file of files) {
        await uploadMedia(eventId, file)
      }
      setFiles([])
      setItems(await listMedia(eventId))
      setMessage('Upload complete.')
    } catch (error) {
      setMessage(`Upload failed: ${error.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function onCopy() {
    await navigator.clipboard.writeText(visitorUrl)
    setMessage('Link copied.')
  }

  return (
    <main className="min-h-screen bg-[#05070f] px-4 py-8 text-slate-100 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="animate-in flex flex-wrap items-center justify-between gap-4">
          <div>
            <a href="#/" className="btn-ghost inline-block rounded-lg px-2 py-1 text-sm text-violet-300">
              ← Back to home
            </a>
            <h1 className="mt-2 text-3xl font-bold">Upload &amp; Share</h1>
            <p className="mt-1 text-sm text-slate-400">
              Storage: {isCloud ? 'Firebase (shareable)' : 'Local demo (this device only)'}
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
            Event ID: {eventId}
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="card-hover animate-in space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6">
            <div>
              <label className="text-sm text-slate-300">Event name</label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Date</label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Event ID</label>
              <div className="mt-2 flex gap-2">
                <input
                  value={eventId}
                  onChange={(event) => setEventId(event.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-violet-500"
                />
                <button
                  onClick={() => setEventId(newEventId())}
                  className="btn-ghost rounded-xl bg-white/10 px-4 text-sm"
                >
                  New
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-300">Photos &amp; videos</label>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(event) => setFiles([...event.target.files])}
                className="mt-2 w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600 file:px-4 file:py-2 file:text-white"
              />
              {files.length > 0 && <p className="mt-2 text-xs text-slate-400">{files.length} selected</p>}
            </div>
            <button
              onClick={onUpload}
              disabled={busy}
              className="btn-primary w-full rounded-xl bg-violet-600 py-3 font-semibold disabled:opacity-50"
            >
              {busy ? 'Uploading...' : 'Upload'}
            </button>
            {message && <p className="text-sm text-violet-300">{message}</p>}
          </section>

          <section className="card-hover animate-in-delay rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
            <h2 className="text-xl font-semibold">Share QR</h2>
            {qr ? (
              <img src={qr} alt="Event QR code" className="mx-auto mt-5 w-64 rounded-2xl bg-white p-3" />
            ) : (
              <p className="mt-5 text-slate-400">Generating...</p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={qr}
                download={`${eventId}-qr.png`}
                className="btn-primary rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold"
              >
                Download QR
              </a>
              <button
                onClick={onCopy}
                className="btn-ghost rounded-xl bg-white/10 px-5 py-3 text-sm"
              >
                Copy link
              </button>
            </div>
            <p className="mt-4 break-all text-xs text-slate-500">{visitorUrl}</p>
          </section>
        </div>

        <section className="animate-in mt-10">
          <h2 className="text-xl font-semibold">Uploaded ({items.length})</h2>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
            {items.map((item) => (
              <div key={item.name} className="thumb aspect-square overflow-hidden rounded-xl bg-white/5">
                {item.type.startsWith('video') ? (
                  <video src={`${item.url}#t=0.1`} muted className="h-full w-full object-cover" />
                ) : (
                  <img src={item.url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
