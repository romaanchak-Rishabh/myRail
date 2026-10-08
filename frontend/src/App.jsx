import { Outlet } from 'react-router-dom'
import './App.css'
import Header from './components/layout/header/Header'
import Footer from './components/layout/footer/Footer'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

const queryClient = new QueryClient();

function App() {
  return (
    <>
    <QueryClientProvider client={queryClient}>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </QueryClientProvider>
    </>
  )
}

export default App;