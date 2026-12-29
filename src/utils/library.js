export function mediaType(item) {
  return item.media_type || (item.title ? 'movie' : 'tv')
}

export function mediaKey(item) {
  return mediaType(item) + ':' + item.id
}

export function mediaPath(item) {
  return '/' + mediaType(item) + '/' + item.id
}

export function validTitle(item) {
  return item && Number.isSafeInteger(item.id) && item.id > 0 &&
    ['movie', 'tv'].includes(mediaType(item)) && typeof (item.title || item.name) === 'string'
}

// Store compact summaries rather than TMDB detail payloads, credits or videos.
function summary(item) {
  const ids = item.genre_ids ?? item.genres?.map(g => g.id)
  return {
    id: item.id, media_type: mediaType(item), title: (item.title || item.name).slice(0, 160),
    backdrop_path: typeof item.backdrop_path === 'string' ? item.backdrop_path.slice(0, 128) : '',
    genre_ids: Array.isArray(ids) ? ids.filter(Number.isSafeInteger).slice(0, 12) : []
  }
}

export function readLibrary(data) {
  const clean = list => Array.isArray(list) ? list.filter(validTitle).map(summary) : []
  return {
    savedShows: clean(data?.savedShows),
    watchHistory: clean(data?.watchHistory),
    ratings: { ...data?.ratings }
  }
}

export function applyChange(data, item, action) {
  if (!validTitle(item)) throw new Error('Invalid title')
  const next = readLibrary(data)
  const key = mediaKey(item)
  const without = list => list.filter(other => mediaKey(other) !== key)
  if (action === 'save') {
    const rest = without(next.savedShows)
    if (rest.length === next.savedShows.length) {
      if (rest.length >= 200) throw new Error('List full')
      rest.unshift(summary(item))
    }
    next.savedShows = rest
  } else if (action === 'watch' || action === 'forget') {
    next.watchHistory = without(next.watchHistory)
    if (action === 'watch') next.watchHistory.unshift(summary(item))
    next.watchHistory = next.watchHistory.slice(0, 20)
  } else if (action === 'like' || action === 'dislike') {
    if (next.ratings[key] === action) delete next.ratings[key]
    else next.ratings[key] = action
  } else throw new Error('Unknown action')
  return next
}
