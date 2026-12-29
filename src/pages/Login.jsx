import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../context/session'
import Artwork from '../components/Artwork'

export default function Login({ register = false }) {
  const { api, enter } = useSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  async function submit(action) {
    setBusy(true)
    setError(false)
    try { await action() }
    catch { setError(true) }
    finally { setBusy(false) }
  }
  function authenticate(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    submit(() => (register ? api.signUp : api.logIn)(form.get('email').trim(), form.get('password')))
  }
  return <section className="welcome">
    <Artwork item={{ id: 1 }} />
    <div className="panel">
      <p className="eyebrow">Afterglow • Educational demo</p>
      {api ? <>
        <h1>{register ? 'Create test account' : 'Sign in'}</h1>
        <p>Use only a dedicated Firebase test identity.</p>
        <form className="stack" onSubmit={authenticate}>
          <label>Email<input name="email" required type="email" autoComplete="email" /></label>
          <label>Password<input name="password" required type="password" minLength={register ? 8 : 1}
            autoComplete={register ? 'new-password' : 'current-password'} /></label>
          <button className="primary" disabled={busy}>{register ? 'Register' : 'Sign in'}</button>
          <button type="button" disabled={busy} onClick={() => submit(api.googleSignIn)}>Continue with Google</button>
          <Link to={register ? '/login' : '/signup'}>{register ? 'Sign in instead' : 'Create test account'}</Link>
          {error && <p role="alert">Unable to continue. Check your test account and connection.</p>}
        </form>
      </> : <>
        <h1>Afterglow</h1>
        <p>Explore a cinema library, build your watchlist and try silent previews. Your demo data stays in this browser.</p>
        <button className="primary" onClick={enter}>Enter demo →</button>
      </>}
    </div>
  </section>
}
