import Footer from '../components/Footer.jsx'

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] px-5 py-12 text-slate-100">
      <div className="glow-orb pointer-events-none absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-600/30 blur-3xl" />
      <div className="glow-orb pointer-events-none absolute -bottom-40 -right-24 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl text-center">
        <h1 className="gradient-text animate-in text-5xl font-extrabold tracking-tight sm:text-7xl">
          PhotoQR
        </h1>
        <p className="animate-in-delay mt-3 text-xl font-semibold text-violet-200 sm:text-2xl">
          Turn your sweet photos into a QR.
        </p>
        <p className="animate-in-delay mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Upload every photo and video from your event, create one QR code, and let everyone scan it
          to view and download everything instantly. No WhatsApp forwarding needed.
        </p>
        <div className="animate-in-delay relative mx-auto mt-10 flex max-w-lg items-center justify-center gap-3 sm:gap-8">
          <div className="glow-orb pointer-events-none absolute inset-x-10 top-1/2 h-32 -translate-y-1/2 rounded-full bg-violet-600/25 blur-3xl" />
          <div className="relative -rotate-6 rounded-2xl border border-white/20 bg-white/5 p-1.5 shadow-2xl shadow-black/60">
            <img
              src="./photo-sample.jpg"
              alt="Event photo"
              className="h-32 w-28 rounded-xl object-cover sm:h-44 sm:w-36"
            />
          </div>
          <div className="relative flex flex-col items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">photo</span>
            <svg width="64" height="24" viewBox="0 0 64 24" fill="none" className="animate-pulse">
              <path
                d="M2 12h52M46 4l8 8-8 8"
                stroke="#a78bfa"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-violet-300">to QR</span>
          </div>
          <div className="relative rotate-6 rounded-2xl border border-violet-400/40 bg-white p-1.5 shadow-2xl shadow-violet-900/50">
            <img
              src="./qr-sample.png"
              alt="QR code"
              className="h-28 w-28 rounded-xl object-cover sm:h-36 sm:w-36"
            />
          </div>
        </div>

        <div className="animate-in-delay mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#/admin"
            className="btn-primary inline-flex items-center rounded-2xl bg-violet-600 px-8 py-4 font-semibold text-white shadow-lg shadow-violet-900/40"
          >
            Upload
          </a>
          <a
            href="#/scan"
            className="btn-primary inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-8 py-4 font-semibold text-white shadow-lg shadow-violet-900/40"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16" />
            </svg>
            Scan QR
          </a>
        </div>

        <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
          {[
            ['01', 'Upload', 'Drag and drop your photos and videos.'],
            ['02', 'Create QR', 'Download the event QR code or copy the link.'],
            ['03', 'Scan & download', 'Guests scan and get the whole gallery instantly.'],
          ].map(([num, title, text], index) => (
            <div
              key={num}
              className={`card-hover rounded-2xl border border-white/10 bg-white/5 p-5 ${index === 1 ? 'animate-in-delay' : 'animate-in'}`}
            >
              <p className="text-xs font-bold text-violet-400">{num}</p>
              <h2 className="mt-2 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>

      </div>
      <Footer />
    </main>
  )
}
