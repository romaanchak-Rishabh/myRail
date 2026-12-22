import { useEffect, useRef } from 'react'
import { LogOut, Plus, Ticket, UserRound } from 'lucide-react'

/**
 * Account popover menu anchored under the Account button, growing from the
 * top right. Closes on Escape and outside click, returning focus to trigger.
 *
 * @param {object} props
 * @param {boolean} props.isAuthenticated
 * @param {object | undefined} props.user
 * @param {() => void} props.onSignIn
 * @param {() => void} props.onAddTicket
 * @param {() => void} props.onProfile
 * @param {() => void} props.onLogout
 * @param {() => void} props.onClose
 * @param {import('react').RefObject<HTMLButtonElement | null>} props.triggerRef
 */
function ProfileDropdown({
    isAuthenticated,
    user,
    onSignIn,
    onAddTicket,
    onProfile,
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
                    <div className="mr-account-menu__who">
                        <span className="mr-account-menu__who-name">
                            {user?.name || user?.email || 'Traveller'}
                        </span>
                        {user?.email && (
                            <span className="mr-account-menu__who-mail">
                                {user.email}
                            </span>
                        )}
                    </div>

                    <button
                        ref={firstItemRef}
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item"
                        onClick={() => {
                            onClose()
                            onProfile()
                        }}
                    >
                        <UserRound
                            size={20}
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        <span>Profile</span>
                        <span className="mr-account-menu__soon">Soon</span>
                    </button>

                    <button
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

                    <div className="mr-account-menu__sep" role="separator" />

                    <button
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item mr-account-menu__item--quiet"
                        onClick={() => {
                            onClose()
                            onLogout()
                        }}
                    >
                        <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Sign out</span>
                    </button>
                </>
            ) : (
                <>
                    <p className="mr-account-menu__note">
                        Sign in to keep your journeys, tickets and saved trains
                        in one place.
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
                        <GoogleMark />
                        <span>Sign in with Google</span>
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        className="mr-account-menu__item mr-account-menu__item--quiet"
                        onClick={() => {
                            onClose()
                            onAddTicket()
                        }}
                    >
                        <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span>Add a ticket</span>
                    </button>
                </>
            )}
        </div>
    )
}

/** Small Google mark, drawn inline so it stays crisp at 18px. */
function GoogleMark() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            aria-hidden="true"
            className="mr-account-menu__gmark"
        >
            <path
                fill="#4285F4"
                d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
            />
            <path
                fill="#34A853"
                d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.34A9 9 0 0 0 9 18z"
            />
            <path
                fill="#FBBC05"
                d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.94H.96a9 9 0 0 0 0 8.12l3.01-2.34z"
            />
            <path
                fill="#EA4335"
                d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.94l3.01 2.34C4.68 5.16 6.66 3.58 9 3.58z"
            />
        </svg>
    )
}

export default ProfileDropdown
