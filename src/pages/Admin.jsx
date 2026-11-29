import { useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { isCloud, listMedia, uploadMedia } from '../lib/storage.js'
import Footer from '../components/Footer.jsx'

function newEventId() {
  return Math.random().toString(36).slice(2, 8)
}

const titleHints = [
  'Wedding 2026',
  'Birthday Party Photos',
  'Anniversary Celebration',
  'Family Reunion',
]

export default function Admin() {
  const [eventId, setEventId] = useState(newEventId())
  const [title, setTitle] = useState('')
  const [typedTitle, setTypedTitle] = useState('')
  const [files, setFiles] = useState([])
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [storageError, setStorageError] = useState('')
  const [qr, setQr] = useState('')
  const [qrCreated, setQrCreated] = useState(false)
  const [qrError, setQrError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    let index = 0
    let count = 0
    let phase = 'typing'
    let hold = 0
    const timer = setInterval(() => {
      const full = titleHints[index]
      if (phase === 'typing') {
        count += 1
        setTypedTitle(full.slice(0, count))
        if (count >= full.length) phase = 'hold'
      } else if (phase === 'hold') {
        hold += 1
        if (hold > 8) phase = 'erasing'
      } else {
        count -= 1
        setTypedTitle(full.slice(0, Math.max(0, count)))
        if (count <= 0) {
          index = (index + 1) % titleHints.length
          phase = 'typing'
          hold = 0
        }
      }
    }, 60)
    return () => clearInterval(timer)
  }, [])

  const visitorUrl = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`
    return `${base}#/e/${eventId}?t=${encodeURIComponent(title || 'Event Photos')}`
  }, [eventId, title])

  useEffect(() => {
    setQr('')
    setQrCreated(false)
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

  async function uploadFiles(selected) {
    if (!selected.length) return
    setMessage('')
    setBusy(true)
    try {
      for (let index = 0; index < selected.length; index += 1) {
        const file = selected[index]
        setMessage(`Uploading ${index + 1} of ${selected.length}: ${file.name}`)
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

  async function createQr() {
    if (!title.trim()) {
      setQrError('Please enter event name.')
      return
    }
    setQrError('')
    const data = await QRCode.toDataURL(visitorUrl, {
      width: 720,
      margin: 2,
      color: { dark: '#0b1020', light: '#ffffff' },
    })
    setQr(data)
    setQrCreated(true)
    setMessage('QR code is ready.')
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

        {!qrCreated && (
          <div className="mt-8 space-y-8">
          <section className="card-hover animate-in space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6">
            <div>
              <label className="text-sm text-slate-300">Event name</label>
              <div className="relative mt-2">
                <input
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    setQrError('')
                  }}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-violet-500"
                />
                {!title && (
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    {typedTitle}
                    <span className="animate-pulse">|</span>
                  </span>
                )}
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-300">Event ID</label>
              <input
                value={eventId}
                readOnly={items.length > 0}
                onChange={(event) => setEventId(event.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-violet-500 read-only:text-slate-500"
              />
            </div>
            <div>
              <input
                ref={fileInputRef}
                id="media-input"
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(event) => {
                  const selected = [...event.target.files]
                  setFiles(selected)
                  uploadFiles(selected)
                }}
                className="hidden"
                disabled={busy}
              />
              <label
                htmlFor="media-input"
                className={`btn-ghost mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-500/40 bg-violet-500/5 text-center hover:border-violet-400 hover:bg-violet-500/10 ${items.length > 0 ? 'px-5 py-4' : 'px-6 py-8'}`}
              >
                <span className={`font-light leading-none text-violet-300 ${items.length > 0 ? 'text-2xl' : 'text-4xl'}`}>
                  {busy ? '…' : '+'}
                </span>
                <span className={`font-semibold text-slate-100 ${items.length > 0 ? 'mt-1 text-sm' : 'mt-3 text-base'}`}>
                  {busy ? 'Uploading...' : items.length > 0 ? 'Add more' : 'Add your photos and videos'}
                </span>
                {items.length === 0 && !busy && (
                  <span className="mt-1 text-xs text-slate-500">Tap to browse from your device</span>
                )}
              </label>
              {message && <p className="text-sm text-violet-300">{message}</p>}
            </div>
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

          {items.length > 0 && !qrCreated && (
            <button
              onClick={createQr}
              className="btn-primary w-full rounded-xl bg-violet-600 py-3 font-semibold"
            >
              Create my QR code
            </button>
          )}
          {qrError && <p className="text-sm text-rose-400">{qrError}</p>}
          </div>
        )}

        {qrCreated && (
          <div className="mt-8">
            <section className="card-hover animate-in-delay rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
              <h2 className="text-xl font-semibold">Share QR</h2>
              <img src={qr} alt="Event QR code" className="mx-auto mt-5 w-64 rounded-2xl bg-white p-3" />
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
        )}
      </div>
      <Footer />
    </main>
  )
}
