import { liveCatalog } from '../services/tmdb'
export default function Footer() {
  return <footer>Afterglow • Independent educational demo. No film streaming or subscriptions.
    {liveCatalog && <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
  </footer>
}
