import { useEffect } from 'react'

// The hero behaves like a full-screen slide: the page never rests halfway through it.
// Desktop: one wheel/keyboard step slides between the hero and the next section.
// Touch: the page follows the finger, then slides on when the pull passes PULL_RATIO
// of the screen (or is a quick flick), and springs back otherwise.

const DURATION = 750
const PULL_RATIO = 0.22
const FLICK_SPEED = 0.6 // px per ms
const FLICK_MIN = 40 // px
const WHEEL_COOLDOWN = 450 // ms after a slide in which trackpad momentum is swallowed
const EDGE = 2 // px tolerance when deciding whether we sit exactly on a slide

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function jumpTo(y) {
  window.scrollTo({ top: y, behavior: 'instant' })
}

export default function useHeroSnap(landingRef) {
  useEffect(() => {
    const landing = landingRef.current
    if (!landing) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let frame = 0
    let animating = false
    let lockUntil = 0
    let touch = null
    let settleTimer = 0
    let lastY = window.scrollY
    let lastDir = 0

    // Where the next section begins: the hero's bottom edge.
    const target = () => landing.offsetTop + landing.offsetHeight
    const inHero = (y = window.scrollY) => y < target() - EDGE
    const modalOpen = () => document.body.style.overflow === 'hidden'

    const slideTo = (to) => {
      cancelAnimationFrame(frame)
      const from = window.scrollY
      const distance = to - from
      if (Math.abs(distance) < 1 || reducedMotion.matches) {
        jumpTo(to)
        animating = false
        lockUntil = performance.now() + WHEEL_COOLDOWN
        return
      }

      // Shorter distances (e.g. finishing a touch pull) take proportionally less time.
      const duration = Math.max(320, DURATION * Math.min(1, Math.abs(distance) / window.innerHeight))
      const start = performance.now()
      animating = true

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration)
        jumpTo(from + distance * easeInOutCubic(t))
        if (t < 1) {
          frame = requestAnimationFrame(step)
        } else {
          animating = false
          lockUntil = performance.now() + WHEEL_COOLDOWN
        }
      }
      frame = requestAnimationFrame(step)
    }

    // ---------- Wheel (mouse / trackpad) ----------
    const onWheel = (e) => {
      if (modalOpen() || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const y = window.scrollY
      const end = target()

      if (animating || performance.now() < lockUntil) {
        // Swallow momentum while a slide is running or just finished near the hero.
        if (y < end + window.innerHeight * 0.5) e.preventDefault()
        return
      }

      if (e.deltaY > 0 && y < end - EDGE) {
        e.preventDefault()
        slideTo(end)
      } else if (e.deltaY < 0 && y > 0 && y + e.deltaY < end - EDGE) {
        // Scrolling up would enter the hero: slide all the way back instead.
        e.preventDefault()
        slideTo(0)
      }
    }

    // ---------- Keyboard ----------
    const onKeyDown = (e) => {
      if (modalOpen() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const el = document.activeElement
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return

      const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
      const y = window.scrollY
      const end = target()

      if (animating) {
        if ((down || up) && y < end + EDGE) e.preventDefault()
        return
      }
      if (down && y < end - EDGE) {
        e.preventDefault()
        slideTo(end)
      } else if (up && y > 0 && y <= end + EDGE) {
        e.preventDefault()
        slideTo(0)
      }
    }

    // ---------- Touch ----------
    const onTouchStart = (e) => {
      if (modalOpen() || e.touches.length !== 1) {
        touch = null
        return
      }
      const y = window.scrollY
      const end = target()
      // Only take over when the gesture starts on the hero or exactly at the top of the next section.
      if (y > end + EDGE) {
        touch = null
        return
      }
      cancelAnimationFrame(frame)
      animating = false
      const t = e.touches[0]
      touch = {
        x: t.clientX,
        y: t.clientY,
        startScroll: y,
        fromHero: inHero(y),
        axis: null, // 'y' once we own the gesture, 'skip' to leave it to the browser
        lastY: t.clientY,
        lastTime: performance.now(),
        velocity: 0,
      }
    }

    const onTouchMove = (e) => {
      if (!touch || touch.axis === 'skip') return
      const t = e.touches[0]
      const dx = t.clientX - touch.x
      const dy = t.clientY - touch.y // > 0: finger moves down (page goes up)

      if (!touch.axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        if (Math.abs(dx) > Math.abs(dy)) {
          touch.axis = 'skip' // horizontal swipe, e.g. the project strip
          return
        }
        // Sitting on the next section and scrolling further down: normal page scroll.
        if (!touch.fromHero && dy < 0) {
          touch.axis = 'skip'
          return
        }
        touch.axis = 'y'
      }

      if (e.cancelable) e.preventDefault()

      const now = performance.now()
      const dt = Math.max(1, now - touch.lastTime)
      touch.velocity = (t.clientY - touch.lastY) / dt
      touch.lastY = t.clientY
      touch.lastTime = now

      const end = target()
      jumpTo(Math.min(end, Math.max(0, touch.startScroll - dy)))
    }

    const onTouchEnd = () => {
      if (!touch) return
      const g = touch
      touch = null
      if (g.axis !== 'y') return

      const pulled = g.startScroll - window.scrollY // > 0: page moved up (towards hero)
      const distance = Math.abs(pulled)
      const threshold = window.innerHeight * PULL_RATIO
      const flick = Math.abs(g.velocity) > FLICK_SPEED && distance > FLICK_MIN

      if (g.fromHero) {
        // Pulled up from the hero: go on to the next section, or settle back on the hero.
        const goingDown = window.scrollY > g.startScroll
        slideTo(goingDown && (distance > threshold || flick) ? target() : 0)
      } else {
        // Pulled down from the next section: return to the hero, or stay put.
        slideTo(pulled > 0 && (distance > threshold || flick) ? 0 : target())
      }
    }

    // ---------- Fallback: never come to rest inside the hero ----------
    // Catches scrollbar drags, touch momentum from further down, resizes, etc.
    const onScroll = () => {
      const y = window.scrollY
      if (y !== lastY) lastDir = y > lastY ? 1 : -1
      lastY = y
      clearTimeout(settleTimer)
      if (animating || touch) return
      settleTimer = setTimeout(() => {
        if (animating || touch || modalOpen()) return
        const now = window.scrollY
        if (now > EDGE && inHero(now)) slideTo(lastDir < 0 ? 0 : target())
      }, 140)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settleTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
    }
  }, [landingRef])
}
