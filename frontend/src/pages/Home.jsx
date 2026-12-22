import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { BorderBeam } from 'border-beam'
import { ArrowRight, Search, Star } from 'lucide-react'
import { toast } from 'sonner'
import { trainQueryOptions, trainKeys } from '../query/queries/trainQueries'
import { KNOWN_TRAINS, findKnownTrain } from '../data/knownTrains'
import {
    clearRecentJourneys,
    formatIsoDate,
    getIstToday,
    getRecentJourneys,
    getSavedTrains,
    saveRecentJourney,
    toggleSavedTrain,
} from '../utils/journeyStorage'
import RailNetworkCanvas from '../components/home/RailNetworkCanvas'
import AmbientBackdrop from '../components/home/AmbientBackdrop'
import DateStrip from '../components/home/DateStrip'
import DepartureOverlay from '../components/home/DepartureOverlay'
import TrackDivider from '../components/ui/TrackDivider'
import '../components/ui/TrackDivider.css'
import './Home.css'

const formatStationLabel = (raw) => {
    if (!raw) return ''
    if (raw === raw.toUpperCase() && raw.length > 3) {
        return raw
            .toLowerCase()
            .replace(/\b\w/g, (ch) => ch.toUpperCase())
    }
    return raw
}

const getStatusLabel = (status, delay) => {
    if (status === 'completed') {
        return { text: 'Completed', tone: 'ok' }
    }
    if (status === 'yet_to_start') {
        return { text: 'Yet to start', tone: 'mute' }
    }
    if (delay && /late|min/i.test(delay)) {
        return { text: delay, tone: 'late' }
    }
    return { text: 'Running', tone: 'ok' }
}

function Home() {
    const [query, setQuery] = useState('')
    const [journeyDate, setJourneyDate] = useState(getIstToday)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [shaking, setShaking] = useState(false)
    const [sugOpen, setSugOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)
    const [recent, setRecent] = useState(getRecentJourneys)
    const [saved, setSaved] = useState(getSavedTrains)
    const [departure, setDeparture] = useState(null)

    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { theme = 'dark' } = useOutletContext() ?? {}
    const formRef = useRef(null)
    const inputRef = useRef(null)
    const shakeTimerRef = useRef(null)
    const departTimerRef = useRef(null)

    useEffect(() => {
        return () => {
            clearTimeout(shakeTimerRef.current)
            clearTimeout(departTimerRef.current)
        }
    }, [])

    // Merge real recent & saved trains with starter suggestions (deduplicated by train number).
    const catalog = useMemo(() => {
        const map = new Map()
        for (const item of [...saved, ...recent, ...KNOWN_TRAINS]) {
            if (!item?.number || map.has(item.number)) continue
            map.set(item.number, {
                number: item.number,
                name: item.name || `Train ${item.number}`,
                origin: item.origin || '',
                destination: item.destination || '',
            })
        }
        return Array.from(map.values())
    }, [recent, saved])

    const suggestions = useMemo(() => {
        const trimmed = query.trim().toLowerCase()
        if (!trimmed) return catalog
        return catalog.filter((item) =>
            `${item.number} ${item.name} ${item.origin} ${item.destination}`
                .toLowerCase()
                .includes(trimmed)
        )
    }, [catalog, query])

    const safeActiveIndex = suggestions.length
        ? Math.min(activeIndex, suggestions.length - 1)
        : 0

    const triggerShake = (message) => {
        setShaking(false)
        window.requestAnimationFrame(() => {
            setShaking(true)
            clearTimeout(shakeTimerRef.current)
            shakeTimerRef.current = setTimeout(() => setShaking(false), 360)
        })
        if (message) toast(message)
        inputRef.current?.focus()
    }

    const runTrainSearch = async (rawNumber, dateOverride) => {
        const targetNumber = String(rawNumber || '').trim()
        const targetDate = dateOverride || journeyDate

        if (!/^\d{5}$/.test(targetNumber)) {
            setError('')
            triggerShake(
                targetNumber
                    ? 'Enter a 5-digit train number'
                    : 'Type a train number or name'
            )
            return
        }

        const wasCached = Boolean(
            queryClient.getQueryData(
                trainKeys.detail(targetNumber, targetDate)
            )
        )

        setSugOpen(false)
        setError('')
        setLoading(true)

        try {
            const data = await queryClient.fetchQuery(
                trainQueryOptions(targetNumber, targetDate)
            )

            if (data.status === 'yet_to_start') {
                const msg =
                    'This train has not started its journey yet. Try changing the start date.'
                setError(msg)
                triggerShake(msg)
                return
            }

            const firstStop = data?.stations?.[0]
            const lastStop =
                data?.stations?.[data.stations.length - 1]
            const known = findKnownTrain(targetNumber)
            const currentStop =
                data?.stations?.find((st) => st.current) ||
                data?.stations?.findLast?.((st) => st.completed)

            const recentEntry = {
                number: targetNumber,
                name: known?.name || `Train ${targetNumber}`,
                origin:
                    formatStationLabel(firstStop?.station) ||
                    known?.origin ||
                    '',
                destination:
                    formatStationLabel(lastStop?.station) ||
                    known?.destination ||
                    '',
                date: targetDate,
                status: data?.status || 'running',
                delay: currentStop?.delay || '',
            }

            setRecent(saveRecentJourney(recentEntry))
            setError('')

            const reducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches
            const destUrl = `/journey/${targetNumber}?date=${targetDate}`

            if (wasCached || reducedMotion) {
                navigate(destUrl)
                return
            }

            setDeparture({
                trainNumber: targetNumber,
                originCode:
                    firstStop?.stationCode ||
                    known?.origin?.slice(0, 4).toUpperCase() ||
                    'DEP',
                destinationCode:
                    lastStop?.stationCode ||
                    known?.destination?.slice(0, 4).toUpperCase() ||
                    'ARR',
            })

            departTimerRef.current = setTimeout(() => {
                navigate(destUrl)
            }, 1050)
        } catch (err) {
            const msg = err?.message || 'Unable to fetch train status.'
            setError(msg)
            triggerShake(msg)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (loading) return

        const trimmed = query.trim()
        if (/^\d{5}$/.test(trimmed)) {
            runTrainSearch(trimmed)
            return
        }

        if (trimmed && suggestions[safeActiveIndex]) {
            const picked = suggestions[safeActiveIndex]
            setQuery(picked.number)
            runTrainSearch(picked.number)
            return
        }

        setError('')
        triggerShake(
            trimmed ? 'No train matches that' : 'Type a train number or name'
        )
    }

    const handleInputKeyDown = (e) => {
        if (e.key === 'Escape') {
            setSugOpen(false)
            return
        }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && suggestions.length) {
            e.preventDefault()
            if (!sugOpen) setSugOpen(true)
            setActiveIndex((prev) =>
                (prev + (e.key === 'ArrowDown' ? 1 : -1) + suggestions.length) %
                suggestions.length
            )
        }
    }

    const handleFormBlur = (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setTimeout(() => {
                if (!formRef.current?.contains(document.activeElement)) {
                    setSugOpen(false)
                }
            }, 120)
        }
    }

    const handleToggleSave = (entry) => {
        const result = toggleSavedTrain({
            number: entry.number,
            name: entry.name,
            origin: entry.origin,
            destination: entry.destination,
        })
        setSaved(result.list)
        toast(result.saved ? `Saved ${entry.number}` : `Removed ${entry.number}`)
    }

    const handleClearRecent = () => {
        setRecent(clearRecentJourneys())
        toast('Cleared recent journeys')
    }

    const isSaved = (number) => saved.some((item) => item.number === number)

    const renderRow = (entry, showMeta) => {
        const savedState = isSaved(entry.number)
        const routeText =
            entry.origin && entry.destination
                ? `${entry.origin} → ${entry.destination}`
                : 'Live running status'
        const statusInfo = showMeta
            ? getStatusLabel(entry.status, entry.delay)
            : null
        const dateLabel =
            showMeta && entry.date
                ? entry.date === getIstToday()
                    ? 'Today'
                    : formatIsoDate(entry.date, { day: 'numeric', month: 'short' })
                : ''

        return (
            <div key={entry.number} className="mr-line">
                <button
                    type="button"
                    className="mr-line__go"
                    onClick={() => {
                        setQuery(entry.number)
                        runTrainSearch(entry.number, entry.date || journeyDate)
                    }}
                    disabled={loading}
                >
                    <span className="mr-tno">{entry.number}</span>
                    <span className="mr-line__body">
                        <b className="mr-line__name">{entry.name}</b>
                        <span className="mr-line__route">{routeText}</span>
                        {statusInfo && (
                            <span className="mr-line__meta">
                                {dateLabel && <span>{dateLabel} · </span>}
                                <span
                                    className={`mr-tone--${statusInfo.tone}`}
                                >
                                    {statusInfo.text}
                                </span>
                            </span>
                        )}
                    </span>
                </button>

                <button
                    type="button"
                    className={`mr-ib mr-star${savedState ? ' mr-star--on' : ''}`}
                    onClick={() => handleToggleSave(entry)}
                    aria-pressed={savedState}
                    aria-label={
                        savedState
                            ? `Remove ${entry.number} from saved trains`
                            : `Save ${entry.number}`
                    }
                    title={savedState ? 'Remove' : 'Save'}
                >
                    <Star size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
            </div>
        )
    }

    if (departure) {
        return (
            <div className="mr-wrap">
                <DepartureOverlay
                    originCode={departure.originCode}
                    destinationCode={departure.destinationCode}
                    trainNumber={departure.trainNumber}
                />
            </div>
        )
    }

    return (
        <div className="mr-wrap mr-home-view">
            <AmbientBackdrop />

            {/* Hero with live rail network background */}
            <div className="mr-home-stage">
                <RailNetworkCanvas />

                <section className="mr-home-hero" aria-labelledby="mr-hero-title">
                    <div className="mr-home-hero__inner">
                        <h1 id="mr-hero-title" className="mr-home-hero__title">
                            Your journey.
                            <br />
                            Live.
                        </h1>

                        <p className="mr-home-hero__copy">
                            Where your train is, what&apos;s next, and what&apos;s
                            outside the window.
                        </p>

                        <form
                            ref={formRef}
                            className="mr-search"
                            onSubmit={handleSubmit}
                            onBlur={handleFormBlur}
                            autoComplete="off"
                            noValidate
                        >
                            <BorderBeam
                                size="md"
                                colorVariant="gold"
                                theme={theme}
                                active={loading}
                                strength={0.85}
                                brightness={1.15}
                                saturation={1.1}
                                duration={1.9}
                                borderRadius={18}
                                className={`mr-search__beam${
                                    shaking ? ' mr-search__beam--shake' : ''
                                }`}
                            >
                                <div className="mr-sbox">
                                    <Search
                                        size={20}
                                        strokeWidth={1.75}
                                        className="mr-sbox__icon"
                                        aria-hidden="true"
                                    />

                                    <input
                                        ref={inputRef}
                                        id="mr-train-query"
                                        type="text"
                                        role="combobox"
                                        aria-expanded={sugOpen}
                                        aria-controls="mr-train-sug"
                                        aria-activedescendant={
                                            sugOpen && suggestions[safeActiveIndex]
                                                ? `mr-sug-opt-${safeActiveIndex}`
                                                : undefined
                                        }
                                        aria-autocomplete="list"
                                        aria-label="Train number or name"
                                        placeholder="Train number or name"
                                        value={query}
                                        disabled={loading}
                                        onFocus={() => setSugOpen(true)}
                                        onChange={(e) => {
                                            setQuery(e.target.value)
                                            setActiveIndex(0)
                                            setError('')
                                            setShaking(false)
                                            setSugOpen(true)
                                        }}
                                        onKeyDown={handleInputKeyDown}
                                    />

                                    <button
                                        type="submit"
                                        className="mr-btn mr-btn--primary mr-sbox__submit"
                                        disabled={loading}
                                        aria-label="Track train"
                                    >
                                        {loading ? 'Finding…' : 'Track'}
                                    </button>
                                </div>
                            </BorderBeam>

                            {sugOpen && (
                                <div
                                    id="mr-train-sug"
                                    className="mr-sug"
                                    role="listbox"
                                    aria-label="Train suggestions"
                                    onPointerDown={(e) => e.preventDefault()}
                                >
                                    {suggestions.length ? (
                                        suggestions.map((item, index) => (
                                            <button
                                                key={item.number}
                                                type="button"
                                                role="option"
                                                id={`mr-sug-opt-${index}`}
                                                aria-selected={index === safeActiveIndex}
                                                className="mr-sug__opt"
                                                onMouseEnter={() =>
                                                    setActiveIndex(index)
                                                }
                                                onClick={() => {
                                                    setQuery(item.number)
                                                    runTrainSearch(item.number)
                                                }}
                                            >
                                                <span className="mr-tno">
                                                    {item.number}
                                                </span>
                                                <span className="mr-sug__text">
                                                    <b>{item.name}</b>
                                                    {item.origin &&
                                                        item.destination && (
                                                            <span>
                                                                {item.origin} →{' '}
                                                                {item.destination}
                                                            </span>
                                                        )}
                                                </span>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="mr-sug__empty">
                                            <b>No train matches that</b>
                                            <span>
                                                Enter any 5-digit train number
                                                and press Track.
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </form>

                        <DateStrip
                            value={journeyDate}
                            onChange={setJourneyDate}
                            disabled={loading}
                        />

                        {error && (
                            <p className="mr-home-error" role="alert">
                                {error}
                            </p>
                        )}

                        <div className="mr-home-chips">
                            <button
                                type="button"
                                className="mr-link"
                                disabled={loading}
                                onClick={() => {
                                    setQuery('12951')
                                    runTrainSearch('12951')
                                }}
                            >
                                <span>Try 12951</span>
                                <ArrowRight
                                    size={20}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {/* Recent journeys & Saved trains */}
            <div className="mr-home-cols">
                <section aria-labelledby="mr-h-rec">
                    <div className="mr-home-sec-head">
                        <h2 id="mr-h-rec" className="mr-h2">
                            Recent journeys
                        </h2>
                        {recent.length > 0 && (
                            <button
                                type="button"
                                className="mr-link mr-link--sm"
                                onClick={handleClearRecent}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {recent.length > 0 ? (
                        <div>{recent.map((item) => renderRow(item, true))}</div>
                    ) : (
                        <div className="mr-empty">
                            <b>No recent journeys</b>
                            <span>
                                Search a train above and it will wait for you
                                here.
                            </span>
                        </div>
                    )}
                </section>

                <section aria-labelledby="mr-h-fav">
                    <div className="mr-home-sec-head">
                        <h2 id="mr-h-fav" className="mr-h2">
                            Saved trains
                        </h2>
                    </div>

                    {saved.length > 0 ? (
                        <div>{saved.map((item) => renderRow(item, false))}</div>
                    ) : (
                        <div className="mr-empty">
                            <b>Nothing saved yet</b>
                            <span>
                                Tap the star on a train you take often.
                            </span>
                        </div>
                    )}
                </section>
            </div>

            <TrackDivider />

            {/* Short product explanation with vertical route and moving marker */}
            <section
                className="mr-home-demo"
                aria-labelledby="mr-h-demo"
            >
                <div className="mr-home-demo__intro">
                    <p className="mr-eyebrow">The journey, in three notes</p>
                    <h2 id="mr-h-demo" className="mr-h2">
                        What myRail shows you
                    </h2>
                </div>

                <div className="mr-home-demo__grid">
                    <div className="mr-mini-wrap">
                        <ul className="mr-mini">
                            <li>Mumbai Central</li>
                            <li>Surat</li>
                            <li>Vadodara</li>
                            <li>New Delhi</li>
                        </ul>
                        <span className="mr-mini__rider" aria-hidden="true" />
                    </div>

                    <div className="mr-say">
                        <div>
                            <h3>Know where you are</h3>
                            <p>
                                A station board shows your last station, how late
                                you are, and how far you&apos;ve come.
                            </p>
                        </div>
                        <div>
                            <h3>Know what&apos;s ahead</h3>
                            <p>
                                The next stop, its platform, and the weather and
                                air you&apos;ll step into.
                            </p>
                        </div>
                        <div>
                            <h3>Notice the journey</h3>
                            <p>
                                Rivers, ghats and cities, announced as you reach
                                them.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Home
