import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import Footer from '../components/Footer.jsx'

export default function Scan() {
  const [status, setStatus] = useState('Starting camera...')
  const [error, setError] = useState('')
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

  return (
    <main className="min-h-screen bg-[#05070f] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-lg">
        <a href="#/" className="btn-ghost inline-block rounded-lg px-2 py-1 text-sm text-violet-300">
          ← Back to home
        </a>
        <h1 className="gradient-text animate-in mt-3 text-3xl font-bold">Scan QR code</h1>
        <p className="mt-2 text-sm text-slate-400">
          Scan an event QR code to open the photo gallery directly.
        </p>

        <div className="animate-in-delay mt-6 overflow-hidden rounded-3xl border border-white/10 bg-black">
          <div id="qr-reader" className="w-full" />
        </div>

        {status && <p className="mt-4 text-center text-sm text-violet-300">{status}</p>}
        {error && <p className="mt-4 text-center text-sm text-rose-400">{error}</p>}

        <Footer />
      </div>
    </main>
  )
}
