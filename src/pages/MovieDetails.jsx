import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMovies } from '../hooks/useMovies'
import { mediaPath, validTitle } from '../utils/library'
import { Shelf } from '../components/Row'
import Artwork from '../components/Artwork'
import { useSession } from '../context/session'

export default function MovieDetails() {
  const { type, id } = useParams()
  const { change, savedShows, busy } = useSession()
  const { data: item, isLoading, isError, refetch } = useMovies({ shelf: 'details', type, id })
  useEffect(() => { window.scrollTo(0, 0) }, [id, type])
  if (isLoading) return <p role="status">Loading title…</p>
  if (isError || !item) return <p role="alert">Title unavailable. <button onClick={() => refetch()}>Retry</button></p>
  const saved = savedShows.some(show => mediaPath(show) === mediaPath(item))
  const similar = item.similar?.results?.filter(other => validTitle(other) && !other.adult).slice(0, 12)
  return <>
    <section className="hero">
      <Artwork item={item} />
      <div>
        <p className="eyebrow">{(item.release_date || item.first_air_date)?.slice(0, 4)}
          {item.runtime ? ' • ' + item.runtime + ' min' : item.number_of_seasons ? ' • ' + item.number_of_seasons + ' seasons' : ''}
          {item.vote_average > 0 && ' • ' + item.vote_average.toFixed(1) + '/10'}
        </p>
        <h1>{item.title || item.name}</h1>
        <p>{item.overview}</p>
        <div className="actions">
          <Link className="primary" to={'/watch' + mediaPath(item)}>Preview</Link>
          <button disabled={busy} onClick={() => change(item, 'save')}>{saved ? 'Remove from My List' : 'Add to My List'}</button>
        </div>
      </div>
    </section>
    <h2>Cast</h2>
    <p>{item.credits?.cast?.slice(0, 10).map(actor => actor.name + (actor.character ? ' as ' + actor.character : '')).join(', ') || 'Unavailable'}</p>
    <h2>Genres</h2>
    <p>{item.genres?.map(g => g.name).join(', ') || 'Unavailable'}</p>
    {!!item.production_companies?.length && <p>Production by {item.production_companies.map(c => c.name).join(', ')}</p>}
    <Shelf title="More like this" items={similar} />
  </>
}
