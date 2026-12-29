import { Link } from 'react-router-dom'
import { useSession } from '../context/session'
import { mediaKey, mediaPath, mediaType } from '../utils/library'
import Artwork from './Artwork'

export default function MovieCard({ item, history = false }) {
  const { savedShows, ratings, change, busy } = useSession()
  const key = mediaKey(item)
  const title = item.title || item.name
  const saved = savedShows.some(show => mediaKey(show) === key)
  const rating = ratings[key]
  return <article aria-label={title}>
    <Link className="poster" aria-label={'Details for ' + title} to={'/title' + mediaPath(item)}>
      <Artwork item={item} />
      <span>{mediaType(item) === 'movie' ? 'Film' : 'Series'}</span>
    </Link>
    <Link className="title" to={'/title' + mediaPath(item)}>{title}</Link>
    <div className="actions">
      <Link className="primary" to={'/watch' + mediaPath(item)}>Preview</Link>
      <button disabled={busy} aria-pressed={saved} aria-label={(saved ? 'Remove ' : 'Save ') + title}
        onClick={() => change(item, 'save')}>{saved ? '✓' : '+'}</button>
      <button disabled={busy} aria-pressed={rating === 'like'} title="Like" aria-label={'Like ' + title}
        onClick={() => change(item, 'like')}>↑</button>
      <button disabled={busy} aria-pressed={rating === 'dislike'} title="Dislike" aria-label={'Dislike ' + title}
        onClick={() => change(item, 'dislike')}>↓</button>
      {history && <button disabled={busy} onClick={() => change(item, 'forget')}>Clear from history</button>}
    </div>
  </article>
}
