const RECENT_KEY = 'mr-recent-journeys'
const SAVED_KEY = 'mr-saved-trains'
const MAX_RECENT = 6

const readJson = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

const writeJson = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        // Ignore storage errors (private mode / quota)
    }
}

/**
 * Current calendar date in Asia/Kolkata as yyyy-MM-dd.
 */
export const getIstToday = () =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
    }).format(new Date())

/**
 * Add or subtract days from a yyyy-MM-dd string without local timezone drift.
 */
export const addDaysIso = (isoDate, deltaDays) => {
    const date = new Date(`${isoDate}T00:00:00Z`)
    date.setUTCDate(date.getUTCDate() + deltaDays)
    return date.toISOString().slice(0, 10)
}

/**
 * Format an ISO yyyy-MM-dd date string in UTC so it matches the IST date label.
 */
export const formatIsoDate = (
    isoDate,
    options = { weekday: 'short', day: 'numeric', month: 'short' }
) =>
    new Intl.DateTimeFormat('en-GB', {
        ...options,
        timeZone: 'UTC',
    }).format(new Date(`${isoDate}T00:00:00Z`))

/**
 * Build the 5-day chip list: Today and the 4 days prior in Asia/Kolkata.
 */
export const getIstDateOptions = (todayIso = getIstToday()) =>
    Array.from({ length: 5 }, (_, index) => {
        const value = addDaysIso(todayIso, -index)
        return {
            value,
            topLabel:
                index === 0
                    ? 'Today'
                    : formatIsoDate(value, { weekday: 'short' }),
            dayNumber: formatIsoDate(value, { day: 'numeric' }),
            ariaLabel: formatIsoDate(value),
        }
    })

export const getRecentJourneys = () => {
    const list = readJson(RECENT_KEY, [])
    return Array.isArray(list) ? list : []
}

export const saveRecentJourney = (entry) => {
    const current = getRecentJourneys()
    const next = [
        entry,
        ...current.filter((item) => item.number !== entry.number),
    ].slice(0, MAX_RECENT)
    writeJson(RECENT_KEY, next)
    return next
}

export const clearRecentJourneys = () => {
    writeJson(RECENT_KEY, [])
    return []
}

export const getSavedTrains = () => {
    const list = readJson(SAVED_KEY, [])
    return Array.isArray(list) ? list : []
}

export const toggleSavedTrain = (entry) => {
    const current = getSavedTrains()
    const exists = current.some((item) => item.number === entry.number)
    const next = exists
        ? current.filter((item) => item.number !== entry.number)
        : [entry, ...current]
    writeJson(SAVED_KEY, next)
    return { list: next, saved: !exists }
}
