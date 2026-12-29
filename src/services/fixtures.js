import { mediaType } from '../utils/library.js'

const genres = { 28: 'Action', 18: 'Drama', 27: 'Horror', 878: 'Sci-fi', 12: 'Adventure' }
const stories = [
  ['Last Light', 878, 'A radio engineer in the high desert picks up a transmission from tomorrow. Each reply changes the sky above her.'],
  ['Night Crossing', 28, 'A courier and a retired pilot have one night to reach a station on the far side of the mountains.'],
  ['The Lantern House', 27, 'In a lighthouse abandoned for decades, a new light appears every night at the same hour.'],
  ['Low Orbit', 878, 'A mechanic on a remote satellite finds a garden growing where the engines should be.'],
  ['Copper Trail', 12, 'Two siblings follow a hand-drawn map across the salt flats to find a forgotten railway.'],
  ['The Hour Between', 18, 'A pianist returns home for the last train and finds an old friend waiting on the platform.'],
  ['Red Horizon', 28, 'When the last bridge closes, three riders take a dangerous path through the canyon.'],
  ['Signal Hill', 27, 'A mountain observatory goes silent. A rescue crew hears its own voices calling from the summit.'],
  ['Skybound', 12, 'A cartographer charts a chain of floating islands before the next monsoon.'],
  ['After the Rain', 18, 'Six neighbours rebuild a community cinema as the city recovers from a flood.'],
  ['Open Circuit', 878, 'Student inventors build a small machine with an extraordinary memory.'],
  ['The Quiet Run', 28, 'A cross-country relay becomes a race to deliver a message before sunrise.'],
]
const titles = stories.map(([title, genre, overview], i) => ({
  id: i % 8 + 1, media_type: i < 8 ? 'movie' : 'tv', title, overview,
  genre_ids: [genre], genres: [{ id: genre, name: genres[genre] }],
  release_date: String(2025 - i % 6), vote_average: 8.6 - i % 4 / 2,
  ...(i < 8 ? { runtime: 98 + i } : { number_of_seasons: 2 }),
  credits: { cast: [{ id: 1, name: 'Alex Ash', character: 'River' }, { id: 2, name: 'Max Lane', character: 'Robin' }] }
}))

export function demoCatalog({ shelf, type, id, q, page = 1, genres }) {
  if (shelf === 'details') {
    const title = titles.find(item => mediaType(item) === type && item.id === Number(id))
    if (!title) throw new Error('Missing title')
    return { ...title, similar: { results: titles.filter(item => item !== title &&
      item.genre_ids[0] === title.genre_ids[0]) } }
  }
  const movies = titles.filter(item => mediaType(item) === 'movie')
  let results = movies
  if (shelf === 'search') results = titles.filter(item => item.title.toLowerCase().includes(q.toLowerCase()))
  if (shelf === 'series') results = titles.filter(item => mediaType(item) === 'tv')
  if (shelf === 'trending') results = movies.reverse()
  if (shelf === 'top') results = movies.sort((a, b) => b.vote_average - a.vote_average)
  if (shelf === 'genre') results = titles.filter(item => genres.split('|').includes(String(item.genre_ids[0])))
  const size = shelf === 'search' ? 4 : 12
  return { results: results.slice((page - 1) * size, page * size), page, total_pages: Math.ceil(results.length / size) }
}
