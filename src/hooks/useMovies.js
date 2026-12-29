import { useQuery } from '@tanstack/react-query'
import { getCatalog } from '../services/tmdb'

export function useMovies(params, enabled = true) {
  return useQuery({
    queryKey: ['catalog', params],
    queryFn: ({ signal }) => getCatalog(params, signal),
    enabled,
    retry: 1,
  })
}
