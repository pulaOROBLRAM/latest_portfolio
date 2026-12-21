import { useState, useEffect, useRef, useLayoutEffect } from 'react'

function Header() {
  const [activeSection, setActiveSection] = useState('hero')
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })
  const pillsRef = useRef(null)
  const pillRefs = useRef({})

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Contact', href: '#contact' }
  ]

  useEffect(() => {
    const sections = ['hero', 'about', 'contact'].map(id =>
      document.getElementById(id)
    ).filter(Boolean)

    let frame = 0
    let last = null

    // At most once per frame, after the frame's scroll has been applied: reading layout
    // straight from every scroll event competes with the scroll itself on the main thread.
    const update = () => {
      frame = 0
      let current = 'hero'

      // getBoundingClientRect().top is already relative to the viewport
      for (let i = sections.length - 1; i >= 0; i--) {
        if (sections[i].getBoundingClientRect().top <= 120) {
          current = sections[i].id
          break
        }
      }

      if (current !== last) {
        last = current
        setActiveSection(current)
      }
    }

    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    update()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = pillsRef.current
      const activeEl = pillRefs.current[activeSection]

      if (!container || !activeEl) {
        setIndicator((prev) => ({ ...prev, ready: false }))
        return
      }

      const containerRect = container.getBoundingClientRect()
      const activeRect = activeEl.getBoundingClientRect()

      setIndicator({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
        ready: true,
      })
    }

    updateIndicator()
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [activeSection])

  return (
    <header className="site-header">
      <nav className="max-w-7xl mx-auto px-6 py-4 sm:py-1 flex justify-between items-center">
        <a href="#hero" className="site-header__logo" aria-label="Khaki — home">
          <span className="site-header__logo-mark" aria-hidden="true" />
        </a>

        <div ref={pillsRef} className="site-header__pills">
          <span
            className={`site-header__pill-indicator${indicator.ready ? ' site-header__pill-indicator--ready' : ''}`}
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: indicator.width,
            }}
          />
          <ul className="site-header__pills-list" role="list">
            {navLinks.map((link) => {
              const id = link.href.substring(1)
              const isActive = activeSection === id

              return (
                <li key={link.name}>
                  <a
                    ref={(el) => {
                      pillRefs.current[id] = el
                    }}
                    href={link.href}
                    className={`site-header__pill${isActive ? ' site-header__pill--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.name}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>
    </header>
  )
}

export default Header
