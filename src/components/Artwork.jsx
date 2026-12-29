import { useId, useState } from 'react'
import { liveCatalog } from '../services/tmdb'

const palettes = [
  ['#28153f', '#fa765d', '#ffd679', '#562750', '#23142e'],
  ['#072144', '#338bba', '#b9e7db', '#225075', '#10243e'],
  ['#20142a', '#a72c4e', '#ffc6a5', '#521e39', '#220f23'],
  ['#222050', '#8877ec', '#ffbcbf', '#4b367e', '#251646'],
  ['#4b2131', '#dc8645', '#fee0ad', '#7e433b', '#301926'],
  ['#092d3b', '#3ba895', '#f8dfae', '#185356', '#122c36'],
]

const stars = Array.from({ length: 70 }, (_, i) =>
  'M' + (i * 113 % 790) + ' ' + (i * i * 17 % 177) + 'h' + (i % 5 ? 1 : 2)
).join(' ')
const windows = Array.from({ length: 55 }, (_, i) =>
  'M' + (i * 117 % 795) + ' ' + (330 + i * 33 % 32) + 'h' + (i % 6)
).join(' ')

export default function Artwork({ item }) {
  const gradient = useId()
  const [broken, setBroken] = useState('')
  const path = item.backdrop_path
  if (liveCatalog && /^\/[\w-]+\.jpg$/.test(path) && broken !== path) {
    return <img className="art" loading="lazy" alt="" src={'https://image.tmdb.org/t/p/w780' + path}
      onError={() => setBroken(path)} />
  }
  const i = item.id + (item.media_type === 'tv' ? 3 : 0)
  const [sky, sunset, sun, hills, land] = palettes[(i - 1) % palettes.length]
  return <svg aria-hidden="true" className="art" viewBox="0 0 800 440" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id={gradient} x2="0%" y2="100%">
      <stop stopColor={sky} /><stop offset="0.69" stopColor={sunset} /><stop offset="1" stopColor={sun} />
    </linearGradient></defs>
    <rect width="800" height="440" fill={'url(#' + gradient + ')'} />
    <path d={stars} stroke="#fffc" strokeWidth="1.5" />
    <circle cx={i % 2 ? 557 : 252} cy={160 + i * 7} r={68 + i % 4 * 14} fill={sun} />
    <path fill={hills} d="M0 240L111 140L176 218L239 209L362 276L432 218L494 268L614 232L732 136L800 186V440H0Z"/>
    <path fill={land} d="M0 205L70 255L149 241L342 322L478 313L583 274L638 295L800 192V440H0Z"/>
    <path d={windows} stroke={sun} strokeWidth="2" opacity=".8" />
    <path fill="#0c0a19" d="M0 305L160 365L333 405L642 355L800 323V440H0Z"/>
  </svg>
}
