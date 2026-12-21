const DURATION_MS = 700
const EASING = 'cubic-bezier(0.65, 0, 0.35, 1)'

let active = false

export function isThemeTransitionActive() {
  return active
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Runs `update` (which swaps the theme) and reveals the new theme as a circle
 * growing from `origin` ({ x, y } in viewport px) until it covers the screen.
 * Falls back to an instant swap when View Transitions are unsupported or the
 * user prefers reduced motion.
 */
export async function playThemeTransition(update, origin) {
  const root = document.documentElement

  if (!document.startViewTransition || prefersReducedMotion()) {
    update()
    return
  }

  const x = origin?.x ?? window.innerWidth / 2
  const y = origin?.y ?? window.innerHeight / 2
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  active = true
  // Kill the regular color transitions so the new snapshot is already in its final colors.
  root.classList.add('theme-switching')

  try {
    const transition = document.startViewTransition(update)
    await transition.ready

    root.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: DURATION_MS,
        easing: EASING,
        pseudoElement: '::view-transition-new(root)',
      },
    )

    await transition.finished
  } catch {
    // Transition skipped or aborted: the update callback still ran.
  } finally {
    root.classList.remove('theme-switching')
    active = false
  }
}
