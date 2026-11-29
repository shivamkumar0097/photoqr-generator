import { lazy, Suspense, useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Admin from './pages/Admin.jsx'
import Gallery from './pages/Gallery.jsx'
import { Terms, Privacy } from './pages/Legal.jsx'
const Scan = lazy(() => import('./pages/Scan.jsx'))

function readRoute() {
  const hash = window.location.hash.slice(1) || '/'
  const [path, query = ''] = hash.split('?')
  return { path, params: new URLSearchParams(query) }
}

export default function App() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    const onChange = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  useEffect(() => {
    const prefetch = () => import('./pages/Scan.jsx')
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(prefetch, 800)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.path])

  useEffect(() => {
    let startX = 0
    let startY = 0
    const onStart = (event) => {
      startX = event.touches[0].clientX
      startY = event.touches[0].clientY
    }
    const onEnd = (event) => {
      const endX = event.changedTouches[0].clientX
      const endY = event.changedTouches[0].clientY
      if (startX > 60 || endX - startX < 80 || Math.abs(endY - startY) > 60) return
      if (window.location.hash && window.location.hash !== '#/') {
        window.location.hash = '#/'
      }
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [])

  if (route.path.startsWith('/e/')) {
    return <Gallery eventId={route.path.slice(3)} title={route.params.get('t') || 'Event Photos'} />
  }
  if (route.path.startsWith('/admin')) {
    return <Admin />
  }
  if (route.path.startsWith('/scan')) {
    return (
      <Suspense fallback={<p className="p-10 text-center text-slate-400">Loading scanner...</p>}>
        <Scan />
      </Suspense>
    )
  }
  if (route.path.startsWith('/terms')) {
    return <Terms />
  }
  if (route.path.startsWith('/privacy')) {
    return <Privacy />
  }
  return <Home />
}
