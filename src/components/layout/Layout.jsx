import { useRef } from 'react'
import Header from './Header'
import Footer from './Footer'
import ThemeToggle from '../ThemeToggle'
import useHeroSnap from '../../hooks/useHeroSnap'

function Layout({ landing, children }) {
  const landingRef = useRef(null)
  useHeroSnap(landingRef)

  return (
    <div className="app-canvas">
      <ThemeToggle />
      <Header />
      <div ref={landingRef} className="app-landing">
        {landing}
      </div>
      <main className="app-main">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout
