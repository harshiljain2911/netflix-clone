import { useSmartRecommendations } from '../hooks/useSmartRecommendations'
import { Shelf } from './Row'

export default function SmartRecommendationRow() {
  const result = useSmartRecommendations()
  return <Shelf title="Because of your library" result={result} />
}
