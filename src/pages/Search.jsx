import { useSearchParams } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { getCatalog } from '../services/tmdb'
import { mediaKey } from '../utils/library'
import MovieCard from '../components/MovieCard'

export default function Search() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim().slice(0, 100) || ''
  const result = useInfiniteQuery({
    queryKey: ['search', q],
    queryFn: ({ pageParam, signal }) => getCatalog({ shelf: 'search', q, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: last => last.page < Math.min(last.total_pages, 500) ? last.page + 1 : undefined,
    enabled: Boolean(q), retry: 1,
  })
  const items = result.data?.pages.flatMap(page => page.results) || []
  return <>
    <h1>{q ? 'Results for “' + q + '”' : 'Enter a title to search'}</h1>
    {result.isFetching && <p role="status">Searching…</p>}
    {result.isError && <p role="alert">Search unavailable. <button
      onClick={() => result.isFetchNextPageError ? result.fetchNextPage() : result.refetch()}>Retry</button></p>}
    {result.isSuccess && !items.length && <p>No matching titles. Try another name.</p>}
    <div className="cards">
      {items.map((item, i) => <MovieCard key={mediaKey(item) + i} item={item} />)}
    </div>
    {result.hasNextPage && <button disabled={result.isFetching} onClick={() => result.fetchNextPage()}>Load more</button>}
  </>
}
