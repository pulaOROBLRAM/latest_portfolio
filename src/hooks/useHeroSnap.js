import { useEffect } from 'react'

// The hero behaves like a full-screen slide: the page never rests halfway through it.
// Desktop: one wheel/keyboard step slides between the hero and the next section.
// Touch: the page follows the finger, then slides on when the pull passes PULL_RATIO of
// the screen (or is a quick flick), and springs back otherwise.
//
// Smoothness: nothing here animates the scroll position frame by frame. A JS scroll loop
// runs on the main thread, and iOS Safari caps requestAnimationFrame at 60 fps (30 fps in
// Low Power Mode). Instead every slide is a FLIP:
//   1. jump the real scroll position straight to the destination,
//   2. in the same frame, offset the page with an equal and opposite transform so nothing
//      visibly moves,
//   3. let a Web Animation ease that transform back to zero.
// Transform animations run on the compositor, at the display's refresh rate and unaffected
// by main-thread work, and the page ends on its real scroll position with no transform.
// While a finger drags, the page follows it via the same transform (no scroll, no layout).

const DURATION = 750 // a full-screen wheel/keyboard slide
const MIN_DURATION = 300
const RELEASE_MIN = 260 // touch release: duration adapts to the finger's speed...
const RELEASE_MAX = 560 // ...within these bounds
const PULL_RATIO = 0.22
const FLICK_SPEED = 0.45 // px per ms
const FLICK_MIN = 24 // px
const WHEEL_COOLDOWN = 450 // ms after a slide in which trackpad momentum is swallowed
const EDGE = 2 // px tolerance when deciding whether we sit exactly on a slide

const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)' // easeInOutCubic
// easeOutCubic: starts at 3× its average speed, which lets a release continue at the
// finger's own speed (duration = 3 × distance / speed) instead of lurching.
const EASE_OUT = 'cubic-bezier(0.33, 1, 0.68, 1)'

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

function jumpTo(y) {
  window.scrollTo({ top: y, behavior: 'instant' })
}

export default function useHeroSnap(landingRef, trackRef) {
  useEffect(() => {
    const landing = landingRef.current
    const track = trackRef.current
    if (!landing || !track) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let anim = null // the running slide (a Web Animation on the track)
    let animTo = 0 // where it is heading
    let offset = 0 // inline translateY on the track while a finger holds it
    let lockUntil = 0
    let touch = null
    let settleTimer = 0
    let lastY = window.scrollY
    let lastDir = 0

    // Where the next section begins: the hero's bottom edge.
    const target = () => landing.offsetTop + landing.offsetHeight
    const inHero = (y = window.scrollY) => y < target() - EDGE
    const modalOpen = () => document.body.style.overflow === 'hidden'

    const setOffset = (px) => {
      offset = px
      track.style.transform = px ? `translate3d(0, ${px}px, 0)` : ''
    }

    // Stop a running slide exactly where it is on screen, so a finger can grab it.
    const freeze = () => {
      if (!anim) return
      const t = getComputedStyle(track).transform
      const px = t && t !== 'none' ? new DOMMatrixReadOnly(t).m42 : 0
      anim.cancel()
      anim = null
      setOffset(px)
    }

    const settle = () => {
      anim = null
      track.style.willChange = ''
      lockUntil = performance.now() + WHEEL_COOLDOWN
    }

    // Slide to scroll position `to`, from wherever the page currently looks to be.
    // `speed` (px/ms) is the finger's release speed, if any.
    const slideTo = (to, speed = 0) => {
      freeze()
      const visual = window.scrollY - offset // what's on screen right now
      const distance = to - visual

      if (Math.abs(to - window.scrollY) >= 1) jumpTo(to)
      setOffset(0)
      if (Math.abs(distance) < 1 || reducedMotion.matches) {
        settle()
        return
      }

      let duration, easing
      if (speed > 0) {
        duration = clamp((3 * Math.abs(distance)) / speed, RELEASE_MIN, RELEASE_MAX)
        easing = EASE_OUT
      } else {
        duration = Math.max(MIN_DURATION, DURATION * Math.min(1, Math.abs(distance) / window.innerHeight))
        easing = EASE_IN_OUT
      }

      track.style.willChange = 'transform'
      animTo = to
      const a = track.animate(
        [{ transform: `translate3d(0, ${distance}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration, easing },
      )
      anim = a
      a.onfinish = () => {
        if (anim === a) settle()
      }
    }

    // ---------- Wheel (mouse / trackpad) ----------
    const onWheel = (e) => {
      if (modalOpen() || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const y = window.scrollY
      const end = target()

      if (anim || touch || performance.now() < lockUntil) {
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

      if (anim) {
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
      // Only take over when the gesture starts on the hero or exactly at the top of the next section.
      if (y > target() + EDGE && !anim) {
        touch = null
        return
      }
      const interrupted = !!anim
      freeze()
      const t = e.touches[0]
      const startVisual = y - offset
      touch = {
        x: t.clientX,
        y: t.clientY,
        scroll: y,
        base: offset,
        startVisual,
        fromHero: inHero(startVisual),
        resumeTo: interrupted ? animTo : null,
        axis: null, // 'y' once we own the gesture, 'skip' to leave it to the browser
        lastY: t.clientY,
        lastTime: performance.now(),
        velocity: 0, // px/ms, > 0: finger moving down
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
        if (!touch.fromHero && dy < 0 && !touch.base) {
          touch.axis = 'skip'
          return
        }
        touch.axis = 'y'
        track.style.willChange = 'transform'
      }

      if (e.cancelable) e.preventDefault()

      const now = performance.now()
      const dt = Math.max(1, now - touch.lastTime)
      const v = (t.clientY - touch.lastY) / dt
      touch.velocity = touch.velocity * 0.2 + v * 0.8 // light smoothing against jittery samples
      touch.lastY = t.clientY
      touch.lastTime = now

      // Follow the finger with a transform only: no scrolling, no layout.
      const visual = clamp(touch.scroll - touch.base - dy, 0, target())
      setOffset(touch.scroll - visual)
    }

    const onTouchEnd = () => {
      if (!touch) return
      const g = touch
      touch = null

      if (g.axis !== 'y') {
        // A tap or sideways swipe that caught a slide mid-way: let it carry on.
        if (g.resumeTo !== null) slideTo(g.resumeTo)
        return
      }

      const end = target()
      const visual = window.scrollY - offset
      const moved = Math.abs(visual - g.startVisual)
      // The finger stopped before lifting: no flick.
      const velocity = performance.now() - g.lastTime > 90 ? 0 : g.velocity
      const pull = window.innerHeight * PULL_RATIO

      let to
      if (velocity < -FLICK_SPEED && moved > FLICK_MIN) to = end // flicked up: next section
      else if (velocity > FLICK_SPEED && moved > FLICK_MIN) to = 0 // flicked down: hero
      else if (g.startVisual < end / 2) to = visual > pull ? end : 0
      else to = visual < end - pull ? 0 : end

      // Only carry the finger's speed into the slide if it is heading the same way.
      const towards = Math.sign(to - visual) === Math.sign(-velocity)
      slideTo(to, towards ? Math.abs(velocity) : 0)
    }

    // ---------- Fallback: never come to rest inside the hero ----------
    // Catches scrollbar drags, touch momentum from further down, resizes, etc.
    const onScroll = () => {
      const y = window.scrollY
      if (y !== lastY) lastDir = y > lastY ? 1 : -1
      lastY = y
      clearTimeout(settleTimer)
      if (anim || touch) return
      settleTimer = setTimeout(() => {
        if (anim || touch || modalOpen()) return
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
      anim?.cancel()
      setOffset(0)
      track.style.willChange = ''
      clearTimeout(settleTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
    }
  }, [landingRef, trackRef])
}
