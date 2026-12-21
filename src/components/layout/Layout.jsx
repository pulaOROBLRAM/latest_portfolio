import { useRef } from 'react'
import Header from './Header'
import Footer from './Footer'
import ThemeToggle from '../ThemeToggle'
import useHeroSnap from '../../hooks/useHeroSnap'

function Layout({ landing, children }) {
  const landingRef = useRef(null)
  const trackRef = useRef(null)
  useHeroSnap(landingRef, trackRef)

  return (
    <div className="app-canvas">
      <ThemeToggle />
      <Header />
      {/* The scrolling content (not the fixed header/toggle/backdrop): useHeroSnap slides it
          with a compositor transform between the hero and the next section. */}
      <div ref={trackRef} className="app-track">
        <div ref={landingRef} className="app-landing">
          {landing}
        </div>
        <main className="app-main">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default Layout
