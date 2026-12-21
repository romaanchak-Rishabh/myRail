import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import './Sheet.css'

/**
 * Accessible bottom sheet (phone) / side panel (desktop) built on native
 * <dialog>, matching the myRail prototype's motion and drag-to-close behavior.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {string} props.title
 * @param {() => void} props.onClose
 * @param {import('react').ReactNode} props.children
 */
function Sheet({ open, title, onClose, children }) {
    const dialogRef = useRef(null)
    const dragRef = useRef(null)
    const closeTimerRef = useRef(null)

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return

        clearTimeout(closeTimerRef.current)

        if (open) {
            dialog.classList.remove('mr-sheet--closing')
            dialog.style.transform = ''
            dialog.style.transition = ''
            if (!dialog.open) {
                dialog.showModal()
            }
        } else if (dialog.open) {
            dialog.classList.add('mr-sheet--closing')
            closeTimerRef.current = setTimeout(() => {
                dialog.classList.remove('mr-sheet--closing')
                dialog.style.transform = ''
                dialog.style.transition = ''
                if (dialog.open) dialog.close()
            }, 220)
        }

        return () => clearTimeout(closeTimerRef.current)
    }, [open])

    const handleCancel = (e) => {
        e.preventDefault()
        onClose()
    }

    const handleBackdropClick = (e) => {
        const dialog = dialogRef.current
        if (!dialog || e.target !== dialog) return
        const rect = dialog.getBoundingClientRect()
        if (
            e.clientY < rect.top ||
            e.clientY > rect.bottom ||
            e.clientX < rect.left ||
            e.clientX > rect.right
        ) {
            onClose()
        }
    }

    const handleGrabPointerDown = (e) => {
        const dialog = dialogRef.current
        if (!dialog) return
        dragRef.current = {
            y0: e.clientY,
            t0: Date.now(),
            dy: 0,
        }
        dialog.style.transition = 'none'
        e.currentTarget.setPointerCapture(e.pointerId)
    }

    const handleGrabPointerMove = (e) => {
        const drag = dragRef.current
        const dialog = dialogRef.current
        if (!drag || !dialog) return
        const dy = Math.max(0, e.clientY - drag.y0)
        drag.dy = dy
        dialog.style.transform = `translateY(${dy}px)`
    }

    const handleGrabPointerUp = () => {
        const drag = dragRef.current
        const dialog = dialogRef.current
        dragRef.current = null
        if (!drag || !dialog) return

        const velocity = drag.dy / Math.max(1, Date.now() - drag.t0)
        if (drag.dy > 110 || velocity > 0.5) {
            dialog.style.transition = 'transform 200ms var(--drawer)'
            dialog.style.transform = 'translateY(100%)'
            setTimeout(() => {
                dialog.style.transition = ''
                dialog.style.transform = ''
                onClose()
            }, 190)
        } else {
            dialog.style.transition = 'transform 250ms var(--drawer)'
            dialog.style.transform = ''
            setTimeout(() => {
                if (dialog) dialog.style.transition = ''
            }, 260)
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="mr-sheet"
            aria-labelledby="mr-sheet-title"
            onCancel={handleCancel}
            onClick={handleBackdropClick}
        >
            <div
                className="mr-sheet__grab"
                aria-hidden="true"
                onPointerDown={handleGrabPointerDown}
                onPointerMove={handleGrabPointerMove}
                onPointerUp={handleGrabPointerUp}
                onPointerCancel={handleGrabPointerUp}
            >
                <i />
            </div>

            <div className="mr-sheet__head">
                <h2 id="mr-sheet-title" className="mr-sheet__title">
                    {title}
                </h2>
                <button
                    type="button"
                    className="mr-ib"
                    onClick={onClose}
                    aria-label="Close"
                >
                    <X size={20} strokeWidth={1.75} />
                </button>
            </div>

            <div className="mr-sheet__body">{children}</div>
        </dialog>
    )
}

export default Sheet
