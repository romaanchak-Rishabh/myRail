import { useEffect, useRef } from 'react'
import { Plus, Ticket, User, X } from 'lucide-react'

/**
 * Account popover menu anchored under the Account button, growing from the
 * top right. Closes on Escape and outside click, returning focus to trigger.
 *
 * @param {object} props
 * @param {boolean} props.isAuthenticated
 * @param {object | undefined} props.user
 * @param {() => void} props.onSignIn
 * @param {() => void} props.onSignUp
 * @param {() => void} props.onAddTicket
 * @param {() => void} props.onLogout
 * @param {() => void} props.onClose
 * @param {import('react').RefObject<HTMLButtonElement | null>} props.triggerRef
 */
function ProfileDropdown({
    isAuthenticated,
    user,
    onSignIn,
    onSignUp,
    onAddTicket,
    onLogout,
    onClose,
    triggerRef,
}) {
    const menuRef = useRef(null)
    const firstItemRef = useRef(null)

    useEffect(() => {
        firstItemRef.current?.focus()

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.stopPropagation()
                onClose()
                triggerRef.current?.focus()
            }
        }

        const handlePointerDown = (event) => {
            const target = event.target
            if (
                menuRef.current?.contains(target) ||
                triggerRef.current?.contains(target)
            ) {
                return
            }
            onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('pointerdown', handlePointerDown)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('pointerdown', handlePointerDown)
        }
    }, [onClose, triggerRef])

    return (
        <div
            ref={menuRef}
            className="mr-account-menu"
            role="menu"
            aria-label="Account menu"
        >
            {isAuthenticated ? (
                <>
                    <p className="mr-account-menu__note">
                        Signed in as {user?.name || user?.email || 'Traveller'}
                    </p>
                    <button
                        ref={firstItemRef}
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item"
                        onClick={() => {
                            onClose()
                            onAddTicket()
                        }}
                    >
                        <Ticket size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Add a ticket</span>
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item"
                        onClick={() => {
                            onClose()
                            onLogout()
                        }}
                    >
                        <X size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Sign out</span>
                    </button>
                </>
            ) : (
                <>
                    <p className="mr-account-menu__note">
                        Add tickets and track upcoming journeys.
                    </p>
                    <button
                        ref={firstItemRef}
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item"
                        onClick={() => {
                            onClose()
                            onSignIn()
                        }}
                    >
                        <User size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Sign in with Google</span>
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item"
                        onClick={() => {
                            onClose()
                            onSignUp()
                        }}
                    >
                        <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Sign up with Google</span>
                    </button>
                </>
            )}
        </div>
    )
}

export default ProfileDropdown
