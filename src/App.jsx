import { Component, Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes, Link, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { AuthContextProvider } from './context/AuthContext'
import { useSession } from './context/session'

const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const MyList = lazy(() => import('./pages/MyList'))
const Search = lazy(() => import('./pages/Search'))
const Account = lazy(() => import('./pages/Account'))
const MovieDetails = lazy(() => import('./pages/MovieDetails'))
const WatchPlayer = lazy(() => import('./pages/WatchPlayer'))
const Profiles = lazy(() => import('./pages/Profiles'))

class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p role="alert">Could not load this page. <a href="/">Reload demo</a></p>
      : this.props.children
  }
}

function LibraryRoutes() {
  const { user, profile } = useSession()
  const { pathname } = useLocation()
  const authPage = ['/login', '/signup'].includes(pathname)
  if (!user && !authPage) return <Navigate to="/login" replace />
  if (user && authPage) return <Navigate to="/" replace />
  if (user && !profile && pathname !== '/profiles') return <Navigate to="/profiles" replace />

  return <>
    {user && profile && <Navbar key={pathname} />}
    <main id="main">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mylist" element={<MyList />} />
          <Route path="/search" element={<Search />} />
          <Route path="/account" element={<Account />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/title/:type/:id" element={<MovieDetails />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/watch/:type/:id" element={<WatchPlayer />} />
          <Route path="*" element={<p>Page unavailable. <Link to="/">Go home</Link></p>} />
        </Routes>
      </Suspense>
    </main>
    <Footer />
  </>
}

export default function App() {
  return <ErrorBoundary>
    <a className="skip" href="#main">Skip to content</a>
    <AuthContextProvider>
      <BrowserRouter><LibraryRoutes /></BrowserRouter>
    </AuthContextProvider>
  </ErrorBoundary>
}
