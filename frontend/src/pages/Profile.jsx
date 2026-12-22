import { useAuth0 } from '@auth0/auth0-react'
import { History, TrainFront } from 'lucide-react'
import './Profile.css'

/**
 * Profile page placeholder.
 * TODO: replace with real personal details, travel history and trackers.
 */
function Profile() {
    const { user } = useAuth0()
    const name = user?.name || user?.email || 'Traveller'
    const initial = name.charAt(0).toUpperCase()

    return (
        <div className="mr-wrap mr-profile-page">
            <div className="mr-profile-page__inner">
                <div className="mr-profile-page__intro">
                    <p className="mr-profile-page__eyebrow">Your account</p>
                    <h1 className="mr-profile-page__title">Profile</h1>
                </div>

                <div className="mr-profile-stub">
                    <div className="mr-profile-stub__who">
                        <span className="mr-profile-stub__avatar" aria-hidden="true">
                            {initial}
                        </span>
                        <div>
                            <b>{name}</b>
                            {user?.email && <span>{user.email}</span>}
                        </div>
                    </div>

                    <p className="mr-profile-stub__note">
                        This page is a placeholder. Personal details, travel
                        history and trackers will live here.
                    </p>

                    <div className="mr-profile-stub__list">
                        <div className="mr-profile-stub__row">
                            <TrainFront size={20} strokeWidth={1.75} aria-hidden="true" />
                            <div>
                                <b>Journeys travelled</b>
                                <span>Distance, trains and time on board</span>
                            </div>
                            <span className="mr-profile-stub__badge">Soon</span>
                        </div>
                        <div className="mr-profile-stub__row">
                            <History size={20} strokeWidth={1.75} aria-hidden="true" />
                            <div>
                                <b>Travel history</b>
                                <span>Every run you have followed, newest first</span>
                            </div>
                            <span className="mr-profile-stub__badge">Soon</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile
