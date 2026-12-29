// Only fixed metadata endpoints. Never forward a caller-supplied URL or headers.
export function upstream(params) {
  const shelf = params.get('shelf')
  const paths = {
    popular: 'movie/popular', trending: 'trending/movie/day', series: 'discover/tv',
    top: 'movie/top_rated', genre: 'discover/movie', search: 'search/multi'
  }
  const options = new URLSearchParams({ language: 'en-US', include_adult: 'false' })
  let path = Object.hasOwn(paths, shelf) ? paths[shelf] : null
  if (shelf === 'details') {
    const type = params.get('type')
    const id = params.get('id')
    if (!['movie', 'tv'].includes(type) || !/^[1-9]\d{0,9}$/.test(id)) return null
    path = type + '/' + id
    options.set('append_to_response', 'credits,similar')
  }
  if (!path) return null
  if (shelf === 'search') {
    const q = params.get('q')?.trim()
    const page = params.get('page') || '1'
    if (!q || q.length > 100 || !/^[1-9]\d{0,2}$/.test(page) || +page > 500) return null
    options.set('query', q)
    options.set('page', page)
  }
  if (shelf === 'genre') {
    const genres = params.get('genres')
    if (!/^\d{1,6}(\|\d{1,6}){0,2}$/.test(genres)) return null
    options.set('with_genres', genres)
  }
  if (shelf === 'series') options.set('with_networks', '213')
  return 'https://api.themoviedb.org/3/' + path + '?' + options
}

export function catalogHandler(token) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'private, no-store')
    const reply = (status, body = {}) => {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    if (req.method !== 'GET') return reply(405)
    if (!token) return reply(503)
    try {
      const url = upstream(new URL(req.url, 'http://localhost').searchParams)
      if (!url) return reply(400)
      const response = await fetch(url, {
        headers: { Authorization: 'Bearer ' + token },
        signal: AbortSignal.timeout(8000), redirect: 'error'
      })
      if (!response.ok) return reply(response.status === 404 ? 404 : 502)
      reply(200, await response.json())
    } catch {
      reply(502)
    }
  }
}
