import { demoCatalog } from './fixtures.js'
import { validTitle } from '../utils/library.js'

export const liveCatalog = import.meta.env.VITE_CATALOG === 'tmdb'

export async function getCatalog(params, signal) {
  if (!liveCatalog) return demoCatalog(params)
  const res = await fetch('/api/catalog?' + new URLSearchParams(params), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)])
  })
  if (!res.ok) throw new Error('Catalog unavailable')
  const data = await res.json()
  if (params.shelf === 'details') {
    if (!validTitle(data) || data.adult) throw new Error('Missing title')
    return { ...data, media_type: params.type }
  }
  if (!Array.isArray(data.results)) throw new Error('Bad catalog response')
  return { ...data, results: data.results.filter(item => validTitle(item) && !item.adult) }
}
