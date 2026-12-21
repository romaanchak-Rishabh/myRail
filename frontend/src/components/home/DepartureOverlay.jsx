/**
 * Railway moment #1: Departure transition from Home to Journey.
 * Shows origin & destination codes, sleeper track, and a three-coach train
 * crossing once.
 *
 * @param {object} props
 * @param {string} props.originCode
 * @param {string} props.destinationCode
 * @param {string} [props.trainNumber]
 */
function DepartureOverlay({ originCode, destinationCode, trainNumber }) {
    return (
        <div className="mr-depart-overlay" role="status" aria-live="polite">
            <div className="mr-depart">
                <div className="mr-depart__ends">
                    <span>{originCode || 'DEP'}</span>
                    <span>{destinationCode || 'ARR'}</span>
                </div>
                <div className="mr-depart__rails" aria-hidden="true">
                    <svg viewBox="0 0 92 18">
                        <g fill="var(--sign)">
                            <rect x="0" width="28" height="14" rx="3" />
                            <rect x="31" width="28" height="14" rx="3" />
                            <path d="M62 0h19q11 4 11 14H62z" />
                        </g>
                        <g fill="var(--fg)">
                            <circle cx="7" cy="16" r="2" />
                            <circle cx="22" cy="16" r="2" />
                            <circle cx="38" cy="16" r="2" />
                            <circle cx="53" cy="16" r="2" />
                            <circle cx="69" cy="16" r="2" />
                            <circle cx="84" cy="16" r="2" />
                        </g>
                    </svg>
                </div>
                <p className="mr-depart__label">
                    {trainNumber
                        ? `Opening ${trainNumber}…`
                        : 'Finding your journey…'}
                </p>
            </div>
        </div>
    )
}

export default DepartureOverlay
