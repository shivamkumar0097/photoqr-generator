import { useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { isCloud, listMedia, uploadMedia } from '../lib/storage.js'
import Footer from '../components/Footer.jsx'

function newEventId() {
  return Math.random().toString(36).slice(2, 8)
}

export default function Admin() {
  const [eventId, setEventId] = useState(newEventId())
  const [title, setTitle] = useState('Wedding 2026')
  const [date, setDate] = useState('')
  const [files, setFiles] = useState([])
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [storageError, setStorageError] = useState('')
  const [qr, setQr] = useState('')
  const fileInputRef = useRef(null)

  const visitorUrl = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`
    return `${base}#/e/${eventId}?t=${encodeURIComponent(title || 'Event Photos')}`
  }, [eventId, title])

  useEffect(() => {
    QRCode.toDataURL(visitorUrl, {
      width: 720,
      margin: 2,
      color: { dark: '#0b1020', light: '#ffffff' },
    }).then(setQr)
    listMedia(eventId)
      .then((media) => {
        setItems(media)
        setStorageError('')
      })
      .catch((error) => {
        setItems([])
        setStorageError(error.message || 'Storage is not available.')
      })
  }, [eventId, visitorUrl])

  async function onUpload() {
    if (!files.length) return
    setBusy(true)
    try {
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index]
        setMessage(`Uploading ${index + 1} of ${files.length}: ${file.name}`)
        await Promise.race([
          uploadMedia(eventId, file),
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error('Upload timed out. Check Supabase Storage setup.')),
              45000,
            ),
          ),
        ])
      }
      if (fileInputRef.current) fileInputRef.current.value = ''
      setFiles([])
      setItems(await listMedia(eventId))
      setStorageError('')
      setMessage('Upload complete. Your QR is ready.')
    } catch (error) {
      setMessage(`Upload failed: ${error.message}`)
    } finally {
      setBusy(false)
    }
  }

  function onNewEvent() {
    if (fileInputRef.current) fileInputRef.current.value = ''
    setFiles([])
    setItems([])
    setQr('')
    setMessage('New event ready.')
    setEventId(newEventId())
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
              Storage: {isCloud ? 'Supabase (shareable)' : 'Local demo (this device only)'}
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
            Event ID: {eventId}
          </span>
        </div>

        {(storageError || !isCloud) && (
          <div className="animate-in mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <p className="font-semibold">Storage is not ready.</p>
            <p className="mt-1 text-rose-200/80">
              {storageError || 'Add the Supabase keys to .env.'} Create a public bucket named
              event-media and allow public select and insert in Storage policies.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-8">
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
                  onClick={onNewEvent}
                  className="btn-ghost rounded-xl bg-white/10 px-4 text-sm"
                >
                  New
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-300">Photos &amp; videos</label>
              <input
                ref={fileInputRef}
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

          {items.length > 0 && (
            <section className="animate-in rounded-3xl border border-white/10 bg-white/5 p-6">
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
          )}

          {items.length > 0 ? (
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
          ) : (
            <section className="card-hover animate-in-delay rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
              <h2 className="text-xl font-semibold">Share QR</h2>
              <div className="mx-auto mt-6 flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-white/20 text-4xl font-bold text-white/20">
                QR
              </div>
              <p className="mt-5 text-sm text-slate-400">
                Upload at least one photo to create your QR code.
              </p>
            </section>
          )}
        </div>
      </div>
      <Footer />
    </main>
  )
}
