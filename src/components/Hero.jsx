import { Link } from 'react-router-dom'
import { useMovies } from '../hooks/useMovies'
import { mediaPath } from '../utils/library'
import Artwork from './Artwork'

export default function Hero() {
  const { data, isLoading, isError, refetch } = useMovies({ shelf: 'popular' })
  const item = data?.results[0]
  if (isLoading) return <p role="status">Loading spotlight…</p>
  if (isError || !item) return <p role="alert">Spotlight unavailable. <button onClick={() => refetch()}>Retry</button></p>
  return <section className="hero">
    <Artwork item={item} />
    <div>
      <p className="eyebrow">In the spotlight</p>
      <h1>{item.title || item.name}</h1>
      <p className="line-clamp-3">{item.overview}</p>
      <div className="actions">
        <Link className="primary" to={'/watch' + mediaPath(item)}>▶ Preview</Link>
        <Link className="secondary" to={'/title' + mediaPath(item)}>More info</Link>
      </div>
    </div>
  </section>
}
