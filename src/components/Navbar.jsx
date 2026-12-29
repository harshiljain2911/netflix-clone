import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useSession } from '../context/session'
import { mediaKey, mediaPath } from '../utils/library'
import { useMovies } from '../hooks/useMovies'

function SearchBox() {
  const [params] = useSearchParams()
  const [input, setInput] = useState(params.get('q') || '')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input.trim()), 300)
    return () => clearTimeout(timer)
  }, [input])
  const show = open && query && query === input.trim()
  const { data, isError, isLoading } = useMovies({ shelf: 'search', q: query }, Boolean(show))
  function submit(e) {
    e.preventDefault()
    if (!input.trim()) return
    setOpen(false)
    navigate('/search?' + new URLSearchParams({ q: input.trim() }))
  }
  return <form role="search" className="search" onSubmit={submit}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
    <input aria-label="Search titles" type="search" maxLength={100} placeholder="Search titles"
      value={input} onFocus={() => setOpen(true)}
      onChange={e => { setOpen(true); setInput(e.target.value) }} />
    <button>Search</button>
    {show && <div className="suggestions" role="region" aria-label="Suggestions">
      {isLoading && 'Searching…'}
      {isError && 'Unavailable. Submit to retry.'}
      {data?.results.length === 0 && 'No matches'}
      {data?.results.slice(0, 5).map(item =>
        <Link key={mediaKey(item)} to={'/title' + mediaPath(item)}>{item.title || item.name}</Link>)}
    </div>}
  </form>
}

export default function Navbar() {
  const { exit, notify } = useSession()
  const [params] = useSearchParams()
  return <header>
    <Link className="brand" to="/">Afterglow <small>DEMO</small></Link>
    <nav>
      <NavLink to="/">Home</NavLink>
      <NavLink to="/mylist">My List</NavLink>
      <NavLink to="/profiles">Profiles</NavLink>
      <NavLink to="/account">Account</NavLink>
    </nav>
    <SearchBox key={params.toString()} />
    <button onClick={() => exit().catch(() => notify('Sign out failed'))}>Sign out</button>
  </header>
}
