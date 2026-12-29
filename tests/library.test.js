import test from 'node:test'
import assert from 'node:assert/strict'
import { applyChange, mediaKey, readLibrary } from '../src/utils/library.js'
import { computeUserPreferences } from '../src/utils/computeUserPreferences.js'
import { demoCatalog } from '../src/services/fixtures.js'
import { upstream, catalogHandler } from '../server/catalog.js'

const movie = { title: 'A', media_type: 'movie', id: 1, genre_ids: [28] }
const show = { name: 'B', media_type: 'tv', id: 1, genre_ids: [878] }
test('TV and movies sharing an id save, remove and rate independently', () => {
  const start = applyChange(null, movie, 'save')
  let both = applyChange(start, show, 'save')
  both = applyChange(both, movie, 'like')
  both = applyChange(both, show, 'dislike')
  assert.equal(both.savedShows.length, 2)
  assert.equal(start.savedShows.length, 1)
  const one = applyChange(both, movie, 'save')
  assert.equal(mediaKey(one.savedShows[0]), 'tv:1')
  assert.deepEqual(applyChange(one, movie, 'like').ratings, { 'tv:1': 'dislike' })
})

test('recent previews deduplicate and cap at twenty', () => {
  let data
  for (let id = 1; id < 24; id++) data = applyChange(data, { ...movie, id }, 'watch')
  data = applyChange(data, { ...movie, id: 8 }, 'watch')
  assert.equal(data.watchHistory[0].id, 8)
  assert.equal(new Set(data.watchHistory.map(mediaKey)).size, 20)
  assert.equal(applyChange(data, { ...movie, id: 8 }, 'forget').watchHistory.length, 19)
})

test('library sanitizes invalid records and compacts detail responses', () => {
  const result = readLibrary({ savedShows: [null, {}, { ...movie, credits: {} }], watchHistory: {} })
  assert.equal(result.savedShows.length, 1)
  assert.equal(result.savedShows[0].credits, undefined)
  assert.deepEqual(result.watchHistory, [])
  assert.throws(() => applyChange(null, {}, 'save'))
})

test('preferences weight recent previews ahead of saves', () => {
  assert.equal(computeUserPreferences([movie], [show]), '28|878')
  assert.equal(computeUserPreferences(), '')
})

test('fixture search paginates and details resolve by media type', () => {
  const query = { shelf: 'search', q: 'E' }
  const first = demoCatalog(query)
  const second = demoCatalog({ ...query, page: 2 })
  assert.ok(first.total_pages > 1 && second.results.length)
  assert.notEqual(first.results[0].title, second.results[0].title)
  assert.equal(demoCatalog({ shelf: 'details', type: 'tv', id: '1' }).title, 'Skybound')
  assert.throws(() => demoCatalog({ shelf: 'details', type: 'tv', id: '999' }))
})

test('relay limits routes, IDs, genres, page ranges and encodes query values', () => {
  for (const query of ['shelf=misc', 'shelf=details&type=tv&id=0', 'shelf=genre&genres=no',
    'shelf=search&q=x&page=501', 'shelf=search&q=']) {
    assert.equal(upstream(new URLSearchParams(query)), null)
  }
  const text = 'A & B? #1'
  const url = new URL(upstream(new URLSearchParams({ shelf: 'search', q: text })))
  assert.equal(url.hostname, 'api.themoviedb.org')
  assert.equal(url.searchParams.get('query'), text)
  assert.equal(url.searchParams.has('api_key'), false)
})

test('relay disabled without server credentials', async () => {
  const res = { setHeader() {}, end(body) { assert.equal(body, '{}') } }
  await catalogHandler()({ method: 'GET' }, res)
  assert.equal(res.statusCode, 503)
})
