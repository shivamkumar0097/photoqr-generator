import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import Footer from '../components/Footer.jsx'
import Brand from '../components/Brand.jsx'

export default function Scan() {
  const [status, setStatus] = useState('Starting camera...')
  const [error, setError] = useState('')
  const [showLink, setShowLink] = useState(false)
  const [link, setLink] = useState('')
  const [linkError, setLinkError] = useState('')
  const scanned = useRef(false)

  useEffect(() => {
    let scanner
    let cancelled = false

    async function start() {
      scanner = new Html5Qrcode('qr-reader', { verbose: false })
      try {
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (text) => {
            if (scanned.current || cancelled) return
            const url = text.trim()
            if (/^https?:\/\//.test(url)) {
              scanned.current = true
              setStatus('QR found. Opening gallery...')
              window.location.href = url
            } else {
              setError('This QR code is not a valid PhotoQR link.')
            }
          },
          () => {},
        )
        if (!cancelled) setStatus('Point your camera at a QR code')
      } catch {
        if (!cancelled) {
          setStatus('')
          setError('Camera could not start. Allow camera permission and try again.')
        }
      }
    }

    start()
    return () => {
      cancelled = true
      if (scanner) {
        scanner.stop().then(() => scanner.clear()).catch(() => {})
      }
    }
  }, [])

  function openFromLink() {
    const value = link.trim()
    if (!value) {
      setLinkError('Paste a gallery link or event ID.')
      return
    }
    if (/^https?:\/\//.test(value)) {
      window.location.href = value
      return
    }
    if (/^[a-zA-Z0-9-]+$/.test(value)) {
      window.location.href = `${window.location.origin}${window.location.pathname}#/e/${value}`
      return
    }
    setLinkError('That link does not look valid.')
  }

  return (
    <main className="min-h-screen bg-[#05070f] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-lg">
        <Brand />
        <h1 className="gradient-text animate-in mt-3 text-3xl font-bold">Scan QR code</h1>
        <p className="mt-2 text-sm text-slate-400">
          Scan an event QR code to open the photo gallery directly.
        </p>

        <div className="animate-in-delay mt-6 overflow-hidden rounded-3xl border border-white/10 bg-black">
          <div id="qr-reader" className="w-full" />
        </div>

        {status && <p className="mt-4 text-center text-sm text-violet-300">{status}</p>}
        {error && <p className="mt-4 text-center text-sm text-rose-400">{error}</p>}

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
          <button
            type="button"
            onClick={() => setShowLink((value) => !value)}
            className="btn-ghost flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-semibold"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M8 3v5h8V3M3 15h18" />
            </svg>
            Open with gallery
          </button>
          {showLink && (
            <div className="mt-4">
              <input
                value={link}
                onChange={(event) => {
                  setLink(event.target.value)
                  setLinkError('')
                }}
                placeholder="Paste gallery link or event ID"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500"
              />
              <button
                type="button"
                onClick={openFromLink}
                className="btn-primary mt-3 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold"
              >
                Open gallery
              </button>
              {linkError && <p className="mt-2 text-sm text-rose-400">{linkError}</p>}
              <p className="mt-3 text-center text-xs text-slate-500">
                If someone sent you a link or event ID, paste it here.
              </p>
            </div>
          )}
        </div>

        <Footer />
      </div>
    </main>
  )
}
