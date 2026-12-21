import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { playThemeTransition } from '../utils/playThemeTransition'

const STORAGE_KEY = 'theme'

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // localStorage unavailable
  }
  return null
}

function getInitialTheme() {
  return getStoredTheme() ?? getSystemTheme() ?? 'light'
}

function setThemeAttributes(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  document.body.setAttribute('data-theme', theme)
}

function applyTheme(theme, { animate = false, origin, onCommit } = {}) {
  const update = () => {
    setThemeAttributes(theme)
    onCommit?.()
  }

  if (!animate) {
    update()
    return Promise.resolve()
  }

  return playThemeTransition(update, origin)
}

applyTheme(getInitialTheme())

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme)

  useEffect(() => {
    if (getStoredTheme()) return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      const next = getSystemTheme()
      applyTheme(next, { animate: false })
      setThemeState(next)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const setTheme = useCallback((next) => {
    applyTheme(next, { animate: false })
    setThemeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // localStorage unavailable
    }
  }, [])

  // origin: { x, y } viewport point the reveal circle grows from (the toggle button)
  const toggleTheme = useCallback(async (origin) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // localStorage unavailable
    }
    await applyTheme(next, {
      animate: true,
      origin,
      // Commit React state inside the swap so the button icon/label land in the new snapshot.
      onCommit: () => flushSync(() => setThemeState(next)),
    })
  }, [theme])

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' }
}
