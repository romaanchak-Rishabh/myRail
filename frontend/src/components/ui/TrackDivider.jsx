/**
 * A quiet railway-track rule used to separate sections.
 *
 * Two thin rails, short sleeper ties and a small yellow signal tick at the
 * left. Purely decorative and static — the page already carries one ambient
 * looping animation.
 *
 * @param {object} props
 * @param {boolean} [props.signal=false] - Show the yellow signal tick
 * @param {string} [props.className]
 */
function TrackDivider({ signal = true, className = '' }) {
    return (
        <div
            className={`mr-track ${className}`.trim()}
            aria-hidden="true"
            role="presentation"
        >
            <span className="mr-track__rails" />
            {signal && <span className="mr-track__signal" />}
        </div>
    )
}

export default TrackDivider
