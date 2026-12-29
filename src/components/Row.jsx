import { useRef } from 'react'
import { useMovies } from '../hooks/useMovies'
import { mediaKey } from '../utils/library'
import MovieCard from './MovieCard'

export function Shelf({ title, items, history, result }) {
  const rail = useRef()
  function slide(direction) {
    rail.current.scrollBy({ left: rail.current.clientWidth * direction })
  }
  if (result?.isLoading) return <p role="status">Loading {title}…</p>
  if (result?.isError) return <p role="alert">Could not load {title}. <button onClick={() => result.refetch()}>Retry</button></p>
  const shows = items || result?.data?.results
  if (!shows?.length) return null
  return <section className="shelf" aria-label={title}>
    <div className="actions">
      <h2>{title}</h2>
      <button aria-label={'Previous ' + title} onClick={() => slide(-1)}>←</button>
      <button aria-label={'Next ' + title} onClick={() => slide(1)}>→</button>
    </div>
    <div className="rail" ref={rail}>
      {shows.map(item => <MovieCard key={mediaKey(item)} item={item} history={history} />)}
    </div>
  </section>
}

export default function Row({ title, params }) {
  const result = useMovies(params)
  return <Shelf title={title} result={result} />
}
