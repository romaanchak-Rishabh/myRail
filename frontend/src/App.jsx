import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth0 } from '@auth0/auth0-react'
import { Toaster } from 'sonner'
import Header from './components/layout/header/Header'
import Footer from './components/layout/footer/Footer'
import Sheet from './components/ui/Sheet'
import { applyTheme, getInitialTheme, toggleTheme } from './utils/theme'
import './App.css'

const POST_LOGIN_INTENT_KEY = 'mr-post-login-intent'
const queryClient = new QueryClient()

function App() {
    const [theme, setTheme] = useState(getInitialTheme)
    const [activeSheet, setActiveSheet] = useState(null)
    const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0()

    useEffect(() => {
        applyTheme(theme)
    }, [theme])

    // If user returned from Google sign-in after clicking "Add ticket", open the ticket sheet.
    useEffect(() => {
        if (isLoading || !isAuthenticated) return
        let timerId
        try {
            const intent = sessionStorage.getItem(POST_LOGIN_INTENT_KEY)
            if (intent === 'add-ticket') {
                sessionStorage.removeItem(POST_LOGIN_INTENT_KEY)
                timerId = setTimeout(() => setActiveSheet('ticket'), 0)
            }
        } catch {
            // Ignore storage errors
        }
        return () => clearTimeout(timerId)
    }, [isAuthenticated, isLoading])

    const handleToggleTheme = useCallback(() => {
        setTheme((prev) => toggleTheme(prev))
    }, [])

    const handleAddTicket = useCallback(() => {
        setActiveSheet(isAuthenticated ? 'ticket' : 'auth-ticket')
    }, [isAuthenticated])

    const handleContinueToGoogleForTicket = () => {
        try {
            sessionStorage.setItem(POST_LOGIN_INTENT_KEY, 'add-ticket')
        } catch {
            // Ignore storage errors
        }
        loginWithRedirect({
            authorizationParams: {
                connection: 'google-oauth2',
            },
            appState: {
                returnTo: window.location.pathname + window.location.search,
                intent: 'add-ticket',
            },
        })
    }

    const closeSheet = () => setActiveSheet(null)

    return (
        <QueryClientProvider client={queryClient}>
            <Header
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onAddTicket={handleAddTicket}
            />

            <main className="flex-1">
                <Outlet context={{ onAddTicket: handleAddTicket }} />
            </main>

            <Footer
                onOpenAbout={() => setActiveSheet('about')}
                onOpenPrivacy={() => setActiveSheet('privacy')}
            />

            <Sheet
                open={activeSheet === 'auth-ticket'}
                title="Add a ticket"
                onClose={closeSheet}
            >
                <p>Sign in via Google to add tickets.</p>
                <div
                    style={{
                        display: 'flex',
                        gap: '12px',
                        marginTop: '24px',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        type="button"
                        className="mr-btn mr-btn--primary"
                        style={{ flex: 1 }}
                        onClick={handleContinueToGoogleForTicket}
                    >
                        Sign in with Google
                    </button>
                    <button
                        type="button"
                        className="mr-btn"
                        onClick={closeSheet}
                    >
                        Cancel
                    </button>
                </div>
            </Sheet>

            <Sheet
                open={activeSheet === 'ticket'}
                title="Add your ticket"
                onClose={closeSheet}
            >
                <p>
                    Ticket upload and storage aren&apos;t enabled yet. Once a
                    storage option is chosen, your upcoming journeys will appear
                    right above Recent journeys on the home page.
                </p>
                <div style={{ marginTop: '24px' }}>
                    <button
                        type="button"
                        className="mr-btn mr-btn--primary"
                        style={{ width: '100%' }}
                        onClick={closeSheet}
                    >
                        Got it
                    </button>
                </div>
            </Sheet>

            <Sheet
                open={activeSheet === 'about'}
                title="About"
                onClose={closeSheet}
            >
                <p>
                    myRail is a personal companion for Indian train journeys. It
                    is not a booking site and is not affiliated with Indian
                    Railways or IRCTC.
                </p>
            </Sheet>

            <Sheet
                open={activeSheet === 'privacy'}
                title="Privacy"
                onClose={closeSheet}
            >
                <p>
                    Your recent journeys and saved trains stay in your browser.
                    Live running status is fetched from the myRail API only when
                    you search for a train.
                </p>
            </Sheet>

            <Toaster
                position="bottom-center"
                theme={theme}
                toastOptions={{
                    style: {
                        background: 'var(--fg)',
                        color: 'var(--bg)',
                        border: 'none',
                        borderRadius: '10px',
                        fontFamily: 'var(--f)',
                        fontWeight: 600,
                        fontSize: '14px',
                    },
                }}
            />
        </QueryClientProvider>
    )
}

export default App
