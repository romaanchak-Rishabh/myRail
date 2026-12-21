/**
 * Inline myRail sign logo so colours follow the active theme tokens and the
 * dark train slides along the line once on first load.
 *
 * @param {object} props
 * @param {boolean} [props.animate=false]
 */
function Logo({ animate = false }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M9 22v8M23 22v8" stroke="var(--mute)" strokeWidth="2.5" />
            <rect x="1" y="4" width="30" height="20" rx="4" fill="var(--sign)" />
            <path
                d="M6 14h20"
                stroke="var(--ink)"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <circle cx="7" cy="14" r="2.5" fill="var(--ink)" />
            <rect
                className={animate ? 'mr-logo__train' : undefined}
                x="15"
                y="10"
                width="11"
                height="8"
                rx="4"
                fill="var(--ink)"
            />
        </svg>
    )
}

export default Logo
