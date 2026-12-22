import { createBrowserRouter } from 'react-router-dom'
import Home from '../pages/Home'
import App from '../App'
import Journey from '../pages/Journey'
import Profile from '../pages/Profile'

export const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                path: '',
                element: <Home />
            },
            {
                path: '/journey/:trainNumber',
                element: <Journey />
            },
            {
                path: '/profile',
                element: <Profile />
            }
        ]
    }
])