import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Moon, Sun, Ticket, User } from 'lucide-react'
import { useAuth0 } from '@auth0/auth0-react'
import Logo from '../../brand/Logo'
import ProfileDropdown from './ProfileDropdown'
import './Header.css'

/**
 * Top navigation bar matching the myRail visual reference.
 *
 * @param {object} props
 * @param {'light' | 'dark'} props.theme
 * @param {() => void} props.onToggleTheme
 * @param {() => void} props.onAddTicket
 * @param {() => void} props.onOpenProfile
 */
function Header({ theme, onToggleTheme, onAddTicket, onOpenProfile }) {
    const [menuOpenForAuth, setMenuOpenForAuth] = useState(null)
    const [failedPicture, setFailedPicture] = useState(null)
    const triggerRef = useRef(null)

    const { isAuthenticated, loginWithRedirect, logout, user } = useAuth0()
    const menuOpen = menuOpenForAuth === isAuthenticated

    const handleSignIn = () => {
        loginWithRedirect({
            authorizationParams: {
                connection: 'google-oauth2',
                scope: 'openid profile email',
            },
            appState: {
                returnTo: window.location.pathname + window.location.search,
            },
        })
    }

    const handleLogout = () => {
        setMenuOpenForAuth(null)
        logout({
            logoutParams: {
                returnTo: window.location.origin,
            },
        })
    }

    const displayName = user?.given_name || user?.name || 'Account'
    const initial = (user?.name || user?.email || 'T').charAt(0).toUpperCase()
    const isLight = theme === 'light'
    const showPhoto =
        Boolean(user?.picture) && failedPicture !== user?.picture

    return (
        <header className="mr-topbar-shell">
            <div className="mr-wrap mr-topbar">
                <Link to="/" className="mr-logo" aria-label="myRail home">
                    <Logo animate />
                    <span>myRail</span>
                </Link>

                <div className="mr-topbar__nav">
                    <button
                        type="button"
                        className="mr-btn mr-topbar__ticket"
                        onClick={onAddTicket}
                        aria-label="Add ticket"
                    >
                        <Ticket size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span className="mr-topbar__lbl">Add ticket</span>
                    </button>

                    <button
                        type="button"
                        className="mr-ib mr-topbar__theme"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${isLight ? 'night' : 'day'} mode`}
                        title={isLight ? 'Night mode' : 'Day mode'}
                    >
                        <span
                            key={theme}
                            className="mr-topbar__theme-icon"
                            aria-hidden="true"
                        >
                            {isLight ? (
                                <Moon size={20} strokeWidth={1.75} />
                            ) : (
                                <Sun size={20} strokeWidth={1.75} />
                            )}
                        </span>
                    </button>

                    <button
                        ref={triggerRef}
                        type="button"
                        className="mr-btn mr-topbar__account"
                        onClick={() =>
                            setMenuOpenForAuth((prev) =>
                                prev === isAuthenticated ? null : isAuthenticated
                            )
                        }
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-label={
                            isAuthenticated
                                ? `Account menu for ${displayName}`
                                : 'Account'
                        }
                    >
                        {isAuthenticated ? (
                            <>
                                {showPhoto ? (
                                    <img
                                        src={user.picture}
                                        alt=""
                                        width="28"
                                        height="28"
                                        referrerPolicy="no-referrer"
                                        className="mr-topbar__avatar mr-topbar__avatar--img"
                                        onError={() =>
                                            setFailedPicture(user.picture)
                                        }
                                    />
                                ) : (
                                    <span
                                        className="mr-topbar__avatar"
                                        aria-hidden="true"
                                    >
                                        {initial}
                                    </span>
                                )}
                                <span className="mr-topbar__lbl mr-topbar__name">
                                    {displayName}
                                </span>
                            </>
                        ) : (
                            <>
                                <User size={20} strokeWidth={1.75} aria-hidden="true" />
                                <span className="mr-topbar__lbl">Sign in</span>
                            </>
                        )}
                    </button>

                    {menuOpen && (
                        <ProfileDropdown
                            isAuthenticated={isAuthenticated}
                            user={user}
                            onSignIn={handleSignIn}
                            onAddTicket={onAddTicket}
                            onProfile={onOpenProfile}
                            onLogout={handleLogout}
                            onClose={() => setMenuOpenForAuth(null)}
                            triggerRef={triggerRef}
                        />
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header
