import { useEffect, useRef } from 'react'

/** Real station coordinates (lat, lon) matching the myRail visual reference. */
const CITY = {
    SXR: [34.1, 74.8],
    JAT: [32.7, 74.9],
    ASR: [31.6, 74.9],
    CDG: [30.7, 76.8],
    DDN: [30.3, 78],
    DLI: [28.6, 77.2],
    JP: [26.9, 75.8],
    JU: [26.3, 73],
    BKN: [28, 73.3],
    ADI: [23, 72.6],
    BRC: [22.3, 73.2],
    ST: [21.2, 72.8],
    MUM: [19, 72.8],
    PUNE: [18.5, 73.9],
    GOA: [15.4, 74],
    MAQ: [12.9, 74.9],
    ERS: [10, 76.3],
    TVC: [8.5, 76.9],
    CAPE: [8.1, 77.5],
    MDU: [9.9, 78.1],
    MAS: [13.1, 80.3],
    SBC: [13, 77.6],
    HYB: [17.4, 78.5],
    BZA: [16.5, 80.6],
    VSKP: [17.7, 83.3],
    BBS: [20.3, 85.8],
    HWH: [22.6, 88.3],
    RNC: [23.4, 85.3],
    PNBE: [25.6, 85.1],
    DDU: [25.3, 83],
    LKO: [26.8, 80.9],
    CNB: [26.4, 80.3],
    JHS: [25.4, 78.6],
    BPL: [23.3, 77.4],
    NGP: [21.1, 79.1],
    R: [21.3, 81.6],
    KOTA: [25.2, 75.9],
    NJP: [26.7, 88.4],
    GHY: [26.1, 91.7],
    DBRG: [27.5, 95],
}

const EDGES =
    'SXR-JAT JAT-ASR JAT-CDG ASR-DLI CDG-DLI DDN-DLI ASR-BKN BKN-JU JU-JP BKN-DLI JP-DLI JP-ADI JU-ADI ADI-BRC BRC-ST ST-MUM BRC-KOTA KOTA-DLI MUM-PUNE PUNE-GOA MUM-GOA GOA-MAQ MAQ-ERS ERS-TVC TVC-CAPE CAPE-MDU MDU-MAS MDU-ERS SBC-MAS SBC-MAQ SBC-HYB PUNE-HYB HYB-BZA BZA-MAS BZA-VSKP VSKP-BBS BBS-HWH HWH-RNC RNC-DDU HWH-PNBE PNBE-DDU DDU-LKO LKO-DLI DDU-CNB CNB-DLI CNB-JHS JHS-DLI JHS-BPL BPL-NGP NGP-HYB NGP-R R-VSKP R-HWH MUM-BPL BPL-KOTA ST-NGP PNBE-NJP HWH-NJP NJP-GHY GHY-DBRG'
        .split(' ')
        .map((edge) => edge.split('-'))

/**
 * Live ambient canvas representing India's rail network via real station
 * coordinates and travelling yellow segments.
 *
 * - Capped at 30fps and DPR 2
 * - Pauses when off screen or tab is hidden
 * - Draws one still frame under prefers-reduced-motion
 */
function RailNetworkCanvas() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const reducedMotionQuery = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        )
        let still = reducedMotionQuery.matches
        let isVisible = true
        let isTabVisible = !document.hidden
        let rafId = 0
        let lastTime = 0
        let width = 0
        let height = 0
        let project = () => [0, 0]

        const trains = Array.from({ length: 18 }, (_, index) => ({
            edge: (index * 7) % EDGES.length,
            t: (index * 0.37) % 1,
            v: 0.018 + (index % 5) * 0.005,
        }))

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            width = canvas.clientWidth
            height = canvas.clientHeight
            if (!width || !height) return

            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

            const scale = Math.min((width * 0.9) / 25.2, (height * 0.94) / 26.4)
            const offsetX =
                width >= 860
                    ? width * 0.68 - 12.6 * scale
                    : (width - 25.2 * scale) / 2
            const offsetY = (height - 26 * scale) / 2

            project = (code) => [
                offsetX + (CITY[code][1] - 69) * 0.93 * scale,
                offsetY + (34.3 - CITY[code][0]) * scale,
            ]
        }

        const renderFrame = (dt) => {
            if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
                resize()
            }
            if (!width || !height) return

            const root = document.documentElement
            const styles = getComputedStyle(root)
            const explicitTheme = root.getAttribute('data-theme')
            const isLight =
                explicitTheme === 'light' ||
                (explicitTheme !== 'dark' &&
                    window.matchMedia('(prefers-color-scheme: light)').matches)

            const readToken = (name, fallback) =>
                styles.getPropertyValue(name).trim() || fallback

            // Day mode needs a darker, denser net to read against #f5f5f2.
            const lineColor = isLight
                ? readToken('--fg', '#171a1c')
                : readToken('--mute', '#99a1a6')
            const lineAlpha = isLight ? 0.24 : 0.35
            const dotColor = isLight
                ? readToken('--fg', '#171a1c')
                : readToken('--mute', '#99a1a6')
            const dotAlpha = isLight ? 0.62 : 0.8
            const trainColor = isLight
                ? readToken('--accent-text', '#7a5c00')
                : readToken('--sign', '#f4c430')

            ctx.clearRect(0, 0, width, height)

            // Connecting lines
            ctx.strokeStyle = lineColor
            ctx.globalAlpha = lineAlpha
            ctx.lineWidth = 1
            ctx.beginPath()
            EDGES.forEach(([from, to]) => {
                const [x1, y1] = project(from)
                const [x2, y2] = project(to)
                ctx.moveTo(x1, y1)
                ctx.lineTo(x2, y2)
            })
            ctx.stroke()

            // Station dots
            ctx.fillStyle = dotColor
            ctx.globalAlpha = dotAlpha
            Object.keys(CITY).forEach((code) => {
                const [x, y] = project(code)
                ctx.beginPath()
                ctx.arc(x, y, 2, 0, Math.PI * 2)
                ctx.fill()
            })

            // Moving yellow segments
            ctx.strokeStyle = trainColor
            ctx.lineCap = 'round'
            ctx.lineWidth = isLight ? 2.5 : 3
            ctx.globalAlpha = 1

            trains.forEach((train) => {
                if (!still && dt > 0) {
                    train.t += train.v * dt * 6
                    if (train.t >= 1) {
                        train.t = 0
                        const endNode = EDGES[train.edge][1]
                        const connected = EDGES.map((edge, idx) => [edge, idx]).filter(
                            ([edge]) => edge[0] === endNode
                        )
                        train.edge = connected.length
                            ? connected[Math.floor(Math.random() * connected.length)][1]
                            : Math.floor(Math.random() * EDGES.length)
                    }
                }

                const [from, to] = EDGES[train.edge]
                const a = project(from)
                const b = project(to)
                const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
                const tail = Math.max(0, train.t - 16 / length)
                const xStart = a[0] + (b[0] - a[0]) * tail
                const yStart = a[1] + (b[1] - a[1]) * tail
                const xEnd = a[0] + (b[0] - a[0]) * train.t
                const yEnd = a[1] + (b[1] - a[1]) * train.t

                ctx.beginPath()
                ctx.moveTo(xStart, yStart)
                ctx.lineTo(xEnd, yEnd)
                ctx.stroke()
            })
        }

        const tick = (now) => {
            if (!isVisible || !isTabVisible) {
                rafId = 0
                return
            }

            if (still) {
                renderFrame(0)
                rafId = 0
                return
            }

            rafId = window.requestAnimationFrame(tick)
            if (now - lastTime < 33) return
            const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0
            lastTime = now
            renderFrame(dt)
        }

        const start = () => {
            if (!rafId && isVisible && isTabVisible) {
                lastTime = 0
                rafId = window.requestAnimationFrame(tick)
            }
        }

        const stop = () => {
            if (rafId) {
                window.cancelAnimationFrame(rafId)
                rafId = 0
            }
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting
                if (isVisible) start()
                else stop()
            },
            { threshold: 0.01 }
        )
        observer.observe(canvas)

        const handleVisibility = () => {
            isTabVisible = !document.hidden
            if (isTabVisible) start()
            else stop()
        }
        document.addEventListener('visibilitychange', handleVisibility)

        const handleMotionChange = (event) => {
            still = event.matches
            stop()
            start()
        }
        reducedMotionQuery.addEventListener('change', handleMotionChange)

        const themeObserver = new MutationObserver(() => {
            if (still) renderFrame(0)
        })
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        })

        const handleResize = () => {
            resize()
            if (still) renderFrame(0)
        }
        window.addEventListener('resize', handleResize)

        resize()
        start()

        return () => {
            stop()
            observer.disconnect()
            themeObserver.disconnect()
            document.removeEventListener('visibilitychange', handleVisibility)
            reducedMotionQuery.removeEventListener('change', handleMotionChange)
            window.removeEventListener('resize', handleResize)
        }
    }, [])

    return <canvas ref={canvasRef} className="mr-home__net" aria-hidden="true" />
}

export default RailNetworkCanvas
