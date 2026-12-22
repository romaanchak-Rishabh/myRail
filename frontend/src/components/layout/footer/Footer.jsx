import { Link } from 'react-router-dom'
import Logo from '../../brand/Logo'
import './Footer.css'

/**
 * Calm footer matching home-page.md: logo, About, Privacy, GitHub.
 *
 * @param {object} props
 * @param {() => void} props.onOpenAbout
 * @param {() => void} props.onOpenPrivacy
 */
function Footer({ onOpenAbout, onOpenPrivacy }) {
    return (
        <footer className="mr-foot-shell">
            <div className="mr-wrap mr-foot">
                <div className="mr-foot__brand">
                    <Link to="/" className="mr-logo" aria-label="myRail home">
                        <Logo />
                        <span>myRail</span>
                    </Link>
                    <p className="mr-foot__tagline">
                        Your journey. Live. A calm companion for Indian train journeys.
                    </p>
                </div>

                <nav className="mr-foot__nav" aria-label="Footer">
                    <button
                        type="button"
                        className="mr-foot__link"
                        onClick={onOpenAbout}
                    >
                        About
                    </button>
                    <button
                        type="button"
                        className="mr-foot__link"
                        onClick={onOpenPrivacy}
                    >
                        Privacy
                    </button>
                    <a
                        href="https://github.com/romaanchak-Rishabh"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-foot__link"
                    >
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/rishabhtater14/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-foot__link"
                    >
                        LinkedIn
                    </a>
                    <a
                        href="https://romaanchak-rishabh.github.io/portfolio-react/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-foot__link"
                    >
                        Portfolio
                    </a>
                </nav>
            </div>
        </footer>
    )
}

export default Footer
