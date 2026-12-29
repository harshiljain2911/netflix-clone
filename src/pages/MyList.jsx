import { useSession } from '../context/session'
import { mediaKey } from '../utils/library'
import MovieCard from '../components/MovieCard'

export default function MyList() {
  const { savedShows } = useSession()
  return <>
    <h1>My List</h1>
    {!savedShows.length && <p>Add a title with its + button to see it here.</p>}
    <div className="cards">
      {savedShows.map(item => <MovieCard key={mediaKey(item)} item={item} />)}
    </div>
  </>
}
