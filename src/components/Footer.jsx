export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 px-5 py-8 text-center text-sm text-slate-500">
      <p>© {new Date().getFullYear()} PhotoQR. Made for sharing moments.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-5">
        <a href="#/terms" className="transition hover:text-violet-300">Terms</a>
        <a href="#/privacy" className="transition hover:text-violet-300">Privacy</a>
        <a href="mailto:shivamkr8135@gmail.com" className="transition hover:text-violet-300">Contact</a>
      </div>
    </footer>
  )
}
