import { useEffect, useState } from 'react'
import { getIstDateOptions, getIstToday } from '../../utils/journeyStorage'

/**
 * Five radio buttons in one row representing today and the 4 days prior in
 * Asia/Kolkata. Automatically refreshes when the tab becomes visible so it
 * rolls over past midnight IST.
 *
 * @param {object} props
 * @param {string} props.value - Currently selected yyyy-MM-dd date
 * @param {(nextDate: string) => void} props.onChange
 * @param {boolean} [props.disabled=false]
 */
function DateStrip({ value, onChange, disabled = false }) {
    const [todayIso, setTodayIso] = useState(getIstToday)
    const options = getIstDateOptions(todayIso)

    useEffect(() => {
        const refreshToday = () => {
            if (document.hidden) return
            const latest = getIstToday()
            setTodayIso((prev) => {
                if (prev !== latest) {
                    const validNext = getIstDateOptions(latest).some(
                        (opt) => opt.value === value
                    )
                    if (!validNext) {
                        onChange(latest)
                    }
                    return latest
                }
                return prev
            })
        }

        document.addEventListener('visibilitychange', refreshToday)
        window.addEventListener('focus', refreshToday)
        return () => {
            document.removeEventListener('visibilitychange', refreshToday)
            window.removeEventListener('focus', refreshToday)
        }
    }, [value, onChange])

    return (
        <fieldset className="mr-dates" disabled={disabled}>
            <legend className="mr-dates__legend">Day the train started</legend>
            <div className="mr-dates__row">
                {options.map((opt) => (
                    <label key={opt.value} className="mr-dates__item">
                        <input
                            type="radio"
                            name="journey-start-day"
                            value={opt.value}
                            checked={value === opt.value}
                            onChange={() => onChange(opt.value)}
                            aria-label={opt.ariaLabel}
                        />
                        <span className="mr-dates__chip">
                            <span className="mr-dates__top">{opt.topLabel}</span>
                            <b className="mr-dates__num mr-num">{opt.dayNumber}</b>
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

export default DateStrip
