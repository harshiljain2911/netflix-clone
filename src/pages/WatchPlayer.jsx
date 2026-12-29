import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMovies } from '../hooks/useMovies'
import { mediaPath } from '../utils/library'
import { useSession } from '../context/session'
import Artwork from '../components/Artwork'

// A short, silent storyboard built from title metadata. No third-party player.
function Preview({ item }) {
  const { change } = useSession()
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const slides = [item.title || item.name, item.overview || 'No synopsis available',
    item.genres?.map(g => g.name).join(' • ') || 'End of preview']
  const duration = slides.length * 5
  const running = playing && seconds < duration
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setSeconds(s => Math.min(duration, s + 1)), 1000)
    return () => clearInterval(timer)
  }, [running, duration])

  function toggle() {
    if (!started) {
      change(item, 'watch')
      setStarted(true)
    }
    if (seconds === duration) setSeconds(0)
    setPlaying(!running)
  }
  return <>
    <h1>Silent preview</h1>
    <section className="hero">
      <Artwork item={item} />
      <div><h2>{slides[Math.min(slides.length - 1, Math.floor(seconds / 5))]}</h2></div>
    </section>
    <div className="actions">
      <button className="primary" onClick={toggle}>{running ? 'Pause' : seconds === duration ? 'Replay' : 'Play'}</button>
      <input type="range" min="0" max={duration} value={seconds} aria-label="Preview position"
        onChange={e => { setSeconds(+e.target.value); setPlaying(false) }} />
      <output>{seconds} / {duration}s</output>
      <Link to={'/title' + mediaPath(item)}>Title details</Link>
    </div>
  </>
}

export default function WatchPlayer() {
  const { type, id } = useParams()
  const { data, isLoading, isError, refetch } = useMovies({ shelf: 'details', type, id })
  if (isLoading) return <p role="status">Loading preview…</p>
  if (isError || !data) return <p role="alert">Preview unavailable. <button onClick={() => refetch()}>Retry</button></p>
  return <Preview key={mediaPath(data)} item={data} />
}
