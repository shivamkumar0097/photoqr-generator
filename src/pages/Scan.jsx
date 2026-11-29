import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import jsQR from 'jsqr'
import Footer from '../components/Footer.jsx'
import Brand from '../components/Brand.jsx'

export default function Scan() {
  const [status, setStatus] = useState('Starting camera...')
  const [error, setError] = useState('')
  const scanned = useRef(false)
  const fileInputRef = useRef(null)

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

  async function decodeQrImage(file) {
    const objectUrl = URL.createObjectURL(file)
    const image = await new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Image load failed'))
      img.src = objectUrl
    })
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0, width, height)
    const pixels = context.getImageData(0, 0, width, height)
    URL.revokeObjectURL(objectUrl)
    const result =
      jsQR(pixels.data, width, height, { inversionAttempts: 'dontInvert' }) ||
      jsQR(pixels.data, width, height, { inversionAttempts: 'attemptBoth' })
    return result?.data || ''
  }

  async function onPickImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setStatus('Reading QR from image...')
    try {
      let text = await decodeQrImage(file)
      if (!text) {
        text = await Html5Qrcode.scanFile(file, false)
      }
      const url = text.trim()
      if (/^https?:\/\//.test(url)) {
        setStatus('QR found. Opening gallery...')
        window.location.href = url
      } else {
        setStatus('')
        setError('This QR code is not a valid PhotoQR link.')
      }
    } catch {
      setStatus('')
      setError('No QR code found in that image.')
    }
    event.target.value = ''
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
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onPickImage}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-ghost flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-semibold"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            Choose QR from gallery
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            Saved QR image select karein — valid hone par gallery khul jayegi.
          </p>
        </div>

        <Footer />
      </div>
    </main>
  )
}
