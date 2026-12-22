import { useEffect, useRef } from 'react'

const clamp01 = (value) => Math.min(1, Math.max(0, value))

/**
 * Ambient, cursor-reactive background wash behind the home page.
 *
 * Full-bleed layer spanning the viewport width and the full home page height.
 * Two soft radial glows follow the pointer with a lerp so movement stays
 * subtle: warm tracks the cursor, cool trails slightly for depth. Falls back
 * to a still composition on coarse pointers and under `prefers-reduced-motion`.
 */
function AmbientBackdrop() {
    const ref = useRef(null)

    useEffect(() => {
        const host = ref.current
        if (!host) return undefined

        const finePointer = window.matchMedia('(pointer: fine)')
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

        let frame = 0
        let hostWidth = host.clientWidth || 1
        let hostHeight = host.clientHeight || 1
        let targetX = 0.5
        let targetY = 0.28
        let currentX = targetX
        let currentY = targetY
        let lastClientX = null
        let lastClientY = null

        const paint = () => {
            const coolX = clamp01(0.5 + (currentX - 0.5) * 0.78 + 0.05)
            const coolY = clamp01(0.5 + (currentY - 0.5) * 0.78 + 0.06)

            host.style.setProperty(
                '--bx',
                `${(currentX * hostWidth).toFixed(1)}px`
            )
            host.style.setProperty(
                '--by',
                `${(currentY * hostHeight).toFixed(1)}px`
            )
            host.style.setProperty(
                '--cx',
                `${(coolX * hostWidth).toFixed(1)}px`
            )
            host.style.setProperty(
                '--cy',
                `${(coolY * hostHeight).toFixed(1)}px`
            )
        }

        const step = () => {
            frame = 0
            currentX += (targetX - currentX) * 0.09
            currentY += (targetY - currentY) * 0.09
            paint()

            if (
                Math.abs(targetX - currentX) > 0.0008 ||
                Math.abs(targetY - currentY) > 0.0008
            ) {
                frame = window.requestAnimationFrame(step)
            }
        }

        // Map the pointer to the page box, not the viewport, so the glow
        // travels the whole page height and full viewport width.
        const updateTarget = (clientX, clientY) => {
            const rect = host.getBoundingClientRect()
            if (!rect.width || !rect.height) return
            targetX = clamp01((clientX - rect.left) / rect.width)
            targetY = clamp01((clientY - rect.top) / rect.height)
            if (!frame) frame = window.requestAnimationFrame(step)
        }

        const handlePointerMove = (event) => {
            lastClientX = event.clientX
            lastClientY = event.clientY
            updateTarget(lastClientX, lastClientY)
        }

        const handleViewportChange = () => {
            if (lastClientX === null || lastClientY === null) return
            updateTarget(lastClientX, lastClientY)
        }

        const measure = () => {
            hostWidth = host.clientWidth || 1
            hostHeight = host.clientHeight || 1
            paint()
        }

        paint()

        if (!finePointer.matches || reducedMotion.matches) {
            return undefined
        }

        const resizeObserver = new ResizeObserver(measure)
        resizeObserver.observe(host)

        window.addEventListener('pointermove', handlePointerMove, {
            passive: true,
        })
        window.addEventListener('scroll', handleViewportChange, {
            passive: true,
        })
        window.addEventListener('resize', handleViewportChange, {
            passive: true,
        })

        return () => {
            resizeObserver.disconnect()
            window.removeEventListener('pointermove', handlePointerMove)
            window.removeEventListener('scroll', handleViewportChange)
            window.removeEventListener('resize', handleViewportChange)
            if (frame) window.cancelAnimationFrame(frame)
        }
    }, [])

    return (
        <div ref={ref} className="mr-ambient" aria-hidden="true">
            <span className="mr-ambient__blob mr-ambient__blob--warm" />
            <span className="mr-ambient__blob mr-ambient__blob--cool" />
            <span className="mr-ambient__grain" />
        </div>
    )
}

export default AmbientBackdrop
