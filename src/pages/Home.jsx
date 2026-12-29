import Hero from '../components/Hero'
import Row, { Shelf } from '../components/Row'
import SmartRecommendationRow from '../components/SmartRecommendationRow'
import { useSession } from '../context/session'

export default function Home() {
  const { savedShows, watchHistory } = useSession()
  return <>
    <Hero />
    <Shelf title="Recent previews" items={watchHistory} history />
    <SmartRecommendationRow />
    <Row title="Featured series" params={{ shelf: 'series' }} />
    <Shelf title="My List" items={savedShows} />
    <Row title="Trending now" params={{ shelf: 'trending' }} />
    <Row title="Top rated" params={{ shelf: 'top' }} />
    <Row title="Action" params={{ shelf: 'genre', genres: '28' }} />
    <Row title="Horror" params={{ shelf: 'genre', genres: '27' }} />
  </>
}
