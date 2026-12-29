import { useNavigate } from 'react-router-dom'
import { useSession, profiles, avatars } from '../context/session'

export default function Profiles() {
  const { user, choose, exit, notify } = useSession()
  const navigate = useNavigate()
  const names = [user.displayName || 'Explorer', 'Stargazer', 'Guest']
  return <section className="center">
    <p className="eyebrow">Afterglow • Educational demo</p>
    <h1>Who’s watching?</h1>
    <div className="actions">
      {profiles.map((id, i) => <button className="profile" key={id}
        onClick={() => { choose(id); navigate('/', { replace: true }) }}>
        <span aria-hidden="true">{i === 0 && avatars.includes(user.photoURL) ? user.photoURL : avatars[i]}</span>
        {names[i]}
      </button>)}
    </div>
    <button onClick={() => exit().catch(() => notify('Sign out failed'))}>Sign out</button>
  </section>
}
