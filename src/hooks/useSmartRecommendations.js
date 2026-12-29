import { useSession } from '../context/session'
import { computeUserPreferences } from '../utils/computeUserPreferences'
import { useMovies } from './useMovies'

export function useSmartRecommendations() {
  const { watchHistory, savedShows } = useSession()
  const genres = computeUserPreferences(watchHistory, savedShows)
  return useMovies({ shelf: 'genre', genres }, Boolean(genres))
}
