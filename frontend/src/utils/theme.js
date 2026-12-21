const THEME_KEY = 'myrail-theme'

export const getInitialTheme = () => {
    if (typeof window === 'undefined') return 'dark'

    try {
        const savedTheme = localStorage.getItem(THEME_KEY)
        if (savedTheme === 'light' || savedTheme === 'dark') {
            return savedTheme
        }
    } catch {
        // Ignore storage errors
    }

    return window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
}

export const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
        localStorage.setItem(THEME_KEY, theme)
    } catch {
        // Ignore storage errors
    }
}

export const toggleTheme = (currentTheme) => {
    return currentTheme === 'dark' ? 'light' : 'dark'
}
