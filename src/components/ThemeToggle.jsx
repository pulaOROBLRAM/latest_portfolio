import { useRef, useState } from 'react'
import { isThemeTransitionActive } from '../utils/playThemeTransition'
import { useTheme } from '../hooks/useTheme'

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const busyRef = useRef(false)
  const [isBusy, setIsBusy] = useState(false)
  const isDark = theme === 'dark'
  const nextMode = isDark ? 'Light' : 'Dark'

  const handleClick = async (event) => {
    if (busyRef.current || isThemeTransitionActive()) return

    // Grow the new theme from the button's center (works for mouse, touch and keyboard).
    const rect = event.currentTarget.getBoundingClientRect()
    const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }

    busyRef.current = true
    setIsBusy(true)
    try {
      await toggleTheme(origin)
    } finally {
      busyRef.current = false
      setIsBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isBusy}
      aria-label={`Switch to ${nextMode.toLowerCase()} mode`}
      aria-busy={isBusy}
      className="theme-toggle"
    >
      <span className="theme-toggle__icon" aria-hidden="true">
        {isDark ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </span>
      <span className="theme-toggle__label">{nextMode} mode</span>
    </button>
  )
}

export default ThemeToggle
